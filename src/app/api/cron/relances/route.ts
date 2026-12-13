import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/email";
import { renderReminder, stepToSend } from "@/lib/reminders";

// Tâche planifiée (une fois par jour, voir vercel.json) : envoie les relances dues.
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;
  const today = new Date().toISOString().slice(0, 10);
  const supabase = createAdminClient();

  const { data: invoices, error } = await supabase
    .from("invoices")
    .select(
      "id, user_id, number, client_email, amount_cents, due_on, public_token, reminders(step)",
    )
    .eq("status", "en_attente")
    .eq("reminders_enabled", true)
    .is("client_declared_paid_at", null);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const userIds = [...new Set((invoices ?? []).map((i) => i.user_id as string))];
  const { data: profiles } = userIds.length
    ? await supabase.from("profiles").select("user_id, sender_name, reply_to, signature").in("user_id", userIds)
    : { data: [] };
  const profileOf = new Map((profiles ?? []).map((p) => [p.user_id as string, p]));

  let sent = 0;
  const failures: string[] = [];

  for (const inv of invoices ?? []) {
    const sentSteps = ((inv.reminders as { step: number }[] | null) ?? []).map((r) => r.step);
    const step = stepToSend(inv.due_on as string, today, sentSteps);
    if (step === null) continue;

    const profile = profileOf.get(inv.user_id as string);
    // Sans nom d'expéditeur, on n'envoie rien : le client ne saurait pas qui le relance.
    if (!profile?.sender_name) continue;

    // On réserve l'étape avant l'envoi : si deux tâches tournent en même temps,
    // la contrainte unique empêche un double envoi.
    const { data: claimed, error: claimError } = await supabase
      .from("reminders")
      .insert({ invoice_id: inv.id, user_id: inv.user_id, step })
      .select("id")
      .single();
    if (claimError || !claimed) continue;

    const email = renderReminder(step, {
      invoiceNumber: inv.number as string,
      amountCents: inv.amount_cents as number,
      dueOn: inv.due_on as string,
      today,
      senderName: profile.sender_name,
      signature: profile.signature ?? "",
      paymentUrl: `${siteUrl}/paiement/${inv.public_token}`,
    });

    try {
      const providerId = await sendEmail({
        to: inv.client_email as string,
        fromName: profile.sender_name,
        replyTo: profile.reply_to || undefined,
        ...email,
      });
      await supabase.from("reminders").update({ provider_id: providerId }).eq("id", claimed.id);
      sent++;
    } catch (e) {
      // Échec : on libère l'étape pour réessayer au prochain passage.
      await supabase.from("reminders").delete().eq("id", claimed.id);
      failures.push(`${inv.id} : ${(e as Error).message}`);
    }
  }

  return NextResponse.json({ date: today, sent, failures });
}

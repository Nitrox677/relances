import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DEFAULT_STEPS, renderReminder } from "@/lib/reminders";
import { SettingsForm } from "./settings-form";

export default function ParametresPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold">Paramètres des relances</h1>
      <Suspense fallback={<p className="text-zinc-500">Chargement…</p>}>
        <Settings />
      </Suspense>
    </>
  );
}

async function Settings() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: profile } = await supabase
    .from("profiles")
    .select("sender_name, reply_to, signature")
    .eq("user_id", user.id)
    .maybeSingle();

  const values = {
    sender_name: profile?.sender_name ?? "",
    reply_to: profile?.reply_to || user.email || "",
    signature: profile?.signature ?? "",
  };

  const example = {
    invoiceNumber: "F-2026-001",
    amountCents: 120000,
    dueOn: "2026-12-20",
    today: "2026-12-30",
    senderName: values.sender_name || "Ton nom",
    signature: values.signature,
    paymentUrl: "https://…/paiement/…",
  };

  return (
    <>
      <SettingsForm values={values} />
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Aperçu du scénario</h2>
        {DEFAULT_STEPS.map((s, i) => {
          const email = renderReminder(i, example);
          const when = s.offset < 0 ? `J${s.offset}` : `J+${s.offset}`;
          return (
            <details key={i} className="rounded-2xl border border-zinc-200 bg-white p-5">
              <summary className="cursor-pointer font-medium">
                <span className="mr-3 font-mono text-indigo-600">{when}</span>
                {s.label} : « {email.subject} »
              </summary>
              <pre className="mt-4 whitespace-pre-wrap font-sans text-sm text-zinc-700">{email.text}</pre>
            </details>
          );
        })}
      </section>
    </>
  );
}

"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { importInvoicesFromCsv, validateInvoice } from "@/lib/invoices";
import { FREE_OPEN_INVOICES, remainingSlots } from "@/lib/plan";
import { getUsage } from "@/lib/subscription";

const LIMIT_MESSAGE = `L'offre gratuite suit ${FREE_OPEN_INVOICES} factures en attente à la fois. Passe à l'offre Pro pour en suivre davantage.`;

async function slotsLeft(supabase: Awaited<ReturnType<typeof createClient>>, userId: string) {
  const { subscription, openInvoices } = await getUsage(supabase, userId);
  return remainingSlots(subscription?.status, openInvoices);
}

export type InvoiceFormState = { errors?: string[]; message?: string };

const MAX_PDF_BYTES = 5 * 1024 * 1024;
const MAX_CSV_BYTES = 1024 * 1024;

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");
  return { supabase, user };
}

export async function createInvoice(
  _prev: InvoiceFormState,
  formData: FormData,
): Promise<InvoiceFormState> {
  const { supabase, user } = await requireUser();

  const fields = Object.fromEntries(
    ["number", "client_name", "client_email", "amount", "issued_on", "due_on"].map((k) => [
      k,
      String(formData.get(k) ?? ""),
    ]),
  );
  const check = validateInvoice(fields);
  if (!check.ok) return { errors: check.errors };
  if ((await slotsLeft(supabase, user.id)) < 1) return { errors: [LIMIT_MESSAGE] };

  let pdf_path: string | null = null;
  const pdf = formData.get("pdf");
  if (pdf instanceof File && pdf.size > 0) {
    if (pdf.type !== "application/pdf") return { errors: ["Le fichier joint doit être un PDF."] };
    if (pdf.size > MAX_PDF_BYTES) return { errors: ["Le PDF dépasse 5 Mo."] };
    pdf_path = `${user.id}/${crypto.randomUUID()}.pdf`;
    const { error } = await supabase.storage
      .from("factures")
      .upload(pdf_path, pdf, { contentType: "application/pdf" });
    if (error) return { errors: ["Impossible d'enregistrer le PDF. Réessaie."] };
  }

  const { error } = await supabase.from("invoices").insert({ ...check.value, pdf_path });
  if (error) {
    if (pdf_path) await supabase.storage.from("factures").remove([pdf_path]);
    if (error.code === "23505") return { errors: ["Tu as déjà une facture avec ce numéro."] };
    return { errors: ["Impossible d'enregistrer la facture. Réessaie."] };
  }

  revalidatePath("/tableau-de-bord");
  redirect("/tableau-de-bord");
}

export async function importCsv(
  _prev: InvoiceFormState,
  formData: FormData,
): Promise<InvoiceFormState> {
  const { supabase, user } = await requireUser();

  const file = formData.get("csv");
  if (!(file instanceof File) || file.size === 0) return { errors: ["Choisis un fichier CSV."] };
  if (file.size > MAX_CSV_BYTES) return { errors: ["Le fichier dépasse 1 Mo."] };

  const result = importInvoicesFromCsv(await file.text());
  if (result.missingColumns.length) {
    return { errors: [`Colonnes introuvables : ${result.missingColumns.join(", ")}.`] };
  }

  const errors = result.rejected.map((r) => `Ligne ${r.line} : ${r.errors.join(" ")}`);
  const slots = await slotsLeft(supabase, user.id);
  if (result.valid.length > slots) {
    errors.push(
      slots === 0
        ? LIMIT_MESSAGE
        : `Seules les ${slots} première(s) facture(s) ont été prises en compte. ${LIMIT_MESSAGE}`,
    );
    result.valid = result.valid.slice(0, slots);
  }
  let imported = 0;
  if (result.valid.length) {
    // Les numéros déjà présents sont ignorés pour pouvoir réimporter le même fichier.
    const { data, error } = await supabase
      .from("invoices")
      .upsert(result.valid, { onConflict: "user_id,number", ignoreDuplicates: true })
      .select("id");
    if (error) return { errors: ["Impossible d'importer les factures. Réessaie."] };
    imported = data?.length ?? 0;
  }

  revalidatePath("/tableau-de-bord");
  const skipped = result.valid.length - imported;
  const parts = [`${imported} facture(s) importée(s).`];
  if (skipped > 0) parts.push(`${skipped} déjà présente(s), ignorée(s).`);
  return { message: parts.join(" "), errors };
}

async function setStatus(id: string, status: "en_attente" | "payee" | "annulee") {
  const { supabase } = await requireUser();
  await supabase
    .from("invoices")
    .update({ status, paid_at: status === "payee" ? new Date().toISOString() : null })
    .eq("id", id);
  revalidatePath("/tableau-de-bord");
}

export async function markPaid(id: string) {
  await setStatus(id, "payee");
}

export async function reopenInvoice(id: string) {
  const { supabase, user } = await requireUser();
  if ((await slotsLeft(supabase, user.id)) < 1) redirect("/tableau-de-bord/abonnement?limite=1");
  await setStatus(id, "en_attente");
}

export async function cancelInvoice(id: string) {
  await setStatus(id, "annulee");
}

export async function deleteInvoice(id: string) {
  const { supabase } = await requireUser();
  const { data } = await supabase
    .from("invoices")
    .delete()
    .eq("id", id)
    .select("pdf_path")
    .maybeSingle();
  if (data?.pdf_path) await supabase.storage.from("factures").remove([data.pdf_path]);
  revalidatePath("/tableau-de-bord");
}

export async function setRemindersEnabled(id: string, enabled: boolean) {
  const { supabase } = await requireUser();
  await supabase.from("invoices").update({ reminders_enabled: enabled }).eq("id", id);
  revalidatePath("/tableau-de-bord");
}

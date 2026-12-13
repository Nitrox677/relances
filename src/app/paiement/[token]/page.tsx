import { Suspense } from "react";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDate, formatEuros } from "@/lib/invoices";
import { DeclareButton } from "./declare-button";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function PaiementPage({ params }: PageProps<"/paiement/[token]">) {
  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 px-6 py-20 text-zinc-900">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm">
        <Suspense fallback={<p className="text-zinc-500">Chargement…</p>}>
          <InvoiceSummary params={params} />
        </Suspense>
      </div>
    </main>
  );
}

async function InvoiceSummary({ params }: { params: PageProps<"/paiement/[token]">["params"] }) {
  const { token } = await params;
  if (!UUID_RE.test(token)) notFound();

  const supabase = createAdminClient();
  const { data: invoice } = await supabase
    .from("invoices")
    .select("user_id, number, amount_cents, due_on, status, client_declared_paid_at")
    .eq("public_token", token)
    .maybeSingle();
  if (!invoice) notFound();

  const { data: profile } = await supabase
    .from("profiles")
    .select("sender_name")
    .eq("user_id", invoice.user_id)
    .maybeSingle();

  const done = invoice.status !== "en_attente" || invoice.client_declared_paid_at !== null;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Facture {invoice.number}</h1>
      <dl className="grid grid-cols-2 gap-y-2 text-sm">
        <dt className="text-zinc-500">Émise par</dt>
        <dd>{profile?.sender_name || "—"}</dd>
        <dt className="text-zinc-500">Montant</dt>
        <dd>{formatEuros(invoice.amount_cents)}</dd>
        <dt className="text-zinc-500">Échéance</dt>
        <dd>{formatDate(invoice.due_on)}</dd>
      </dl>
      {done ? (
        <p className="rounded-lg bg-emerald-50 p-3 text-emerald-800">
          Merci, le paiement a bien été signalé. Les relances sont arrêtées.
        </p>
      ) : (
        <DeclareButton token={token} />
      )}
    </div>
  );
}

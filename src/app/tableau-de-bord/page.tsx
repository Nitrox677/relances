import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { daysLate, formatDate, formatEuros, type Invoice } from "@/lib/invoices";
import { nextReminderDate } from "@/lib/reminders";
import {
  cancelInvoice,
  deleteInvoice,
  markPaid,
  reopenInvoice,
  setRemindersEnabled,
} from "../actions/invoices";

export default function TableauDeBordPage() {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Tableau de bord</h1>
        <div className="flex gap-3">
          <Link
            href="/tableau-de-bord/factures/import"
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium hover:bg-zinc-100"
          >
            Importer un CSV
          </Link>
          <Link
            href="/tableau-de-bord/factures/nouvelle"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Ajouter une facture
          </Link>
        </div>
      </div>
      <Suspense fallback={<p className="text-zinc-500">Chargement des factures…</p>}>
        <Invoices />
      </Suspense>
    </>
  );
}

async function Invoices() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data, error } = await supabase
    .from("invoices")
    .select(
      "id, number, client_name, client_email, amount_cents, issued_on, due_on, status, paid_at, pdf_path, reminders_enabled, client_declared_paid_at, reminders(step, sent_at)",
    )
    .order("due_on", { ascending: true });

  if (error) {
    return <p className="text-red-600">Impossible de charger les factures.</p>;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("sender_name")
    .eq("user_id", user.id)
    .maybeSingle();
  const setupBanner = !profile?.sender_name ? (
    <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
      Les relances sont en pause tant que tu n&apos;as pas indiqué ton nom d&apos;expéditeur.{" "}
      <Link href="/tableau-de-bord/parametres" className="font-medium underline">
        Configurer mes relances
      </Link>
    </p>
  ) : null;

  const invoices = (data ?? []) as Invoice[];
  const today = new Date().toISOString().slice(0, 10);
  const open = invoices.filter((i) => i.status === "en_attente");
  const late = open.filter((i) => daysLate(i.due_on, today) > 0);
  const sum = (list: Invoice[]) => list.reduce((t, i) => t + i.amount_cents, 0);

  if (invoices.length === 0) {
    return (
      <>
      {setupBanner}
      <section className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center">
        <p className="font-medium">Aucune facture pour l&apos;instant.</p>
        <p className="mt-1 text-zinc-600">
          Ajoute ta première facture ou importe un fichier CSV pour commencer.
        </p>
      </section>
      </>
    );
  }

  return (
    <>
      {setupBanner}
      <section className="grid gap-4 sm:grid-cols-3">
        <Stat label="À encaisser" value={formatEuros(sum(open))} detail={`${open.length} facture(s)`} />
        <Stat
          label="En retard"
          value={formatEuros(sum(late))}
          detail={`${late.length} facture(s)`}
          alert={late.length > 0}
        />
        <Stat
          label="Encaissé"
          value={formatEuros(sum(invoices.filter((i) => i.status === "payee")))}
          detail="depuis le début"
        />
      </section>

      <section className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 text-zinc-500">
            <tr>
              <th className="px-4 py-3 font-medium">Facture</th>
              <th className="px-4 py-3 font-medium">Client</th>
              <th className="px-4 py-3 text-right font-medium">Montant</th>
              <th className="px-4 py-3 font-medium">Échéance</th>
              <th className="px-4 py-3 font-medium">Statut</th>
              <th className="px-4 py-3 font-medium">Relances</th>
              <th className="px-4 py-3 font-medium">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((inv) => (
              <Row key={inv.id} invoice={inv} today={today} />
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

function Stat({
  label,
  value,
  detail,
  alert = false,
}: {
  label: string;
  value: string;
  detail: string;
  alert?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5">
      <p className="text-sm text-zinc-500">{label}</p>
      <p className={`mt-1 text-2xl font-semibold ${alert ? "text-red-600" : ""}`}>{value}</p>
      <p className="text-sm text-zinc-500">{detail}</p>
    </div>
  );
}

function StatusBadge({ invoice, today }: { invoice: Invoice; today: string }) {
  if (invoice.status === "payee") {
    return <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700">Payée</span>;
  }
  if (invoice.client_declared_paid_at) {
    return (
      <span className="rounded-full bg-sky-50 px-2 py-0.5 text-sky-700">
        Client dit avoir payé
      </span>
    );
  }
  if (invoice.status === "annulee") {
    return <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-zinc-600">Annulée</span>;
  }
  const late = daysLate(invoice.due_on, today);
  if (late > 0) {
    return (
      <span className="rounded-full bg-red-50 px-2 py-0.5 text-red-700">
        En retard de {late} j
      </span>
    );
  }
  return (
    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-amber-700">
      {late === 0 ? "Échéance aujourd'hui" : `Dans ${-late} j`}
    </span>
  );
}

function ReminderInfo({ invoice }: { invoice: Invoice }) {
  const steps = (invoice.reminders ?? []).map((r) => r.step);
  const count = steps.length;
  const sentLabel = count === 0 ? "Aucune envoyée" : `${count} envoyée(s)`;
  if (invoice.status !== "en_attente" || invoice.client_declared_paid_at) {
    return <span>{sentLabel}</span>;
  }
  const next = nextReminderDate(invoice.due_on, steps);
  return (
    <div className="flex flex-col">
      <span>{sentLabel}</span>
      <span className="text-xs text-zinc-500">
        {!invoice.reminders_enabled
          ? "En pause"
          : next
            ? `Prochaine : ${formatDate(next.date)}`
            : "Scénario terminé"}
      </span>
      <form action={setRemindersEnabled.bind(null, invoice.id, !invoice.reminders_enabled)}>
        <button className="text-xs font-medium text-indigo-600 hover:underline">
          {invoice.reminders_enabled ? "Mettre en pause" : "Reprendre"}
        </button>
      </form>
    </div>
  );
}

function Row({ invoice, today }: { invoice: Invoice; today: string }) {
  const actionClass = "rounded px-2 py-1 text-xs font-medium hover:bg-zinc-100";
  return (
    <tr className="border-b border-zinc-100 last:border-0">
      <td className="px-4 py-3 font-medium">
        {invoice.pdf_path ? (
          <a
            href={`/tableau-de-bord/factures/${invoice.id}/pdf`}
            target="_blank"
            className="text-indigo-600 hover:underline"
          >
            {invoice.number}
          </a>
        ) : (
          invoice.number
        )}
      </td>
      <td className="px-4 py-3">
        <p>{invoice.client_name}</p>
        <p className="text-zinc-500">{invoice.client_email}</p>
      </td>
      <td className="px-4 py-3 text-right tabular-nums">{formatEuros(invoice.amount_cents)}</td>
      <td className="px-4 py-3">{formatDate(invoice.due_on)}</td>
      <td className="px-4 py-3 whitespace-nowrap">
        <StatusBadge invoice={invoice} today={today} />
      </td>
      <td className="px-4 py-3 whitespace-nowrap text-zinc-600">
        <ReminderInfo invoice={invoice} />
      </td>
      <td className="px-4 py-3">
        <div className="flex justify-end gap-1">
          {invoice.status === "en_attente" ? (
            <>
              <form action={markPaid.bind(null, invoice.id)}>
                <button className={`${actionClass} text-emerald-700`}>Payée</button>
              </form>
              <form action={cancelInvoice.bind(null, invoice.id)}>
                <button className={`${actionClass} text-zinc-600`}>Annuler</button>
              </form>
            </>
          ) : (
            <form action={reopenInvoice.bind(null, invoice.id)}>
              <button className={`${actionClass} text-zinc-600`}>Rouvrir</button>
            </form>
          )}
          <form action={deleteInvoice.bind(null, invoice.id)}>
            <button className={`${actionClass} text-red-600`}>Supprimer</button>
          </form>
        </div>
      </td>
    </tr>
  );
}

"use client";

import Link from "next/link";
import { useActionState } from "react";
import { createInvoice, type InvoiceFormState } from "../../actions/invoices";

const input =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 outline-none focus:border-indigo-600";

export function InvoiceForm() {
  const [state, action, pending] = useActionState<InvoiceFormState, FormData>(createInvoice, {});

  return (
    <form action={action} className="grid gap-5 rounded-2xl border border-zinc-200 bg-white p-6 sm:grid-cols-2">
      <Field label="Numéro de facture" name="number" placeholder="F-2026-001" />
      <Field label="Montant TTC (€)" name="amount" placeholder="1 200,00" inputMode="decimal" />
      <Field label="Nom du client" name="client_name" placeholder="Acme SARL" />
      <Field label="Email du client" name="client_email" type="email" placeholder="compta@acme.fr" />
      <Field label="Date d'émission" name="issued_on" type="date" required={false} />
      <Field label="Date d'échéance" name="due_on" type="date" />
      <label className="flex flex-col gap-1 sm:col-span-2">
        <span className="text-sm font-medium">PDF de la facture (facultatif, 5 Mo max)</span>
        <input name="pdf" type="file" accept="application/pdf" className="text-sm" />
      </label>

      {state.errors && state.errors.length > 0 && (
        <ul role="alert" className="list-disc space-y-1 pl-5 text-sm text-red-600 sm:col-span-2">
          {state.errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}

      <div className="flex gap-3 sm:col-span-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {pending ? "Enregistrement…" : "Enregistrer la facture"}
        </button>
        <Link href="/tableau-de-bord" className="rounded-lg px-5 py-2.5 text-zinc-600 hover:bg-zinc-100">
          Annuler
        </Link>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required = true,
  ...rest
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  inputMode?: "decimal";
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium">{label}</span>
      <input name={name} type={type} required={required} className={input} {...rest} />
    </label>
  );
}

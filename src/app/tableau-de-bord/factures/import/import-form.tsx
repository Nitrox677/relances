"use client";

import Link from "next/link";
import { useActionState } from "react";
import { importCsv, type InvoiceFormState } from "../../../actions/invoices";

export function ImportForm() {
  const [state, action, pending] = useActionState<InvoiceFormState, FormData>(importCsv, {});

  return (
    <form action={action} className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6">
      <input name="csv" type="file" accept=".csv,text/csv" required className="text-sm" />
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {pending ? "Import…" : "Importer"}
        </button>
        <Link href="/tableau-de-bord" className="rounded-lg px-5 py-2.5 text-zinc-600 hover:bg-zinc-100">
          Retour au tableau de bord
        </Link>
      </div>
      {state.message && <p className="rounded-lg bg-emerald-50 p-3 text-emerald-800">{state.message}</p>}
      {state.errors && state.errors.length > 0 && (
        <ul role="alert" className="list-disc space-y-1 pl-5 text-sm text-red-600">
          {state.errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}
    </form>
  );
}

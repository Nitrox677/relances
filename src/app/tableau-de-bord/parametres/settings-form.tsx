"use client";

import { useActionState } from "react";
import { saveSettings, type SettingsState } from "../../actions/settings";

const input =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 outline-none focus:border-indigo-600";

export function SettingsForm({
  values,
}: {
  values: { sender_name: string; reply_to: string; signature: string };
}) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(saveSettings, {
    status: "idle",
  });

  return (
    <form action={action} className="flex flex-col gap-5 rounded-2xl border border-zinc-200 bg-white p-6">
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Nom de l&apos;expéditeur</span>
        <span className="text-sm text-zinc-500">Ce que ton client voit comme expéditeur, par exemple « Ilias Dev ».</span>
        <input name="sender_name" defaultValue={values.sender_name} required className={input} />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Adresse de réponse</span>
        <span className="text-sm text-zinc-500">Les réponses de tes clients arrivent ici.</span>
        <input name="reply_to" type="email" defaultValue={values.reply_to} required className={input} />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Signature (facultatif)</span>
        <textarea name="signature" rows={3} defaultValue={values.signature} className={input} />
      </label>
      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {pending ? "Enregistrement…" : "Enregistrer"}
        </button>
        {state.status === "ok" && <p className="text-emerald-700">{state.message}</p>}
        {state.status === "error" && (
          <p role="alert" className="text-red-600">
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}

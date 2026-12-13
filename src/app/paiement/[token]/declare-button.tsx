"use client";

import { useState, useTransition } from "react";
import { declarePaid } from "../../actions/payment";

export function DeclareButton({ token }: { token: string }) {
  const [state, setState] = useState<"idle" | "ok" | "error">("idle");
  const [pending, startTransition] = useTransition();

  if (state === "ok") {
    return (
      <p className="rounded-lg bg-emerald-50 p-3 text-emerald-800">
        Merci, le paiement a bien été signalé. Les relances sont arrêtées.
      </p>
    );
  }

  return (
    <>
      <p className="text-zinc-600">
        Vous avez déjà réglé cette facture ? Signalez-le pour arrêter les relances.
      </p>
      <button
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const res = await declarePaid(token);
            setState(res.ok ? "ok" : "error");
          })
        }
        className="rounded-lg bg-indigo-600 px-5 py-3 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
      >
        {pending ? "Envoi…" : "J'ai effectué le paiement"}
      </button>
      {state === "error" && (
        <p role="alert" className="text-sm text-red-600">
          Une erreur est survenue. Réessayez ou répondez directement à l&apos;email reçu.
        </p>
      )}
    </>
  );
}

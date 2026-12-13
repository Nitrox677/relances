"use client";

import { useActionState } from "react";
import type { FormState as State } from "@/lib/form-state";

export function EmailForm({
  action,
  button,
  successStatus,
}: {
  action: (prev: State, formData: FormData) => Promise<State>;
  button: string;
  successStatus: State["status"];
}) {
  const [state, formAction, pending] = useActionState(action, {
    status: "idle",
  });

  if (state.status === successStatus) {
    return <p className="rounded-lg bg-emerald-50 p-4 text-emerald-800">{state.message}</p>;
  }

  return (
    <form action={formAction} className="flex w-full max-w-md flex-col gap-3 sm:flex-row">
      <label htmlFor="email" className="sr-only">
        Adresse email
      </label>
      <input
        id="email"
        name="email"
        type="email"
        required
        placeholder="toi@exemple.fr"
        className="flex-1 rounded-lg border border-zinc-300 px-4 py-3 text-zinc-900 outline-none focus:border-indigo-600"
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-indigo-600 px-5 py-3 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
      >
        {pending ? "Envoi…" : button}
      </button>
      {state.status === "error" && (
        <p role="alert" className="text-sm text-red-600 sm:basis-full">
          {state.message}
        </p>
      )}
    </form>
  );
}

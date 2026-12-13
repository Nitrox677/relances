"use server";

import { createClient } from "@/lib/supabase/server";

import type { FormState as WaitlistState } from "@/lib/form-state";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function joinWaitlist(
  _prev: WaitlistState,
  formData: FormData,
): Promise<WaitlistState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return { status: "error", message: "Adresse email invalide." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("waitlist").insert({ email });

  // 23505 = email déjà inscrit : on répond comme un succès.
  if (error && error.code !== "23505") {
    return { status: "error", message: "Oups, réessaie dans un instant." };
  }
  return { status: "ok", message: "C'est noté ! On te prévient dès l'ouverture." };
}

"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

import type { FormState as LoginState } from "@/lib/form-state";

export async function sendMagicLink(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!email.includes("@")) {
    return { status: "error", message: "Adresse email invalide." };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${siteUrl}/auth/callback` },
  });

  if (error) {
    return { status: "error", message: "Impossible d'envoyer le lien. Réessaie." };
  }
  return {
    status: "sent",
    message: "Lien de connexion envoyé. Ouvre ta boîte mail.",
  };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type SettingsState = { status: "idle" | "ok" | "error"; message?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function saveSettings(
  _prev: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const sender_name = String(formData.get("sender_name") ?? "").trim().slice(0, 80);
  const reply_to = String(formData.get("reply_to") ?? "").trim().toLowerCase();
  const signature = String(formData.get("signature") ?? "").trim().slice(0, 500);

  if (!sender_name) return { status: "error", message: "Indique le nom qui signera les relances." };
  if (!EMAIL_RE.test(reply_to)) return { status: "error", message: "Adresse de réponse invalide." };

  const { error } = await supabase.from("profiles").upsert({
    user_id: user.id,
    sender_name,
    reply_to,
    signature,
    updated_at: new Date().toISOString(),
  });
  if (error) return { status: "error", message: "Impossible d'enregistrer. Réessaie." };

  revalidatePath("/tableau-de-bord");
  return { status: "ok", message: "Paramètres enregistrés." };
}

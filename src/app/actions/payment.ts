"use server";

import { createAdminClient } from "@/lib/supabase/admin";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Appelé par le client final (sans compte) depuis le lien de l'email.
export async function declarePaid(token: string): Promise<{ ok: boolean }> {
  if (!UUID_RE.test(token)) return { ok: false };
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("invoices")
    .update({ client_declared_paid_at: new Date().toISOString() })
    .eq("public_token", token)
    .eq("status", "en_attente")
    .is("client_declared_paid_at", null);
  return { ok: !error };
}

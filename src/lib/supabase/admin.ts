import "server-only";
import { createClient } from "@supabase/supabase-js";

// Client avec la clé secrète : contourne la sécurité par utilisateur (RLS).
// Uniquement pour la tâche planifiée et la page publique de paiement.
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("Variables manquantes : NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SECRET_KEY.");
  }
  return createClient(url, key, { auth: { persistSession: false } });
}

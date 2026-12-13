import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

/** Statut d'abonnement et nombre de factures en attente de l'utilisateur connecté. */
export async function getUsage(supabase: SupabaseClient, userId: string) {
  const [{ data: sub }, { count }] = await Promise.all([
    supabase
      .from("subscriptions")
      .select("status, current_period_end, cancel_at_period_end, stripe_customer_id")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("invoices")
      .select("id", { count: "exact", head: true })
      .eq("status", "en_attente"),
  ]);
  return { subscription: sub, openInvoices: count ?? 0 };
}

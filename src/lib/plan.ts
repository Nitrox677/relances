// Règles des offres, sans dépendance externe.
export const FREE_OPEN_INVOICES = 3;

const ACTIVE_STATUSES = new Set(["active", "trialing", "past_due"]);

export function isPro(status: string | null | undefined): boolean {
  return !!status && ACTIVE_STATUSES.has(status);
}

/** Nombre de factures qu'on peut encore ajouter (Infinity en Pro). */
export function remainingSlots(status: string | null | undefined, openInvoices: number): number {
  if (isPro(status)) return Infinity;
  return Math.max(0, FREE_OPEN_INVOICES - openInvoices);
}

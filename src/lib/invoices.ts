// Fonctions pures autour des factures : formats français, CSV, statut.
// Aucune dépendance à Next ou Supabase pour pouvoir les tester seules.

export type InvoiceStatus = "en_attente" | "payee" | "annulee";

export type Invoice = {
  id: string;
  number: string;
  client_name: string;
  client_email: string;
  amount_cents: number;
  issued_on: string;
  due_on: string;
  status: InvoiceStatus;
  paid_at: string | null;
  pdf_path: string | null;
  reminders_enabled: boolean;
  client_declared_paid_at: string | null;
  reminders: { step: number; sent_at: string }[];
};

export type InvoiceInput = {
  number: string;
  client_name: string;
  client_email: string;
  amount_cents: number;
  issued_on: string;
  due_on: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** "1 234,56", "1234.56", "1 234 €" → centimes. null si invalide. */
export function parseAmount(raw: string): number | null {
  const cleaned = raw
    .replace(/[\s  €]/g, "")
    .replace(/[.,](?=\d{3}(?:[.,]|$))/g, "")
    .replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const cents = Math.round(Number(cleaned) * 100);
  return cents > 0 ? cents : null;
}

/** "2026-12-31" ou "31/12/2026" → "2026-12-31". null si invalide. */
export function parseDate(raw: string): string | null {
  const s = raw.trim();
  let y: number, m: number, d: number;
  let match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
  if (match) {
    [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  } else if ((match = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(s))) {
    [d, m, y] = [Number(match[1]), Number(match[2]), Number(match[3])];
  } else {
    return null;
  }
  const date = new Date(Date.UTC(y, m - 1, d));
  if (
    date.getUTCFullYear() !== y ||
    date.getUTCMonth() !== m - 1 ||
    date.getUTCDate() !== d
  ) {
    return null;
  }
  return date.toISOString().slice(0, 10);
}

export function formatEuros(cents: number): string {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(
    cents / 100,
  );
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

/** Jours entre l'échéance et aujourd'hui : positif = en retard. */
export function daysLate(dueOn: string, today: string): number {
  const ms = Date.parse(`${today}T00:00:00Z`) - Date.parse(`${dueOn}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

/** Valide les champs bruts d'un formulaire ou d'une ligne CSV. */
export function validateInvoice(fields: Record<string, string>):
  | { ok: true; value: InvoiceInput }
  | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const number = (fields.number ?? "").trim();
  const client_name = (fields.client_name ?? "").trim();
  const client_email = (fields.client_email ?? "").trim().toLowerCase();
  const amount_cents = parseAmount(fields.amount ?? "");
  const due_on = parseDate(fields.due_on ?? "");
  const issuedRaw = (fields.issued_on ?? "").trim();
  const issued_on = issuedRaw ? parseDate(issuedRaw) : new Date().toISOString().slice(0, 10);

  if (!number) errors.push("Numéro de facture manquant.");
  if (!client_name) errors.push("Nom du client manquant.");
  if (!EMAIL_RE.test(client_email)) errors.push("Email du client invalide.");
  if (amount_cents === null) errors.push("Montant invalide.");
  if (!due_on) errors.push("Date d'échéance invalide.");
  if (!issued_on) errors.push("Date d'émission invalide.");
  if (due_on && issued_on && due_on < issued_on) {
    errors.push("L'échéance est avant la date d'émission.");
  }

  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    value: {
      number,
      client_name,
      client_email,
      amount_cents: amount_cents!,
      issued_on: issued_on!,
      due_on: due_on!,
    },
  };
}

/** Découpe un CSV (séparateur ; ou , détecté sur l'en-tête, guillemets gérés). */
export function parseCsv(text: string): string[][] {
  const content = text.replace(/^﻿/, "");
  const firstLine = content.split(/\r?\n/, 1)[0] ?? "";
  const sep = (firstLine.match(/;/g)?.length ?? 0) >= (firstLine.match(/,/g)?.length ?? 0) ? ";" : ",";

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < content.length; i++) {
    const c = content[i];
    if (quoted) {
      if (c === '"' && content[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') {
        quoted = false;
      } else {
        cell += c;
      }
    } else if (c === '"') {
      quoted = true;
    } else if (c === sep) {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && content[i + 1] === "\n") i++;
      row.push(cell);
      if (row.some((v) => v.trim() !== "")) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += c;
    }
  }
  row.push(cell);
  if (row.some((v) => v.trim() !== "")) rows.push(row);
  return rows;
}

// Noms de colonnes acceptés (en minuscules, sans accents) pour chaque champ.
const HEADER_ALIASES: Record<keyof InvoiceInput | "amount", string[]> = {
  number: ["numero", "n°", "no", "facture", "numero de facture", "reference", "ref"],
  client_name: ["client", "nom", "nom du client", "societe", "entreprise"],
  client_email: ["email", "e-mail", "mail", "email du client", "courriel"],
  amount: ["montant", "montant ttc", "total", "total ttc", "amount"],
  amount_cents: [],
  issued_on: ["date", "date d'emission", "date de facture", "emission", "emise le"],
  due_on: ["echeance", "date d'echeance", "date limite", "a payer avant", "due"],
};

function normalizeHeader(h: string): string {
  return h.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

export type CsvImport = {
  valid: InvoiceInput[];
  rejected: { line: number; errors: string[] }[];
  missingColumns: string[];
};

export function importInvoicesFromCsv(text: string): CsvImport {
  const [header, ...lines] = parseCsv(text);
  const result: CsvImport = { valid: [], rejected: [], missingColumns: [] };
  if (!header) {
    result.missingColumns = ["numero", "client", "email", "montant", "echeance"];
    return result;
  }

  const normalized = header.map(normalizeHeader);
  const index: Record<string, number> = {};
  for (const [field, aliases] of Object.entries(HEADER_ALIASES)) {
    const i = normalized.findIndex((h) => aliases.includes(h));
    if (i >= 0) index[field] = i;
  }
  const required = { number: "numero", client_name: "client", client_email: "email", amount: "montant", due_on: "echeance" };
  result.missingColumns = Object.entries(required)
    .filter(([field]) => index[field] === undefined)
    .map(([, label]) => label);
  if (result.missingColumns.length) return result;

  lines.forEach((cells, i) => {
    const fields: Record<string, string> = {};
    for (const [field, col] of Object.entries(index)) fields[field] = cells[col] ?? "";
    const check = validateInvoice(fields);
    if (check.ok) result.valid.push(check.value);
    else result.rejected.push({ line: i + 2, errors: check.errors });
  });
  return result;
}

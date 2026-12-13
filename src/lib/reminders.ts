// Scénario de relances et rédaction des emails. Fonctions pures, testées seules.
import { daysLate, formatDate, formatEuros } from "./invoices.ts";

export type Step = { offset: number; label: string };

/** Scénario par défaut : jours par rapport à l'échéance (négatif = avant). */
export const DEFAULT_STEPS: Step[] = [
  { offset: -3, label: "Rappel courtois" },
  { offset: 3, label: "Relance amicale" },
  { offset: 10, label: "Relance ferme" },
  { offset: 20, label: "Dernier rappel" },
];

/**
 * Étape à envoyer aujourd'hui, ou null.
 * On n'envoie qu'un seul email par passage : l'étape la plus avancée déjà atteinte,
 * si elle n'a pas été envoyée. Une facture importée en retard de 25 jours reçoit
 * donc directement le dernier rappel, et pas quatre emails d'un coup.
 */
export function stepToSend(
  dueOn: string,
  today: string,
  sentSteps: number[],
  steps: Step[] = DEFAULT_STEPS,
): number | null {
  const late = daysLate(dueOn, today);
  let reached = -1;
  steps.forEach((s, i) => {
    if (s.offset <= late) reached = i;
  });
  if (reached < 0) return null;
  const lastSent = sentSteps.length ? Math.max(...sentSteps) : -1;
  return reached > lastSent ? reached : null;
}

/** Date prévue de la prochaine relance, ou null s'il n'y en a plus. */
export function nextReminderDate(
  dueOn: string,
  sentSteps: number[],
  steps: Step[] = DEFAULT_STEPS,
): { date: string; step: number } | null {
  const lastSent = sentSteps.length ? Math.max(...sentSteps) : -1;
  const next = lastSent + 1;
  if (next >= steps.length) return null;
  const d = new Date(`${dueOn}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + steps[next].offset);
  return { date: d.toISOString().slice(0, 10), step: next };
}

export type EmailContext = {
  invoiceNumber: string;
  amountCents: number;
  dueOn: string;
  today: string;
  senderName: string;
  signature: string;
  paymentUrl: string;
};

export type Email = { subject: string; text: string };

export function renderReminder(step: number, ctx: EmailContext): Email {
  const n = ctx.invoiceNumber;
  const amount = formatEuros(ctx.amountCents);
  const due = formatDate(ctx.dueOn);
  const late = daysLate(ctx.dueOn, ctx.today);
  const signature = ctx.signature.trim() || ctx.senderName.trim();

  const bodies: Email[] = [
    {
      subject: `Rappel : facture ${n} à régler le ${due}`,
      text: `Petit rappel : la facture ${n}, d'un montant de ${amount}, arrive à échéance le ${due}.\n\nSi le règlement est déjà en cours, merci, et ne tenez pas compte de ce message.`,
    },
    {
      subject: `Facture ${n} : échéance dépassée`,
      text: `La facture ${n}, d'un montant de ${amount}, est arrivée à échéance le ${due} et nous n'avons pas encore reçu son règlement. Il s'agit sans doute d'un simple oubli.\n\nPourriez-vous nous indiquer la date de paiement prévue ?`,
    },
    {
      subject: `Relance : facture ${n} impayée depuis ${late} jours`,
      text: `Sauf erreur de notre part, la facture ${n}, d'un montant de ${amount} et arrivée à échéance le ${due}, reste impayée ${late} jours après son échéance.\n\nNous vous remercions de procéder à son règlement dans les meilleurs délais. Pour rappel, tout retard de paiement entraîne de plein droit des pénalités de retard ainsi qu'une indemnité forfaitaire de 40 € pour frais de recouvrement (article L441-10 du Code de commerce).`,
    },
    {
      subject: `Dernier rappel avant mise en demeure : facture ${n}`,
      text: `Malgré nos précédentes relances, la facture ${n}, d'un montant de ${amount} et arrivée à échéance le ${due}, reste impayée ${late} jours après son échéance.\n\nSans règlement de votre part sous 8 jours, nous serons contraints de vous adresser une mise en demeure, puis d'engager les démarches de recouvrement prévues par la loi, pénalités de retard et indemnité forfaitaire de 40 € incluses.`,
    },
  ];

  const body = bodies[Math.min(step, bodies.length - 1)];
  return {
    subject: body.subject,
    text: `Bonjour,\n\n${body.text}\n\nVous avez déjà effectué le paiement ? Signalez-le en un clic : ${ctx.paymentUrl}\n\nBien cordialement,\n${signature}`,
  };
}

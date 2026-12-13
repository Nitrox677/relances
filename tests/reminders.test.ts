import { test } from "node:test";
import assert from "node:assert/strict";
import { nextReminderDate, renderReminder, stepToSend } from "../src/lib/reminders.ts";

const due = "2026-12-20";

test("rien avant J-3", () => {
  assert.equal(stepToSend(due, "2026-12-16", []), null);
});

test("rappel courtois à J-3", () => {
  assert.equal(stepToSend(due, "2026-12-17", []), 0);
  assert.equal(stepToSend(due, "2026-12-17", [0]), null);
});

test("relance amicale à J+3, ferme à J+10", () => {
  assert.equal(stepToSend(due, "2026-12-23", [0]), 1);
  assert.equal(stepToSend(due, "2026-12-30", [0, 1]), 2);
  assert.equal(stepToSend(due, "2026-12-29", [0, 1]), null);
});

test("une facture importée très en retard ne reçoit qu'un seul email", () => {
  assert.equal(stepToSend(due, "2027-01-20", []), 3);
  assert.equal(stepToSend(due, "2027-01-21", [3]), null);
});

test("prochaine relance prévue", () => {
  assert.deepEqual(nextReminderDate(due, []), { date: "2026-12-17", step: 0 });
  assert.deepEqual(nextReminderDate(due, [0, 1]), { date: "2026-12-30", step: 2 });
  assert.equal(nextReminderDate(due, [3]), null);
});

test("l'email ferme rappelle l'indemnité et contient le lien de paiement", () => {
  const email = renderReminder(2, {
    invoiceNumber: "F-001",
    amountCents: 120000,
    dueOn: due,
    today: "2026-12-30",
    senderName: "Ilias Dev",
    signature: "",
    paymentUrl: "https://exemple.fr/paiement/abc",
  });
  assert.match(email.subject, /impayée depuis 10 jours/);
  assert.match(email.text, /40 €/);
  assert.match(email.text, /https:\/\/exemple.fr\/paiement\/abc/);
  assert.match(email.text, /Ilias Dev$/);
});

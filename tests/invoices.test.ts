import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseAmount,
  parseDate,
  daysLate,
  validateInvoice,
  parseCsv,
  importInvoicesFromCsv,
} from "../src/lib/invoices.ts";

test("parseAmount gère les formats français", () => {
  assert.equal(parseAmount("1 234,56"), 123456);
  assert.equal(parseAmount("1234.5"), 123450);
  assert.equal(parseAmount("1.234,56 €"), 123456);
  assert.equal(parseAmount("1,234.56"), 123456);
  assert.equal(parseAmount("500"), 50000);
  assert.equal(parseAmount("0"), null);
  assert.equal(parseAmount("abc"), null);
  assert.equal(parseAmount(""), null);
});

test("parseDate accepte ISO et JJ/MM/AAAA", () => {
  assert.equal(parseDate("2026-12-31"), "2026-12-31");
  assert.equal(parseDate("31/12/2026"), "2026-12-31");
  assert.equal(parseDate("1/2/2027"), "2027-02-01");
  assert.equal(parseDate("31/02/2026"), null);
  assert.equal(parseDate("hier"), null);
});

test("daysLate compte les jours de retard", () => {
  assert.equal(daysLate("2026-12-01", "2026-12-13"), 12);
  assert.equal(daysLate("2026-12-20", "2026-12-13"), -7);
});

test("validateInvoice signale les champs invalides", () => {
  const bad = validateInvoice({ number: "", client_name: "A", client_email: "x", amount: "-3", due_on: "nope" });
  assert.equal(bad.ok, false);
  const good = validateInvoice({
    number: "F-001",
    client_name: "Acme",
    client_email: "Compta@Acme.fr",
    amount: "1 200,00",
    issued_on: "01/12/2026",
    due_on: "31/12/2026",
  });
  assert.ok(good.ok);
  if (good.ok) assert.equal(good.value.client_email, "compta@acme.fr");
});

test("parseCsv gère guillemets et point-virgule", () => {
  assert.deepEqual(parseCsv('a;b\n"x;y";"il dit ""oui"""\n'), [
    ["a", "b"],
    ["x;y", 'il dit "oui"'],
  ]);
});

test("importInvoicesFromCsv reconnaît les en-têtes français", () => {
  const csv = [
    "N°;Client;E-mail;Montant TTC;Date d'émission;Échéance",
    "F-001;Acme;compta@acme.fr;1 200,00;01/12/2026;31/12/2026",
    "F-002;Beta;pas-un-email;300;01/12/2026;15/12/2026",
  ].join("\r\n");
  const r = importInvoicesFromCsv(csv);
  assert.deepEqual(r.missingColumns, []);
  assert.equal(r.valid.length, 1);
  assert.equal(r.valid[0].amount_cents, 120000);
  assert.deepEqual(r.rejected.map((x) => x.line), [3]);
});

test("importInvoicesFromCsv signale les colonnes manquantes", () => {
  const r = importInvoicesFromCsv("nom,total\nAcme,100");
  assert.deepEqual(r.missingColumns, ["numero", "email", "echeance"]);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { isPro, remainingSlots } from "../src/lib/plan.ts";

test("offre gratuite limitée à 3 factures en attente", () => {
  assert.equal(remainingSlots(null, 0), 3);
  assert.equal(remainingSlots("inactive", 2), 1);
  assert.equal(remainingSlots("canceled", 5), 0);
});

test("offre Pro illimitée, y compris en cas d'échec de paiement temporaire", () => {
  assert.equal(isPro("active"), true);
  assert.equal(isPro("past_due"), true);
  assert.equal(remainingSlots("active", 50), Infinity);
  assert.equal(isPro("canceled"), false);
});

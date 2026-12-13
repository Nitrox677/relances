import "server-only";
import Stripe from "stripe";

export function stripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Variable manquante : STRIPE_SECRET_KEY.");
  return new Stripe(key);
}

import "server-only";

export type OutgoingEmail = {
  to: string;
  fromName: string;
  replyTo?: string;
  subject: string;
  text: string;
};

/** Envoie un email via l'API Resend. Renvoie l'identifiant Resend. */
export async function sendEmail(email: OutgoingEmail): Promise<string> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromAddress = process.env.EMAIL_FROM_ADDRESS;
  if (!apiKey || !fromAddress) {
    throw new Error("Variables manquantes : RESEND_API_KEY et EMAIL_FROM_ADDRESS.");
  }

  // Le nom affiché est celui de l'utilisateur, l'adresse est celle du domaine vérifié.
  const safeName = email.fromName.replace(/["<>\r\n]/g, "").trim() || "Relances";

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: `${safeName} <${fromAddress}>`,
      to: [email.to],
      reply_to: email.replyTo || undefined,
      subject: email.subject,
      text: email.text,
    }),
  });

  if (!res.ok) {
    throw new Error(`Resend ${res.status} : ${await res.text()}`);
  }
  const data = (await res.json()) as { id: string };
  return data.id;
}

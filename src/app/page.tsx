import Link from "next/link";
import { joinWaitlist } from "./actions/waitlist";
import { EmailForm } from "./email-form";

const STEPS = [
  {
    title: "Ajoute tes factures",
    text: "Saisie en 30 secondes ou import CSV depuis ton logiciel de facturation, quel qu'il soit.",
  },
  {
    title: "Choisis ton scénario",
    text: "Rappel courtois avant l'échéance, puis relances de plus en plus fermes. Tout est modifiable.",
  },
  {
    title: "Fais-toi payer",
    text: "Les emails partent à ton nom, au bon moment. Les relances s'arrêtent dès que la facture est payée.",
  },
];

const TIMELINE = [
  { day: "J-3", label: "Rappel courtois avant l'échéance" },
  { day: "J+3", label: "Relance amicale" },
  { day: "J+10", label: "Relance ferme, pénalités et indemnité de 40 € rappelées" },
  { day: "J+20", label: "Dernier rappel avant mise en demeure" },
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-white text-zinc-900">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5">
        <span className="text-lg font-semibold">Relances</span>
        <Link href="/connexion" className="text-sm font-medium text-indigo-600 hover:underline">
          Se connecter
        </Link>
      </header>

      <main className="flex flex-1 flex-col">
        <section className="mx-auto flex w-full max-w-5xl flex-col items-start gap-6 px-6 py-20">
          <p className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700">
            Pour les freelances et les TPE
          </p>
          <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Tes factures impayées se relancent toutes seules.
          </h1>
          <p className="max-w-2xl text-lg text-zinc-600">
            Arrête de courir après tes clients. Relances envoie le bon email au bon moment,
            avec le bon ton, jusqu&apos;à ce que tu sois payé.
          </p>
          <EmailForm action={joinWaitlist} button="Rejoindre la liste d'attente" successStatus="ok" />
          <p className="text-sm text-zinc-500">Gratuit pendant la bêta. Aucune carte bancaire demandée.</p>
        </section>

        <section className="bg-zinc-50 py-16">
          <div className="mx-auto grid max-w-5xl gap-8 px-6 sm:grid-cols-3">
            {STEPS.map((step, i) => (
              <div key={step.title}>
                <p className="text-sm font-semibold text-indigo-600">Étape {i + 1}</p>
                <h2 className="mt-1 text-xl font-semibold">{step.title}</h2>
                <p className="mt-2 text-zinc-600">{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-5xl px-6 py-16">
          <h2 className="text-2xl font-semibold">Un scénario de relances prêt à l&apos;emploi</h2>
          <ol className="mt-6 space-y-3">
            {TIMELINE.map((t) => (
              <li key={t.day} className="flex items-baseline gap-4">
                <span className="w-14 shrink-0 font-mono font-semibold text-indigo-600">{t.day}</span>
                <span className="text-zinc-700">{t.label}</span>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="border-t border-zinc-200 py-6 text-center text-sm text-zinc-500">
        © 2026 Relances
      </footer>
    </div>
  );
}

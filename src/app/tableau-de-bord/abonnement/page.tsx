import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/invoices";
import { FREE_OPEN_INVOICES, isPro } from "@/lib/plan";
import { getUsage } from "@/lib/subscription";
import { openBillingPortal, startCheckout } from "../../actions/billing";

export default function AbonnementPage({ searchParams }: PageProps<"/tableau-de-bord/abonnement">) {
  return (
    <>
      <h1 className="text-2xl font-semibold">Abonnement</h1>
      <Suspense fallback={<p className="text-zinc-500">Chargement…</p>}>
        <Plan searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Plan({
  searchParams,
}: {
  searchParams: PageProps<"/tableau-de-bord/abonnement">["searchParams"];
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { subscription, openInvoices } = await getUsage(supabase, user.id);
  const pro = isPro(subscription?.status);
  const button =
    "rounded-lg px-5 py-2.5 font-medium disabled:opacity-60";

  return (
    <>
      {params.merci && (
        <p className="rounded-xl bg-emerald-50 p-4 text-emerald-800">
          Merci ! Ton abonnement sera actif dans quelques secondes. Recharge la page si besoin.
        </p>
      )}
      {params.limite && !pro && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
          Tu as atteint la limite de l&apos;offre gratuite ({FREE_OPEN_INVOICES} factures en attente).
        </p>
      )}

      {pro ? (
        <section className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-6">
          <p className="text-lg font-semibold">Offre Pro</p>
          <p className="text-zinc-600">
            {subscription?.cancel_at_period_end ? "Se termine le " : "Prochain renouvellement le "}
            {subscription?.current_period_end
              ? formatDate(subscription.current_period_end.slice(0, 10))
              : "—"}
            .
          </p>
          {subscription?.status === "past_due" && (
            <p className="text-red-600">Le dernier paiement a échoué. Mets à jour ta carte.</p>
          )}
          <form action={openBillingPortal}>
            <button className={`${button} border border-zinc-300 hover:bg-zinc-100`}>
              Gérer mon abonnement et mes factures
            </button>
          </form>
        </section>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2 rounded-2xl border border-zinc-200 bg-white p-6">
            <p className="text-lg font-semibold">Gratuit</p>
            <p className="text-3xl font-bold">0 €</p>
            <p className="text-zinc-600">
              {FREE_OPEN_INVOICES} factures en attente à la fois. Tu en as {openInvoices}.
            </p>
            <p className="mt-auto text-sm text-zinc-500">Ton offre actuelle</p>
          </div>
          <div className="flex flex-col gap-2 rounded-2xl border-2 border-indigo-600 bg-white p-6">
            <p className="text-lg font-semibold">Pro</p>
            <p className="text-3xl font-bold">
              15 € <span className="text-base font-normal text-zinc-500">/ mois</span>
            </p>
            <p className="text-zinc-600">Factures illimitées. Ou 150 € par an, soit 2 mois offerts.</p>
            <div className="mt-auto flex flex-wrap gap-3 pt-2">
              <form action={startCheckout.bind(null, "mois")}>
                <button className={`${button} bg-indigo-600 text-white hover:bg-indigo-700`}>
                  15 € par mois
                </button>
              </form>
              <form action={startCheckout.bind(null, "an")}>
                <button className={`${button} border border-indigo-600 text-indigo-700 hover:bg-indigo-50`}>
                  150 € par an
                </button>
              </form>
            </div>
          </div>
        </section>
      )}
    </>
  );
}

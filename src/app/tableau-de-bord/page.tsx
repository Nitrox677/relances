import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "../actions/auth";

export default function TableauDeBordPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-10 text-zinc-900">
      <Suspense fallback={<p className="text-zinc-500">Chargement…</p>}>
        <Header />
      </Suspense>
      <section className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-zinc-500">
        Tes factures apparaîtront ici. (Semaine 2 du MVP)
      </section>
    </main>
  );
}

async function Header() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-semibold">Tableau de bord</h1>
        <p className="text-zinc-600">Connecté en tant que {user.email}</p>
      </div>
      <form action={signOut}>
        <button className="rounded-lg border border-zinc-300 px-4 py-2 text-sm hover:bg-zinc-100">
          Se déconnecter
        </button>
      </form>
    </div>
  );
}

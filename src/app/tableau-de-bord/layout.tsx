import Link from "next/link";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "../actions/auth";

export default function DashboardLayout({ children }: LayoutProps<"/tableau-de-bord">) {
  return (
    <div className="flex flex-1 flex-col bg-zinc-50 text-zinc-900">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/tableau-de-bord" className="text-lg font-semibold">
            Relances
          </Link>
          <Suspense fallback={null}>
            <UserMenu />
          </Suspense>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-10">
        {children}
      </main>
    </div>
  );
}

async function UserMenu() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return (
    <div className="flex items-center gap-4 text-sm">
      <Link href="/tableau-de-bord/abonnement" className="font-medium text-zinc-700 hover:underline">
        Abonnement
      </Link>
      <Link href="/tableau-de-bord/parametres" className="font-medium text-zinc-700 hover:underline">
        Paramètres
      </Link>
      <span className="hidden text-zinc-600 sm:inline">{user?.email}</span>
      <form action={signOut}>
        <button className="rounded-lg border border-zinc-300 px-3 py-1.5 hover:bg-zinc-100">
          Se déconnecter
        </button>
      </form>
    </div>
  );
}

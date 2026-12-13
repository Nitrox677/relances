import Link from "next/link";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col bg-white text-zinc-900">
      <header className="mx-auto w-full max-w-3xl px-6 py-5">
        <Link href="/" className="text-lg font-semibold">
          Relances
        </Link>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-20 [&_h1]:mb-6 [&_h1]:text-3xl [&_h1]:font-bold [&_h2]:mt-8 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_p]:mb-3 [&_p]:text-zinc-700">
        {children}
      </main>
    </div>
  );
}

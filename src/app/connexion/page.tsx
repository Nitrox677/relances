import Link from "next/link";
import { sendMagicLink } from "../actions/auth";
import { EmailForm } from "../email-form";

export default function ConnexionPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 bg-zinc-50 px-6 py-20 text-zinc-900">
      <Link href="/" className="text-lg font-semibold">
        Relances
      </Link>
      <div className="flex w-full max-w-md flex-col gap-4 rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold">Connexion</h1>
        <p className="text-zinc-600">
          Entre ton email : on t&apos;envoie un lien pour te connecter, sans mot de passe.
        </p>
        <EmailForm action={sendMagicLink} button="Recevoir le lien" successStatus="sent" />
      </div>
    </main>
  );
}

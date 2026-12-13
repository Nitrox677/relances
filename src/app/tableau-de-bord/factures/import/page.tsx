import { ImportForm } from "./import-form";

export default function ImportPage() {
  return (
    <>
      <div>
        <h1 className="text-2xl font-semibold">Importer des factures</h1>
        <p className="mt-2 max-w-2xl text-zinc-600">
          Exporte tes factures en CSV depuis ton logiciel de facturation. Le fichier doit contenir au
          moins les colonnes <strong>numéro</strong>, <strong>client</strong>, <strong>email</strong>,{" "}
          <strong>montant</strong> et <strong>échéance</strong>. La date d&apos;émission est facultative.
          Les factures déjà présentes sont ignorées.
        </p>
      </div>
      <pre className="overflow-x-auto rounded-lg bg-zinc-900 p-4 text-sm text-zinc-100">
{`Numéro;Client;Email;Montant;Date;Échéance
F-2026-001;Acme SARL;compta@acme.fr;1 200,00;01/12/2026;31/12/2026`}
      </pre>
      <ImportForm />
    </>
  );
}

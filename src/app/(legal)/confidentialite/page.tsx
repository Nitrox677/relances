import { EDITEUR } from "../editeur";

export const metadata = { title: "Politique de confidentialité | Relances" };

export default function Confidentialite() {
  return (
    <>
      <h1>Politique de confidentialité</h1>
      <p>Version du 13 décembre 2026.</p>

      <h2>Responsable du traitement</h2>
      <p>
        {EDITEUR.nom}, contact : {EDITEUR.email}.
      </p>

      <h2>Données collectées</h2>
      <ul>
        <li>Utilisateurs : adresse email, nom d&apos;expéditeur, signature, données d&apos;abonnement.</li>
        <li>
          Clients des utilisateurs : nom, adresse email et informations de facture, saisis par
          l&apos;utilisateur. Pour ces données, nous agissons comme sous-traitant de
          l&apos;utilisateur.
        </li>
        <li>Liste d&apos;attente : adresse email.</li>
      </ul>

      <h2>Finalités et bases légales</h2>
      <ul>
        <li>Fournir le service et envoyer les relances : exécution du contrat.</li>
        <li>Facturer l&apos;abonnement : exécution du contrat et obligations comptables.</li>
        <li>Prévenir de l&apos;ouverture du service (liste d&apos;attente) : consentement.</li>
      </ul>

      <h2>Destinataires et sous-traitants</h2>
      <ul>
        <li>Supabase (base de données, Union européenne)</li>
        <li>Vercel (hébergement du site)</li>
        <li>Resend (envoi des emails)</li>
        <li>Stripe (paiement des abonnements)</li>
      </ul>
      <p>
        Certains de ces prestataires peuvent transférer des données hors de l&apos;Union européenne,
        dans le cadre des garanties prévues par le RGPD (clauses contractuelles types).
      </p>

      <h2>Durée de conservation</h2>
      <p>
        Les données sont conservées pendant la durée du compte, puis supprimées dans un délai de 30
        jours après sa fermeture, sauf obligation légale de conservation (factures : 10 ans).
      </p>

      <h2>Vos droits</h2>
      <p>
        Vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;effacement, de limitation,
        d&apos;opposition et de portabilité. Écrivez à {EDITEUR.email}. Vous pouvez aussi saisir la
        CNIL (cnil.fr).
      </p>
    </>
  );
}

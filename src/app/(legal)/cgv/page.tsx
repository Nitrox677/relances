import { EDITEUR } from "../editeur";

export const metadata = { title: "Conditions générales de vente | Relances" };

export default function CGV() {
  return (
    <>
      <h1>Conditions générales de vente et d&apos;utilisation</h1>
      <p>Version du 13 décembre 2026.</p>

      <h2>1. Objet</h2>
      <p>
        Relances est un logiciel en ligne édité par {EDITEUR.nom} qui permet à des professionnels de
        suivre leurs factures et d&apos;envoyer automatiquement des emails de relance à leurs clients
        professionnels. Le service est réservé aux professionnels.
      </p>

      <h2>2. Rôle de l&apos;utilisateur</h2>
      <p>
        Les relances sont envoyées au nom et pour le compte de l&apos;utilisateur, qui en choisit le
        déclenchement et en reste seul responsable. Relances n&apos;est pas une société de
        recouvrement : il n&apos;encaisse aucune somme et n&apos;intervient pas auprès des débiteurs.
        L&apos;utilisateur garantit l&apos;exactitude des factures et des adresses qu&apos;il saisit.
      </p>

      <h2>3. Offres et prix</h2>
      <ul>
        <li>Offre gratuite : suivi de 3 factures en attente à la fois.</li>
        <li>Offre Pro : 15 € par mois ou 150 € par an, factures illimitées.</li>
      </ul>
      <p>
        Les prix sont indiqués hors taxes. {EDITEUR.tva}. Le paiement se fait par carte via Stripe.
        L&apos;abonnement est renouvelé automatiquement à chaque échéance.
      </p>

      <h2>4. Résiliation</h2>
      <p>
        L&apos;utilisateur peut résilier à tout moment depuis la page Abonnement. La résiliation prend
        effet à la fin de la période en cours, déjà payée, sans remboursement au prorata.
      </p>

      <h2>5. Disponibilité et responsabilité</h2>
      <p>
        L&apos;éditeur met en œuvre les moyens raisonnables pour assurer l&apos;accès au service, sans
        garantie de disponibilité continue. Sa responsabilité est limitée aux sommes payées par
        l&apos;utilisateur au cours des 12 derniers mois.
      </p>

      <h2>6. Données personnelles</h2>
      <p>
        Le traitement des données est décrit dans la politique de confidentialité. Pour les données
        des clients de l&apos;utilisateur, l&apos;éditeur agit en tant que sous-traitant au sens du RGPD.
      </p>

      <h2>7. Droit applicable</h2>
      <p>
        Les présentes conditions sont soumises au droit français. En cas de litige, et à défaut
        d&apos;accord amiable, les tribunaux compétents sont ceux du ressort du siège de l&apos;éditeur.
      </p>
      <p>Contact : {EDITEUR.email}</p>
    </>
  );
}

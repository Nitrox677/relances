import { EDITEUR, HEBERGEUR } from "../editeur";

export const metadata = { title: "Mentions légales | Relances" };

export default function MentionsLegales() {
  return (
    <>
      <h1>Mentions légales</h1>
      <h2>Éditeur du site</h2>
      <p>
        {EDITEUR.nom}, {EDITEUR.statut}
        <br />
        SIREN : {EDITEUR.siren}
        <br />
        Adresse : {EDITEUR.adresse}
        <br />
        Contact : {EDITEUR.email}
        <br />
        {EDITEUR.tva}
      </p>
      <p>Directeur de la publication : {EDITEUR.directeurPublication}</p>
      <h2>Hébergement</h2>
      <p>{HEBERGEUR}</p>
      <p>Base de données et fichiers : Supabase, hébergés dans l&apos;Union européenne.</p>
    </>
  );
}

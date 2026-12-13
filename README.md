# Relances

SaaS de relances automatiques d'impayés pour freelances et TPE : l'utilisateur ajoute ses factures, et l'application relance ses clients par email (J-3, J+3, J+10, J+20) jusqu'au paiement.

## Stack

- Next.js 16 (App Router, TypeScript, Tailwind), hébergé sur Vercel
- Supabase : base Postgres, connexion par lien magique, stockage des PDF
- Resend : envoi des emails de relance
- Stripe : abonnements (Gratuit : 3 factures en attente, Pro : 15 €/mois ou 150 €/an)

## Pages

| Route | Rôle |
| --- | --- |
| `/` | Landing page, inscription |
| `/connexion` | Connexion sans mot de passe (lien magique) |
| `/tableau-de-bord` | Factures, montants à encaisser et en retard, relances |
| `/tableau-de-bord/factures/nouvelle` | Ajout d'une facture, PDF facultatif |
| `/tableau-de-bord/factures/import` | Import CSV (`;` ou `,`, en-têtes en français) |
| `/tableau-de-bord/parametres` | Expéditeur, adresse de réponse, signature, aperçu des emails |
| `/tableau-de-bord/abonnement` | Passage à Pro, gestion de l'abonnement |
| `/paiement/[token]` | Page publique où le client signale qu'il a payé |
| `/api/cron/relances` | Tâche quotidienne qui envoie les relances (8 h UTC) |
| `/api/stripe/webhook` | Réception des événements Stripe |
| `/mentions-legales`, `/cgv`, `/confidentialite` | Pages légales |

## Mise en ligne, pas à pas

Compte environ 1 h 30. Seul le nom de domaine est payant (environ 10 €/an).

### 1. Nom de domaine

Achète un domaine (par exemple chez OVH, Gandi ou Cloudflare). Dans la suite, `ton-domaine.fr` le remplace.

### 2. Supabase (base de données et connexion)

1. Crée un projet gratuit sur [supabase.com](https://supabase.com), région **Europe (Paris ou Francfort)**.
2. **SQL Editor** : exécute, dans l'ordre, les 4 fichiers de `supabase/migrations/`.
3. **Authentication > URL Configuration** :
   - Site URL : `https://ton-domaine.fr`
   - Redirect URLs : `https://ton-domaine.fr/auth/callback` et `http://localhost:3000/auth/callback`
4. **Project Settings > API Keys** : note l'URL du projet, la clé *publishable* et la clé *secret*.
5. Après l'étape 3 (Resend), reviens dans **Authentication > Emails > SMTP Settings** et active le SMTP personnalisé : hôte `smtp.resend.com`, port `465`, utilisateur `resend`, mot de passe = ta clé API Resend, expéditeur `connexion@ton-domaine.fr`. Sans ça, Supabase n'envoie que quelques emails de connexion par heure.

### 3. Resend (envoi des emails)

1. Crée un compte sur [resend.com](https://resend.com) (gratuit jusqu'à 3 000 emails/mois et 100/jour).
2. **Domains > Add domain** : ajoute `ton-domaine.fr` et copie les enregistrements DNS demandés chez ton registraire. Attends que le domaine passe en *Verified*.
3. **API Keys** : crée une clé.

### 4. Stripe (paiements)

1. Crée un compte sur [stripe.com](https://stripe.com) et active-le (il faut ton numéro SIREN, donc une micro-entreprise).
2. **Catalogue de produits** : crée le produit « Relances Pro » avec deux prix récurrents : 15 € par mois et 150 € par an. Note les deux identifiants `price_…`.
3. **Paramètres > Facturation > Portail client** : active le portail (résiliation, changement de carte, factures).
4. **Développeurs > Webhooks** : ajoute l'adresse `https://ton-domaine.fr/api/stripe/webhook` avec les événements `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`. Note le secret `whsec_…`.

Commence en **mode test** (cartes de test Stripe), puis refais l'étape 2 et 4 en mode réel avant d'ouvrir au public.

### 5. Vercel (hébergement)

1. Sur [vercel.com](https://vercel.com), connecte ton GitHub et importe le dépôt `relances`.
2. Ajoute les variables d'environnement listées dans `.env.example`, avec `NEXT_PUBLIC_SITE_URL=https://ton-domaine.fr` et un `CRON_SECRET` long et aléatoire.
3. Déploie, puis **Settings > Domains** : ajoute `ton-domaine.fr` et suis les instructions DNS.
4. La tâche quotidienne des relances est déclarée dans `vercel.json`, Vercel la lance seul chaque jour à 8 h UTC.

L'offre gratuite Hobby de Vercel est prévue pour un usage personnel. Dès tes premiers clients payants, passe en Pro (20 $/mois) ou déplace l'hébergement.

### 6. Pages légales

Remplis tes informations dans `src/app/(legal)/editeur.ts` (nom, SIREN, adresse, email), puis relis les CGV et la politique de confidentialité. Un avis de juriste ou de ta CCI est conseillé.

### 7. Vérifier que tout marche

1. Inscris-toi sur le site, puis renseigne **Paramètres** (nom d'expéditeur obligatoire).
2. Ajoute une facture dont le client est **ta propre adresse email**, avec une échéance dans 3 jours.
3. Lance la tâche à la main au lieu d'attendre 8 h :
   ```bash
   curl -H "Authorization: Bearer TON_CRON_SECRET" https://ton-domaine.fr/api/cron/relances
   ```
   Tu dois recevoir le rappel courtois, et le tableau de bord doit afficher « 1 envoyée ».
4. Clique sur le lien « J'ai payé » de l'email : la facture passe en « Client dit avoir payé ».
5. Sur **Abonnement**, paie avec la carte de test `4242 4242 4242 4242` : l'offre doit passer en Pro.

## Développement en local

```bash
cp .env.example .env.local   # puis remplis les valeurs
npm install
npm run dev                  # http://localhost:3000
npm test                     # tests unitaires
```

Pour recevoir les webhooks Stripe en local : `stripe listen --forward-to localhost:3000/api/stripe/webhook`.

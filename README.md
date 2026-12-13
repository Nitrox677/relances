# Relances

SaaS de relances automatiques d'impayés pour freelances et TPE.
Fiche produit : voir le document « Fiche MVP : relances d'impayés ».

## Stack

- Next.js 16 (App Router, TypeScript, Tailwind)
- Supabase : base Postgres et connexion par lien magique
- À venir : Resend (emails de relance), Stripe (abonnements)

## Démarrer en local

1. Crée un projet gratuit sur [supabase.com](https://supabase.com) (région Europe).
2. Dans Supabase, ouvre **SQL Editor** et exécute, dans l'ordre, les fichiers de `supabase/migrations/` (`0001_waitlist.sql`, puis `0002_invoices.sql`).
3. Dans **Authentication > URL Configuration**, ajoute `http://localhost:3000/auth/callback` aux Redirect URLs.
4. Copie `.env.example` en `.env.local` et remplis les valeurs (Project Settings > API).
5. Lance :

```bash
npm install
npm run dev
```

Puis ouvre http://localhost:3000.

Tests unitaires (formats de montants et de dates, import CSV) : `npm test`.

## Pages

| Route | Rôle |
| --- | --- |
| `/` | Landing page et inscription à la liste d'attente |
| `/connexion` | Connexion sans mot de passe (lien magique) |
| `/auth/callback` | Retour du lien magique, crée la session |
| `/tableau-de-bord` | Factures, montants à encaisser et en retard (protégé par `src/proxy.ts`) |
| `/tableau-de-bord/factures/nouvelle` | Ajout d'une facture, PDF facultatif |
| `/tableau-de-bord/factures/import` | Import CSV (séparateur `;` ou `,`, en-têtes en français) |

## Avancement du MVP

- [x] Semaine 1 : projet, connexion Supabase, landing page avec liste d'attente
- [x] Semaine 2 : ajout des factures (saisie, PDF, import CSV) et tableau de bord
- [ ] Semaine 3 : moteur de relances et envoi des emails
- [ ] Semaine 4 : abonnements Stripe et pages légales
- [ ] Semaine 5 : bêta-test et mise en ligne

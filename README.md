# Relances

SaaS de relances automatiques d'impayés pour freelances et TPE.
Fiche produit : voir le document « Fiche MVP : relances d'impayés ».

## Stack

- Next.js 16 (App Router, TypeScript, Tailwind)
- Supabase : base Postgres et connexion par lien magique
- À venir : Resend (emails de relance), Stripe (abonnements)

## Démarrer en local

1. Crée un projet gratuit sur [supabase.com](https://supabase.com) (région Europe).
2. Dans Supabase, ouvre **SQL Editor** et exécute le contenu de `supabase/migrations/0001_waitlist.sql`.
3. Dans **Authentication > URL Configuration**, ajoute `http://localhost:3000/auth/callback` aux Redirect URLs.
4. Copie `.env.example` en `.env.local` et remplis les valeurs (Project Settings > API).
5. Lance :

```bash
npm install
npm run dev
```

Puis ouvre http://localhost:3000.

## Pages

| Route | Rôle |
| --- | --- |
| `/` | Landing page et inscription à la liste d'attente |
| `/connexion` | Connexion sans mot de passe (lien magique) |
| `/auth/callback` | Retour du lien magique, crée la session |
| `/tableau-de-bord` | Espace connecté (protégé par `src/proxy.ts`) |

## Avancement du MVP

- [x] Semaine 1 : projet, connexion Supabase, landing page avec liste d'attente
- [ ] Semaine 2 : ajout des factures et tableau de bord
- [ ] Semaine 3 : moteur de relances et envoi des emails
- [ ] Semaine 4 : abonnements Stripe et pages légales
- [ ] Semaine 5 : bêta-test et mise en ligne

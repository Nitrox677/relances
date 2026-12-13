-- Paramètres d'envoi de chaque utilisateur.
create table if not exists public.profiles (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  sender_name text not null default '',
  reply_to text not null default '',
  signature text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profil : lecture" on public.profiles
  for select to authenticated using (user_id = auth.uid());
create policy "profil : ajout" on public.profiles
  for insert to authenticated with check (user_id = auth.uid());
create policy "profil : modification" on public.profiles
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Nouvelles colonnes sur les factures.
alter table public.invoices
  add column if not exists reminders_enabled boolean not null default true,
  add column if not exists public_token uuid not null default gen_random_uuid(),
  add column if not exists client_declared_paid_at timestamptz;

create unique index if not exists invoices_public_token_idx on public.invoices (public_token);

-- Historique des relances envoyées (écrit uniquement par la tâche planifiée).
create table if not exists public.reminders (
  id bigint generated always as identity primary key,
  invoice_id uuid not null references public.invoices (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  step smallint not null,
  sent_at timestamptz not null default now(),
  provider_id text,
  unique (invoice_id, step)
);

alter table public.reminders enable row level security;

create policy "relances : lecture" on public.reminders
  for select to authenticated using (user_id = auth.uid());

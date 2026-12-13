-- Liste d'attente de la landing page.
create table if not exists public.waitlist (
  id bigint generated always as identity primary key,
  email text not null unique check (position('@' in email) > 1),
  created_at timestamptz not null default now()
);

alter table public.waitlist enable row level security;

-- Les visiteurs peuvent s'inscrire, mais personne ne peut lire la liste depuis le site.
create policy "inscription publique"
  on public.waitlist for insert
  to anon, authenticated
  with check (true);

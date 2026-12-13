-- Factures suivies par chaque utilisateur.
create type public.invoice_status as enum ('en_attente', 'payee', 'annulee');

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  number text not null,
  client_name text not null,
  client_email text not null,
  amount_cents integer not null check (amount_cents > 0),
  issued_on date not null default current_date,
  due_on date not null,
  status public.invoice_status not null default 'en_attente',
  paid_at timestamptz,
  pdf_path text,
  created_at timestamptz not null default now(),
  unique (user_id, number)
);

create index if not exists invoices_user_due_idx on public.invoices (user_id, due_on);

alter table public.invoices enable row level security;

-- Chaque utilisateur ne voit et ne modifie que ses propres factures.
create policy "factures : lecture" on public.invoices
  for select to authenticated using (user_id = auth.uid());
create policy "factures : ajout" on public.invoices
  for insert to authenticated with check (user_id = auth.uid());
create policy "factures : modification" on public.invoices
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "factures : suppression" on public.invoices
  for delete to authenticated using (user_id = auth.uid());

-- Stockage privé des PDF : un dossier par utilisateur (<user_id>/<fichier>.pdf).
insert into storage.buckets (id, name, public)
values ('factures', 'factures', false)
on conflict (id) do nothing;

create policy "pdf : lecture" on storage.objects
  for select to authenticated
  using (bucket_id = 'factures' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "pdf : ajout" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'factures' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "pdf : suppression" on storage.objects
  for delete to authenticated
  using (bucket_id = 'factures' and (storage.foldername(name))[1] = auth.uid()::text);

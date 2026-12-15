create table public.plants (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  origin text,
  type text,
  description text,
  image text,
  created_at timestamptz not null default now()
);
alter table public.plants enable row level security;
grant select, insert on public.plants to authenticated;

create policy "read own plants" on public.plants
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "add own plants" on public.plants
  for insert to authenticated with check ((select auth.uid()) = user_id);

insert into storage.buckets (id, name, public)
values ('plant-photos', 'plant-photos', true);

create policy "upload own photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'plant-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text);

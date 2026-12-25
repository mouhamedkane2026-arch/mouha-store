-- MOUHA GAMING STORE : à coller une seule fois dans Supabase > SQL Editor
create table public.admins (user_id uuid primary key references auth.users on delete cascade);
create table public.categories (id bigint generated always as identity primary key, name text not null unique);
create table public.games (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category_id bigint references public.categories on delete set null,
  platform text not null default 'android' check (platform in ('android','ppsspp','ios')),
  version text default '', size text default '', compat text default '',
  description_fr text default '', description_wo text default '', install_notes text default '',
  cover_url text, screenshots text[] default '{}', files jsonb default '[]',
  is_mod boolean default false, popular boolean default false, recommended boolean default false,
  rights boolean default false, published boolean default false,
  created_at timestamptz default now(),
  check (not published or rights)
);

create function public.is_admin() returns boolean
language sql security definer stable set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.games enable row level security;

grant select on public.categories, public.games to anon, authenticated;
grant insert, update, delete on public.categories, public.games to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

create policy lire_cat on public.categories for select using (true);
create policy admin_cat on public.categories for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy lire_jeux on public.games for select using (published or public.is_admin());
create policy admin_jeux on public.games for all to authenticated using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('images','images',true,2097152,array['image/jpeg','image/png','image/webp']);
create policy admin_images on storage.objects for all to authenticated
using (bucket_id = 'images' and public.is_admin()) with check (bucket_id = 'images' and public.is_admin());

insert into public.categories (name) values ('Football'),('Voitures'),('Action'),('Aventure'),('Simulation');

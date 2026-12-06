-- RLS sertlestirme (Aralik 2026)
-- Supabase SQL Editor'de bir kez calistirin. Tekrar calistirmak guvenlidir.
--
-- Degisiklikler:
-- 1) catalog_config okuma: eskiden "giris yapan herkes" okuyabiliyordu.
--    Artik yalnizca authorized_users tablosunda AKTIF olan kullanicilar okur.
--    (Pasif yapilan ya da listede olmayan bir hesap fiyat listesini goremez.)
-- 2) Yetki kontrolu tek bir fonksiyonda toplandi; politikalar sade ve hizli.
-- 3) auth.jwt() cagrilari (select ...) icine alindi: satir basina degil,
--    sorgu basina bir kez hesaplanir (Supabase performans onerisi).

-- Yardimci fonksiyonlar ------------------------------------------------------

create or replace function public.is_active_authorized_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.authorized_users au
    where lower(au.email) = lower((select auth.jwt() ->> 'email'))
      and au.is_active = true
  );
$$;

create or replace function public.can_edit_catalog()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.authorized_users au
    where lower(au.email) = lower((select auth.jwt() ->> 'email'))
      and au.is_active = true
      and au.can_edit_catalog = true
  );
$$;

revoke all on function public.is_active_authorized_user() from public, anon;
revoke all on function public.can_edit_catalog() from public, anon;
grant execute on function public.is_active_authorized_user() to authenticated;
grant execute on function public.can_edit_catalog() to authenticated;

-- authorized_users -----------------------------------------------------------
-- Kullanici yalnizca kendi satirini okur. Yazma politikasi YOK: ekleme,
-- guncelleme ve silme sadece Supabase panelinden (service role) yapilir.

alter table public.authorized_users enable row level security;

drop policy if exists "users can read own access row" on public.authorized_users;
create policy "users can read own access row"
on public.authorized_users
for select
to authenticated
using (lower(email) = lower((select auth.jwt() ->> 'email')));

-- catalog_config -------------------------------------------------------------

alter table public.catalog_config enable row level security;

drop policy if exists "authenticated can read catalog config" on public.catalog_config;
drop policy if exists "active users can read catalog config" on public.catalog_config;
create policy "active users can read catalog config"
on public.catalog_config
for select
to authenticated
using ((select public.is_active_authorized_user()));

drop policy if exists "catalog editors can insert catalog config" on public.catalog_config;
create policy "catalog editors can insert catalog config"
on public.catalog_config
for insert
to authenticated
with check ((select public.can_edit_catalog()));

drop policy if exists "catalog editors can update catalog config" on public.catalog_config;
create policy "catalog editors can update catalog config"
on public.catalog_config
for update
to authenticated
using ((select public.can_edit_catalog()))
with check ((select public.can_edit_catalog()));

-- Silme politikasi bilerek yok: uygulama catalog_config satirini silmez.

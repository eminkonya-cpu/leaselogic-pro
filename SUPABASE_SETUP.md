## Supabase Kurulumu

Bu proje `Supabase Auth` ile e-posta + sifre girisi kullanir. Oturum cerezde tutulur (`@supabase/ssr`).

- `src/proxy.ts` her sayfa isteginde oturumu sunucuda yeniler; oturum yoksa `/login` sayfasina yonlendirir.
- Ana sayfa (`src/app/page.tsx`) sunucuda `authorized_users` tablosunda aktif kayit arar; yoksa hesaplayicilar hic gonderilmez, `/login` acilir.
- Veritabani tarafinda RLS kurallari `supabase-rls-hardening.sql` dosyasindadir.

### 1. SQL Editor'de tabloyu olustur

Supabase panelinde `SQL Editor` ac ve asagidaki sorguyu calistir:

```sql
create table if not exists public.authorized_users (
  email text primary key,
  is_active boolean not null default true,
  note text,
  created_at timestamptz not null default now()
);

alter table public.authorized_users enable row level security;

drop policy if exists "users can read own access row" on public.authorized_users;

create policy "users can read own access row"
on public.authorized_users
for select
to authenticated
using (lower(email) = lower((auth.jwt() ->> 'email')));
```

### 2. Acik kayit olmayi kapat

`Authentication > Providers > Email` altinda genel kayit olma ozelligini kapat. Boylece sadece senin actigin kullanicilar giris yapabilir.

### 3. Kullanici ekle

1. `Authentication > Users` ekranina git.
2. `Add user` ile kullanicinin e-posta ve sifresini olustur.
3. `Table Editor > authorized_users` tablosuna ayni e-posta ile bir satir ekle.
4. `is_active = true` olarak birak.

### 4. Yetkiyi kapat

Kisinin erisimini kapatmak icin `authorized_users` tablosunda:

- `is_active` alanini `false` yap
- veya satiri tamamen sil

### 5. Opsiyon fiyat listesi (ekran uzerinden duzenleme)

1. `supabase-catalog-admin.sql` dosyasini Supabase SQL Editor'de calistir.
2. Kendi e-postana duzenleme yetkisi ver:

```sql
update public.authorized_users
set can_edit_catalog = true
where lower(email) = lower('sizin@eposta.com');
```

3. Uygulamada giris yap → ust barda **Fiyat listesi yonetimi** → fiyatlari kaydet.

Tabloda kayit yoksa varsayilan liste (`catalogPrices.ts`) kullanilir; ilk kayit tum kullanicilara acilir.


### 6. RLS sertlestirme

`supabase-rls-hardening.sql` dosyasini SQL Editor'de bir kez calistir. Fiyat listesini (`catalog_config`) yalnizca `authorized_users` tablosunda aktif olan kullanicilar okuyabilir; duzenleme yalnizca `can_edit_catalog = true` olanlara aciktir.

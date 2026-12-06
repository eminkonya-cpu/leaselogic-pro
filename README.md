# LeaseLogic Pro

Makine finansmanı / leasing hesaplayıcısı. İleri ve geri hesaplama (aylık ve yıllık), ödemesiz dönem / balon planları, maliyet özeti, PDF ve yazdırılabilir raporlar, Supabase üzerinden düzenlenebilir opsiyon fiyat listesi.

- **Canlı:** https://leaselogic-pro.vercel.app/
- **Repo:** https://github.com/eminkonya-cpu/leaselogic-pro
- **Proje notları (iş kuralları, Supabase işlemleri, checkpoint'ler):** [`PROJE_NOTLARI.md`](PROJE_NOTLARI.md)

## Teknoloji

| | |
|---|---|
| Framework | Next.js 16.2 (App Router), React 19, TypeScript |
| Arayüz | Tailwind CSS v4, shadcn / `@base-ui/react`, `lucide-react` |
| Giriş ve veri | Supabase Auth (e-posta + şifre), `authorized_users` ve `catalog_config` tabloları |
| Rapor | `jspdf` + `html2canvas-pro` |
| Test | Vitest |
| Barındırma | Vercel (GitHub `main` → production) |

> Bu Next.js sürümü eski sürümlerden farklı API'lere sahip. Kod değiştirmeden önce `node_modules/next/dist/docs/` altındaki ilgili rehbere bakın (`AGENTS.md`).

## Kurulum

Gereken: Node.js 20+ ve npm.

```bash
git clone https://github.com/eminkonya-cpu/leaselogic-pro.git
cd leaselogic-pro
npm install
```

Proje kökünde `.env.local` oluşturun (git'e **girmez**, `.gitignore` tüm `.env*` dosyalarını dışlar):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<proje-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable key>
```

Değerler: Supabase paneli → Project Settings → API. Bu iki değişken yoksa uygulama giriş ekranında yapılandırma uyarısı gösterir.

### Ortam değişkenleri

| Değişken | Zorunlu | Ne yapar |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Evet | Supabase proje adresi |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Evet | Supabase publishable (anon) anahtarı |
| `NEXT_PUBLIC_FORWARD_CAMPAIGN_TAB` | Hayır | `true` ise ileri hesaplamada **Kampanyalı Fiyat** sekmesi açılır. Varsayılan kapalı. |
| `NEXT_PUBLIC_REPORT_DESIGN` | Hayır | `classic` ise eski rapor görünümü kullanılır. Varsayılan `executive` (yönetim raporu). |

`service_role` / secret anahtarları ve veritabanı şifresi bu projede **kullanılmaz**; hiçbir yere yazmayın.

`NEXT_PUBLIC_*` değişkenleri build sırasında koda gömülür: değiştirdikten sonra dev sunucusunu yeniden başlatın, Vercel'de yeniden deploy edin.

## Komutlar

| Komut | Açıklama |
|---|---|
| `npm run dev` | Geliştirme sunucusu → http://127.0.0.1:3010 |
| `npm run build` | Production build (TypeScript kontrolü dahil) |
| `npm run start` | Build edilmiş uygulamayı çalıştırır |
| `npm run lint` | ESLint |
| `npm test` | Vitest birim testleri (`src/lib/*.test.ts`) |

Önbellek / eski build sorunu olursa: `rm -rf .next && npm run dev`.

Dev sunucusu yalnızca `127.0.0.1` üzerinde dinler; başka cihazdan açılmaz (Vercel önizlemesi veya SSH tüneli kullanın).

## Supabase kurulumu

Yeni bir Supabase projesinde, SQL Editor'de sırayla çalıştırın:

1. [`supabase-authorized-users.sql`](supabase-authorized-users.sql): `authorized_users` tablosu + RLS (kullanıcı yalnız kendi satırını okur)
2. [`supabase-catalog-admin.sql`](supabase-catalog-admin.sql): `can_edit_catalog` kolonu + `catalog_config` tablosu ve yazma politikaları
3. [`supabase-catalog-service-fees.sql`](supabase-catalog-service-fees.sql): `catalog_config.service_fees` (kasko %, dosya, ithalat)

Sonra panelde:

- **Authentication → Providers → Email:** genel kayıt olmayı (sign up) kapatın.
- **Authentication → URL Configuration:**
  - Site URL: `https://leaselogic-pro.vercel.app`
  - Redirect URLs: `https://leaselogic-pro.vercel.app`, `http://127.0.0.1:3010`, `http://localhost:3010`

Kullanıcı ekleme / kapatma ve katalog yöneticisi verme adımları [`PROJE_NOTLARI.md`](PROJE_NOTLARI.md#kullanıcı-yönetimi) içinde.

## Vercel

- Proje: `leaselogic-pro`, preset Next.js, root directory `./`
- GitHub `main` dalına push → otomatik production deploy; diğer dallar preview deploy alır.
- Project Settings → Environment Variables altında en az `NEXT_PUBLIC_SUPABASE_URL` ve `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (Production, Preview, Development) tanımlı olmalı. İsteğe bağlı bayraklar yukarıdaki tabloda.

## Klasör yapısı

```
src/
  app/                  layout, page, HomeClient (giriş kapısı + hesaplayıcı kabuğu), manifest (PWA)
  components/finance/   hesaplayıcılar, Stitch layout'ları, raporlar, PDF, ödemesiz/balon planı
  components/finance/ui Stitch arayüz parçaları
  components/ui/        shadcn primitive'leri
  lib/                  hesap motoru (financeCalculations, forwardCalculatorCore, reverseFinanceCalc …),
                        Supabase istemcisi, katalog, testler
public/                 ikonlar, service worker (sw.js)
supabase-*.sql          veritabanı kurulum betikleri
```

## Değişiklik yapmadan önce

1. `npm test` ve `npm run lint`
2. Hesap, giriş veya yönlendirme dosyalarına dokunduysanız `npm run build`
3. Giriş akışı değiştiyse yerelde giriş yapıp deneyin
4. Ancak sonra `main`'e push edin (push = canlıya çıkış)

Hassas dosyalar ve iş kuralları için: [`PROJE_NOTLARI.md`](PROJE_NOTLARI.md).

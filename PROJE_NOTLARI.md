# Proje Notları — LeaseLogic Pro

Tek kaynak: eski `PROJECT_MEMORY.md`, `PROJECT_HANDOVER.md`, `SUPABASE_SETUP.md` ve `CHECKPOINT_*.md` dosyaları bu dosyada birleştirildi (Aralık 2026). Kurulum ve komutlar için [`README.md`](README.md).

## Ortamlar

| Ortam | Adres |
|---|---|
| Production (Vercel) | https://leaselogic-pro.vercel.app/ |
| Yerel dev | http://127.0.0.1:3010 (`npm run dev`) |
| GitHub | https://github.com/eminkonya-cpu/leaselogic-pro |

- Vercel projesindeki tek production alan adı `leaselogic-pro.vercel.app`. Eski notlarda geçen `leaselogic-mscsvzy3f-eminkonya-cpus-projects.vercel.app` tek bir eski deployment'ın adresidir; kullanılmamalı.
- `main` dalına push = canlıya çıkış.
- Vercel'de tanımlı değişkenler: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. İsteğe bağlı bayraklar (`NEXT_PUBLIC_FORWARD_CAMPAIGN_TAB`, `NEXT_PUBLIC_REPORT_DESIGN`) canlıda tanımlı değil, yani varsayılanlar geçerli.
- Mac'teki yerel klasör: `~/Desktop/CURSOR LEASİNG DENEME/leaselogic-pro`

## Giriş ve yetki

Uygulama Supabase Auth (e-posta + şifre) kullanır; kontrol tarayıcı tarafındadır (`src/app/HomeClient.tsx`, `src/lib/supabase.ts`). `middleware.ts` veya API koruması yok.

Bir kullanıcının girebilmesi için:

1. **Authentication → Users** içinde hesabı olmalı
2. **Table Editor → `authorized_users`** içinde aynı e-posta ve `is_active = true` olmalı

Tablo okunamazsa veya kullanıcı pasifse uygulama oturumu kapatır.

### Kullanıcı yönetimi

**Yeni kullanıcı:**

1. Supabase → Authentication → Users → *Add user* (e-posta + şifre)
2. Table Editor → `authorized_users` → aynı e-posta ile satır ekle, `is_active = true`

**Erişimi kapatma:** `authorized_users` içinde `is_active = false` yap veya satırı sil.

**Fiyat listesi yöneticisi verme:**

```sql
update public.authorized_users
set can_edit_catalog = true
where lower(email) = lower('kisi@eposta.com');
```

Yetkili kullanıcı üst barda **Fiyat listesi yönetimi** ile fiyatları kaydeder. `catalog_config` boşsa `src/lib/catalogPrices.ts` içindeki varsayılan liste kullanılır; ilk kayıt tüm kullanıcılara açılır.

### Supabase şifresi unutulursa

- **Hesap şifresi:** Supabase giriş ekranı → *Forgot password*.
- **Veritabanı şifresi:** Project Settings → Database → şifre sıfırlama. (Uygulama bu şifreyi kullanmaz.)

### Supabase URL ayarı

Authentication → URL Configuration:

- Site URL: `https://leaselogic-pro.vercel.app`
- Redirect URLs: `https://leaselogic-pro.vercel.app`, `http://127.0.0.1:3010`, `http://localhost:3010`

> Eski notlarda Site URL olarak eski deployment adresi yazıyordu. Panelde hâlâ o adres duruyorsa yukarıdakiyle değiştirin.

## İleri hesaplama sekmeleri

UI sırası (soldan sağa): **Sade Makine → Her Şey Dahil → Kampanyalı Fiyat → Kur Avantajı**. Bu sıra korunmalı.

| Sekme | Davranış |
|---|---|
| Sade Makine | Yalnız makine fiyatı finanse edilir; opsiyon kataloğu sol sütunda |
| Her Şey Dahil | Makine + ek maliyetler. Kasko/masraf plana, ithalat ve opsiyonlar peşin (kalem bazında peşin/plana seçilebilir); katalog sayfa altında |
| Kampanyalı Fiyat | Bkz. aşağısı. **Varsayılan kapalı**; açmak için `NEXT_PUBLIC_FORWARD_CAMPAIGN_TAB=true` |
| Kur Avantajı | Kur projeksiyonu / karşılaştırma |

**Kampanyalı Fiyat kuralları** (sekme açıksa):

- Kampanya fiyatı finansmanı zaten içerir; üstüne faiz **eklenmez** (euro faizi iki kez uygulanmamalı)
- Müşteri toplamı = kampanyalı makine fiyatı + seçilen ek masraflar
- Peşinat sonrası kalan = müşteri toplamı − peşinat (ayrıca gösterilir)
- Taksitler kalan tutarın vadeye faizsiz eşit bölünmesiyle hesaplanır
- Aylık ve yıllık ödemede vardır; katalog sayfa altındadır

**TL modu:** TL seçilince ayrı bir TL bacağı `tlInterest` ile kendi ödeme planını üretir; "euro PMT × kur" değildir. Kalemler kur ile TL'ye çevrilir.

**Diğer:** Tüm sekmelerde opsiyonlar görünmüyorken `CatalogScrollRail` çıkar (lg+ sol ray, mobilde alt şerit; çapa `#opsiyonlar`). Terminoloji: "Makine fiyatı" ("anahtar teslim" kaldırıldı).

## Geri hesaplama

- `ReverseCalculatorLayout.tsx`, euro ve TL bacakları (`calc.euro` / `calc.tl`); TL modda TL faiz ile çözülür, opsiyon/masraf kur ile
- Özet rapor: leasing bloğu, "Peşinat dahil, vade farkı düşülmüş tutar", net makine
- Tutarlar **2 ondalık** (`amountDecimals` / `formatAmount`)
- Boş faiz ve vadede katkı payı nete eklenir

## Raporlar

- Varsayılan rapor tasarımı `executive` (yönetim raporu, `src/components/finance/reports/ExecutiveReport.tsx`); `NEXT_PUBLIC_REPORT_DESIGN=classic` eski görünüme döner
- Maliyet özetinde fabrika ve MAATS desteği ayrı satırlarda, kalemler toplamının altında

## Arayüz kuralları

- Ödeme planı tablosu yalnız masaüstünde (`xl` ve üstü) görünür; tablet ve telefonda gizli
- Telefonda input'a dokununca zoom olmaması için input yazı boyutu korunmalı
- Uygulama PWA olarak ana ekrana eklenebilir (`src/app/manifest.ts`, `public/sw.js`)

## Hassas dosyalar

Değişiklik sonrası önce bunların diff'ine bakın:

- Giriş: `src/app/HomeClient.tsx`, `src/lib/supabase.ts`, `src/lib/supabaseAuth.ts`
- Hesap: `src/lib/financeCalculations.ts`, `forwardCalculatorCore.ts`, `forwardDisplayMetrics.ts`, `reverseFinanceCalc.ts`, `reverseSummaryReport.ts`
- Layout: `ForwardCalculatorLayout.tsx`, `ReverseCalculatorLayout.tsx`
- UI: `CostSummaryPanel.tsx`, `CatalogScrollRail.tsx`, `PaymentSchedulePanel.tsx`
- Rapor: `PrintableCalculationSummary.tsx`, `PrintableReverseSummary.tsx`
- Dışarıda: `.env.local`, Vercel env değişkenleri, Supabase `authorized_users` ve URL ayarları

## Checkpoint'ler

### 9 Ağustos 2026 — Stitch stabil (onaylı geri dönüş noktası)

- Tag: `checkpoint/stitch-stable-2026-08-09`
- İçerik: Stitch ileri/geri layout, TL bacağı, CatalogScrollRail, özet rapor + PDF, katalog admin, ince halkalı maliyet donut'ı

```bash
git fetch origin --tags
git checkout checkpoint/stitch-stable-2026-08-09
rm -rf .next && npm run dev
```

`main`'i bu tag'e geri sarmak (`git reset --hard` + `git push --force`) sonraki tüm commit'leri siler; yalnız bilinçli onayla yapılır.

### 31 Ağustos 2026 — Kompakt Stitch yoğunluğu

Yalnız görsel yoğunluk: yazı boyutları, kart padding'leri ve dikey boşluklar küçültüldü (`globals.css` `.finance-main`, `SectionCard`, `FinanceFieldGrid`, `CostSummaryPanel`, `CatalogSelector`, `PaymentFrequencySelector`, `PaymentSchedulePanel`, `SegmentedControl`, iki layout, `HomeClient`). Layout ve formüller değişmedi. Önceki hâl: `p-6` kartlar, `text-[15px]` gövde, `gap-6` / `space-y-8`, opsiyon listeleri `min-h-[320px]`. Ayrı tag yok; git geçmişinden bulunur.

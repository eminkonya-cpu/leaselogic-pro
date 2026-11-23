#!/usr/bin/env node
/**
 * Canlı tıklama + yazma + anlatım — kurumsal tanıtım (~3–3,5 dk).
 * npm run promo:record:tour
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";
import {
  hold,
  promoClick,
  promoType,
  say,
  setupPromoChrome,
} from "./promoTourHelpers.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const outDir = path.join(root, "output", "promo");
const port = 3015;
const baseUrl = `http://127.0.0.1:${port}/promo/live`;

/** Anlatım süreleri (ms) — yönetim sunumu temposu */
const N = {
  intro: 6500,
  section: 5200,
  action: 4200,
  modal: 5500,
  fieldGap: 900,
  outro: 5000,
};

async function waitForHttp(url, attempts = 90) {
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url, { redirect: "manual" });
      if (res.status === 200) return;
    } catch {
      /* */
    }
    await sleep(1000);
  }
  throw new Error(`Sunucu hazır değil: ${url}`);
}

function startProdServer() {
  return spawn(
    "npx",
    ["next", "start", "--hostname", "127.0.0.1", "-p", String(port)],
    {
      cwd: root,
      env: {
        ...process.env,
        NEXT_PUBLIC_ENABLE_PROMO_PAGE: "true",
        NEXT_PUBLIC_BANK_MODERN_UI: "true",
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
}

async function runTour(page) {
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.evaluate(() => window.__promoSay?.("", ""));

  await say(
    page,
    "LeaseLogic Pro",
    "Kurumsal makine finansmanı — canlı arayüz turu başlıyor.",
    N.intro,
  );
  await hold(800);

  await promoClick(page, '[data-promo-action="intro-start"]');
  await hold(1200);

  await say(
    page,
    "Güvenli oturum",
    "Yetkili kullanıcı girişi; referans kurlar ve kurumsal erişim.",
    N.section,
  );
  await promoType(page, '[data-promo-field="login-email"]', "finans@demo-kurumsal.com");
  await hold(N.fieldGap);
  await promoType(page, '[data-promo-field="login-password"]', "Demo2026!", 72);
  await hold(N.fieldGap);
  await promoClick(page, '[data-promo-action="login-submit"]');

  await page.waitForFunction(
    () => document.body.dataset.promoPhase === "app",
    undefined,
    { timeout: 20_000 },
  );
  await hold(1400);

  await say(
    page,
    "Banka görünümü",
    "Sunum ve yönetim toplantıları için kurumsal tema aktif.",
    N.section,
  );

  await say(
    page,
    "İleri hesaplama",
    "Firma, makine ve finansman tutarlarını adım adım giriyoruz.",
    N.section,
  );
  await promoType(page, '[data-promo-field="firma"]', "Demo Lojistik A.Ş.");
  await hold(N.fieldGap);
  await promoType(page, '[data-promo-field="makine"]', "MT 1840");
  await hold(N.fieldGap);
  await promoType(page, '[data-promo-field="machinePriceEuro"]', "100000");
  await hold(N.fieldGap);
  await promoType(page, '[data-promo-field="downPaymentEuro"]', "20000");
  await hold(N.fieldGap);
  await promoType(page, '[data-promo-field="financingSupportEuro"]', "3000");
  await hold(N.fieldGap);
  await promoType(page, '[data-promo-field="term"]', "36");
  await hold(1100);

  await say(
    page,
    "Her Şey Dahil",
    "Katalog opsiyonları ve ek maliyetler senaryoya eklenir.",
    N.section,
  );
  await promoClick(page, '[data-promo-forward-tab="allin"]');
  await hold(800);
  await promoClick(page, '[data-promo-catalog="attachment:acilir-kova"]');
  await hold(700);
  await promoClick(page, '[data-promo-catalog="maintenance:h500"]');
  await hold(1000);

  await page.locator(".finance-kpi-strip").first().scrollIntoViewIfNeeded();
  await hold(600);
  await say(
    page,
    "Anlık sonuç",
    "KPI şeridi: taksit, toplam ödeme ve destekli senaryo güncellenir.",
    N.action,
  );

  await promoClick(page, '[data-promo-action="open-summary"]');
  await hold(1500);
  await say(
    page,
    "Yönetim özeti raporu",
    "PDF veya yazdır — karar vericiler için standart format açıldı.",
    N.modal,
  );
  await hold(800);
  await promoClick(page, '[data-promo-action="modal-close"]');
  await hold(1000);

  await say(
    page,
    "Geri hesaplama",
    "Hedef müşteri ödemesinden net makine bedeline — ters senaryo.",
    N.section,
  );
  await promoClick(page, '[data-promo-mode="reverse"]');
  await hold(1200);
  await promoType(page, '[data-promo-field="firma"]', "Demo Lojistik A.Ş.");
  await hold(N.fieldGap);
  await promoType(page, '[data-promo-field="allInTotalEuro"]', "118000");
  await hold(N.fieldGap);
  await promoType(page, '[data-promo-field="downPaymentEuro"]', "20000");
  await hold(N.fieldGap);
  await promoType(page, '[data-promo-field="term"]', "36");
  await hold(1100);

  await page.locator(".finance-kpi-strip").first().scrollIntoViewIfNeeded();
  await hold(600);
  await say(
    page,
    "Net makine bedeli",
    "Geri planda faiz, katalog ve ek kalemler birlikte çözülür.",
    N.action,
  );

  await say(
    page,
    "Ödemesiz dönem & balon",
    "Leasing planı: ödemesiz aylar ve balon taksitleri.",
    N.section,
  );
  await promoClick(page, '[data-promo-mode="paymentPlan"]');
  await hold(1200);
  await promoType(page, '[data-promo-field="grace-firma"]', "Demo Lojistik A.Ş.");
  await hold(N.fieldGap);
  await promoType(page, '[data-promo-field="grace-machinePrice"]', "100000");
  await hold(N.fieldGap);
  await promoType(page, '[data-promo-field="grace-downPayment"]', "20000");
  await hold(1100);

  await page.locator(".finance-kpi-strip").first().scrollIntoViewIfNeeded();
  await hold(800);
  await promoClick(page, '[data-promo-action="open-summary"]');
  await hold(1500);
  await say(
    page,
    "Balon planı özeti",
    "Plan süresi, taksit ve finansman desteği tek raporda.",
    N.modal,
  );
  await hold(800);
  await promoClick(page, '[data-promo-action="modal-close"]');
  await hold(1000);

  await say(
    page,
    "Özet",
    "İleri, geri ve balon modları — tek platform, banka standardında arayüz.",
    N.outro,
  );

  await page.evaluate(() => {
    document.body.dataset.promoTourDone = "true";
  });
  await hold(2000);
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });

  console.log("Build…");
  await new Promise((resolve, reject) => {
    const build = spawn("npm", ["run", "build"], {
      cwd: root,
      env: {
        ...process.env,
        NEXT_PUBLIC_ENABLE_PROMO_PAGE: "true",
        NEXT_PUBLIC_BANK_MODERN_UI: "true",
      },
      stdio: "inherit",
    });
    build.on("exit", (code) =>
      code === 0 ? resolve() : reject(new Error(`build ${code}`)),
    );
  });

  const server = startProdServer();
  server.stderr?.on("data", (d) => process.stderr.write(d));

  try {
    await waitForHttp(baseUrl);
    const { chromium } = await import("playwright");
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      recordVideo: { dir: outDir, size: { width: 1920, height: 1080 } },
    });
    const page = await context.newPage();
    await setupPromoChrome(page);
    await runTour(page);
    await sleep(1200);
    await page.close();
    await context.close();
    await browser.close();

    const webms = fs
      .readdirSync(outDir)
      .filter((f) => f.endsWith(".webm") && !f.includes("tanitim"))
      .map((f) => ({ f, t: fs.statSync(path.join(outDir, f)).mtimeMs }))
      .sort((a, b) => b.t - a.t);
    const latest = webms[0]?.f;
    if (!latest) throw new Error("Kayıt dosyası yok");

    const finalWebm = path.join(
      outDir,
      "leaselogic-pro-tanitim-canli-tur-banka.webm",
    );
    fs.renameSync(path.join(outDir, latest), finalWebm);
    console.log("\n✓ Canlı tur videosu:");
    console.log(`  ${finalWebm}`);
  } finally {
    server.kill("SIGTERM");
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

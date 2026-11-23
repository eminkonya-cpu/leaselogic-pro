#!/usr/bin/env node
/**
 * 30–45 sn kısa tanıtım — balon ödemeden başlar, özet raporu gösterir.
 * Masaüstü 16:9 + telefon 9:16.
 * npm run promo:record:short
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";
import {
  hold,
  promoClick,
  say,
  setupPromoChrome,
} from "./promoTourHelpers.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const outDir = path.join(root, "output", "promo");
const port = 3016;
const baseUrl = `http://127.0.0.1:${port}/promo/live?start=balloon`;

async function waitForHttp(url, attempts = 90) {
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url, { redirect: "manual" });
      if (res.status === 200 || res.status === 307 || res.status === 308) return;
    } catch {
      /* starting */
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

async function toMp4(webmPath, mp4Path) {
  const hasFfmpeg = await new Promise((resolve) => {
    const probe = spawn("ffmpeg", ["-version"], { stdio: "ignore" });
    probe.on("error", () => resolve(false));
    probe.on("exit", (code) => resolve(code === 0));
  });
  if (!hasFfmpeg) return false;
  await new Promise((resolve, reject) => {
    const ffmpeg = spawn(
      "ffmpeg",
      [
        "-y",
        "-i",
        webmPath,
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        mp4Path,
      ],
      { stdio: "inherit" },
    );
    ffmpeg.on("error", reject);
    ffmpeg.on("exit", (code) =>
      code === 0 ? resolve() : reject(new Error(`ffmpeg ${code}`)),
    );
  });
  return true;
}

function pickLatestWebm() {
  const webms = fs
    .readdirSync(outDir)
    .filter((f) => f.endsWith(".webm") && !f.includes("tanitim"))
    .map((f) => ({ f, t: fs.statSync(path.join(outDir, f)).mtimeMs }))
    .sort((a, b) => b.t - a.t);
  if (!webms[0]) throw new Error("Kayıt dosyası yok");
  return path.join(outDir, webms[0].f);
}

async function runShortTour(page) {
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.waitForSelector('[data-promo-mode="paymentPlan"], h2:has-text("3 Ay Ödemesiz")', {
    timeout: 25_000,
  });
  await page.waitForSelector('button:has-text("Özet rapor")', {
    timeout: 20_000,
  });
  await hold(600);

  await say(
    page,
    "3 ay ödemesiz & balon",
    "Makine finansmanı: ödemesiz dönem, balon taksit ve anlık maliyet — tek ekranda.",
    5200,
  );

  const costSummary = page.locator("h3", { hasText: "Maliyet özeti" }).first();
  if (await costSummary.count()) {
    await costSummary.scrollIntoViewIfNeeded();
    await hold(2800);
  }

  const schedule = page.locator("h3", { hasText: "Ödeme planı" }).first();
  if (await schedule.count()) {
    await schedule.scrollIntoViewIfNeeded();
    await hold(3200);
  }

  await say(
    page,
    "Yönetim özeti",
    "Taksit, balon ve müşteri toplamı — karar için tek rapor.",
    900,
  );
  await promoClick(page, '[data-promo-action="open-summary"]');
  await page.waitForSelector(".finance-print-portal", { timeout: 15_000 });
  await hold(2200);

  await page.evaluate(() => {
    const portal = document.querySelector(".finance-print-portal");
    if (portal) portal.scrollTo({ top: 420, behavior: "smooth" });
  });
  await hold(4200);
  await page.evaluate(() => {
    const portal = document.querySelector(".finance-print-portal");
    if (portal) portal.scrollTo({ top: 0, behavior: "smooth" });
  });
  await hold(2800);

  await say(
    page,
    "LeaseLogic Pro",
    "Denemek için profildeki linke tıklayın — leaselogic-pro.vercel.app",
    7000,
  );

  await page.evaluate(() => {
    document.body.dataset.promoTourDone = "true";
  });
  await hold(800);
}

async function recordVariant(chromium, variant) {
  const context = await chromium.launch({ headless: true }).then((browser) =>
    Promise.all([browser, browser.newContext(variant.context)]),
  );
  const [browser, ctx] = context;
  const page = await ctx.newPage();
  await setupPromoChrome(page, { compactCaptions: variant.compactCaptions });
  await runShortTour(page);
  await sleep(500);
  await page.close();
  await ctx.close();
  await browser.close();

  const latest = pickLatestWebm();
  const webmPath = path.join(outDir, variant.webmName);
  fs.renameSync(latest, webmPath);
  const mp4Path = path.join(outDir, variant.mp4Name);
  const mp4 = await toMp4(webmPath, mp4Path).catch(() => false);
  return { webmPath, mp4Path: mp4 ? mp4Path : null };
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });

  if (process.env.SKIP_BUILD === "1") {
    console.log("Build atlandı (SKIP_BUILD=1).");
  } else {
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
      build.on("error", reject);
      build.on("exit", (code) =>
        code === 0 ? resolve() : reject(new Error(`build ${code}`)),
      );
    });
  }

  const server = startProdServer();
  let serverFailed = null;
  server.stderr?.on("data", (d) => {
    const text = d.toString();
    process.stderr.write(d);
    if (text.includes("EADDRINUSE") || text.includes("Failed to start server")) {
      serverFailed = new Error(text.trim());
    }
  });

  try {
    await waitForHttp(`http://127.0.0.1:${port}/promo/live?start=balloon`);
    if (serverFailed) throw serverFailed;
    const { chromium } = await import("playwright");

    const desktop = await recordVariant(chromium, {
      compactCaptions: false,
      webmName: "leaselogic-pro-kisa-balon-ozet-masaustu.webm",
      mp4Name: "leaselogic-pro-kisa-balon-ozet-masaustu.mp4",
      context: {
        viewport: { width: 1440, height: 900 },
        recordVideo: { dir: outDir, size: { width: 1440, height: 900 } },
      },
    });
    console.log("Masaüstü:", desktop.mp4Path ?? desktop.webmPath);

    const phone = await recordVariant(chromium, {
      compactCaptions: true,
      webmName: "leaselogic-pro-kisa-balon-ozet-telefon.webm",
      mp4Name: "leaselogic-pro-kisa-balon-ozet-telefon.mp4",
      context: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        recordVideo: { dir: outDir, size: { width: 390, height: 844 } },
      },
    });
    console.log("Telefon:", phone.mp4Path ?? phone.webmPath);
  } finally {
    server.kill("SIGTERM");
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

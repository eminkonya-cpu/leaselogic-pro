#!/usr/bin/env node
/**
 * 3 dk tanıtım videosu — Playwright ekran kaydı.
 * Kullanım: npm run promo:record
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const outDir = path.join(root, "output", "promo");
const port = 3015;
const baseUrl = `http://127.0.0.1:${port}/promo`;
const recordMs = 182_000;

async function waitForHttp(url, attempts = 90) {
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url, { redirect: "manual" });
      if (res.status === 200) return;
    } catch {
      /* server starting */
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

async function main() {
  fs.mkdirSync(outDir, { recursive: true });

  const { chromium } = await import("playwright");

  console.log("Production build (promo sayfası açık)…");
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
      code === 0 ? resolve() : reject(new Error(`build failed: ${code}`)),
    );
  });

  const server = startProdServer();
  server.stdout?.on("data", (d) => process.stdout.write(d));
  server.stderr?.on("data", (d) => process.stderr.write(d));

  try {
    await waitForHttp(baseUrl);

    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      recordVideo: {
        dir: outDir,
        size: { width: 1920, height: 1080 },
      },
    });
    const page = await context.newPage();
    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await sleep(recordMs);
    await page.close();
    await context.close();
    await browser.close();

    const webms = fs
      .readdirSync(outDir)
      .filter((f) => f.endsWith(".webm") && !f.includes("tanitim"))
      .map((f) => ({ f, t: fs.statSync(path.join(outDir, f)).mtimeMs }))
      .sort((a, b) => b.t - a.t);

    const latest = webms[0]?.f;
    if (!latest) {
      throw new Error("WebM kaydı oluşturulamadı.");
    }

    const webmPath = path.join(outDir, latest);
    const finalWebm = path.join(outDir, "leaselogic-pro-tanitim-3dk-banka.webm");
    fs.renameSync(webmPath, finalWebm);

    const mp4Path = path.join(outDir, "leaselogic-pro-tanitim-3dk-banka.mp4");
    const hasFfmpeg = await new Promise((resolve) => {
      const probe = spawn("ffmpeg", ["-version"], { stdio: "ignore" });
      probe.on("error", () => resolve(false));
      probe.on("exit", (code) => resolve(code === 0));
    });

    if (hasFfmpeg) {
      const ffmpeg = spawn(
        "ffmpeg",
        [
          "-y",
          "-i",
          finalWebm,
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
      await new Promise((resolve, reject) => {
        ffmpeg.on("error", reject);
        ffmpeg.on("exit", (code) => {
          if (code === 0) resolve();
          else reject(new Error(`ffmpeg çıkış kodu ${code}`));
        });
      });
      console.log("\n✓ Video hazır:");
      console.log(`  ${mp4Path}`);
    } else {
      console.log("\n✓ WebM kaydı hazır (ffmpeg yok — MP4 için ffmpeg kurun veya WebM kullanın):");
    }
    console.log(`  ${finalWebm}`);
  } finally {
    server.kill("SIGTERM");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

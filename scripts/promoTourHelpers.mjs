import { setTimeout as sleep } from "node:timers/promises";

const CURSOR_SCRIPT = () => {
  if (window.__promoTourInstalled) return;
  window.__promoTourInstalled = true;

  const style = document.createElement("style");
  style.textContent = `
    #promo-tour-cursor {
      position: fixed; z-index: 2147483646; width: 22px; height: 22px; margin: -4px 0 0 -4px;
      border: 2px solid #99f6e4; border-radius: 50%; background: rgba(0,74,198,0.35);
      box-shadow: 0 0 0 4px rgba(15,118,110,0.25); pointer-events: none;
      transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1); transform: translate(-100px,-100px);
    }
    #promo-tour-cursor.click-pulse { animation: promo-pulse 0.45s ease-out; }
    @keyframes promo-pulse {
      0% { box-shadow: 0 0 0 0 rgba(153,246,228,0.8); }
      100% { box-shadow: 0 0 0 18px rgba(153,246,228,0); }
    }
    .promo-click-ripple {
      position: fixed; z-index: 2147483645; width: 12px; height: 12px; margin: -6px 0 0 -6px;
      border-radius: 50%; background: rgba(0,74,198,0.55); pointer-events: none;
      animation: promo-ripple 0.55s ease-out forwards;
    }
    @keyframes promo-ripple {
      to { transform: scale(8); opacity: 0; }
    }
    #promo-tour-caption {
      position: fixed; z-index: 2147483647; left: 0; right: 0; bottom: 0;
      padding: 1.25rem 1.5rem 1.5rem;
      background: linear-gradient(to top, rgba(7,15,28,0.96), rgba(7,15,28,0.75), transparent);
      color: #fff; pointer-events: none;
      font-family: system-ui, -apple-system, sans-serif;
    }
    #promo-tour-caption .promo-cap-title {
      font-size: 11px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: #99f6e4;
    }
    #promo-tour-caption .promo-cap-body {
      margin-top: 6px; font-size: 15px; font-weight: 600; line-height: 1.35; max-width: 52rem;
    }
  `;
  document.head.appendChild(style);

  const cursor = document.createElement("div");
  cursor.id = "promo-tour-cursor";
  const caption = document.createElement("div");
  caption.id = "promo-tour-caption";
  caption.innerHTML =
    '<div class="promo-cap-title"></div><div class="promo-cap-body"></div>';
  document.documentElement.appendChild(cursor);
  document.documentElement.appendChild(caption);

  window.__promoMoveCursor = (x, y) => {
    cursor.style.transform = `translate(${x}px, ${y}px)`;
  };

  window.__promoRipple = (x, y) => {
    cursor.classList.remove("click-pulse");
    void cursor.offsetWidth;
    cursor.classList.add("click-pulse");
    const r = document.createElement("div");
    r.className = "promo-click-ripple";
    r.style.left = `${x}px`;
    r.style.top = `${y}px`;
    document.documentElement.appendChild(r);
    setTimeout(() => r.remove(), 600);
  };

  window.__promoSay = (title, body) => {
    caption.querySelector(".promo-cap-title").textContent = title ?? "";
    caption.querySelector(".promo-cap-body").textContent = body ?? "";
  };
};

export async function setupPromoChrome(page, options = {}) {
  await page.addInitScript(CURSOR_SCRIPT);
  if (options.compactCaptions) {
    await page.addInitScript(() => {
      const apply = () => {
        const el = document.getElementById("promo-tour-caption");
        if (!el) return;
        el.style.padding = "0.85rem 1rem 1.1rem";
        const title = el.querySelector(".promo-cap-title");
        const body = el.querySelector(".promo-cap-body");
        if (title) title.style.fontSize = "10px";
        if (body) {
          body.style.fontSize = "13px";
          body.style.maxWidth = "100%";
        }
      };
      document.addEventListener("DOMContentLoaded", apply);
      setTimeout(apply, 50);
      setTimeout(apply, 400);
    });
  }
}

export async function say(page, title, body, holdMs = 2000) {
  await page.evaluate(
    ({ title, body }) => window.__promoSay?.(title, body),
    { title, body },
  );
  await sleep(holdMs);
}

export async function hold(ms) {
  await sleep(ms);
}

export async function promoClick(page, selector) {
  const el = page.locator(selector).first();
  await el.waitFor({ state: "visible", timeout: 20_000 });
  await el.scrollIntoViewIfNeeded();
  const box = await el.boundingBox();
  if (box) {
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.evaluate(
      ({ x, y }) => {
        window.__promoMoveCursor?.(x, y);
        window.__promoRipple?.(x, y);
      },
      { x, y },
    );
    await sleep(280);
  }
  await el.click();
  await sleep(720);
}

export async function promoType(page, selector, text, delay = 62) {
  const el = page.locator(selector).first();
  await el.waitFor({ state: "visible", timeout: 20_000 });
  await el.scrollIntoViewIfNeeded();
  const box = await el.boundingBox();
  if (box) {
    await page.evaluate(
      ({ x, y }) => window.__promoMoveCursor?.(x + 8, y + 8),
      { x: box.x, y: box.y },
    );
  }
  await el.click();
  await page.keyboard.press(process.platform === "darwin" ? "Meta+a" : "Control+a");
  await sleep(160);
  await page.keyboard.press("Backspace");
  for (const ch of text) {
    await page.keyboard.type(ch, { delay });
  }
  await page.keyboard.press("Tab");
  await sleep(750);
}

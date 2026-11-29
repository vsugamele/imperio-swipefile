import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { createRequire } from "node:module";

const require = createRequire("C:/Users/vsuga/Desktop/V/Meus Negocios - Dados/Imperio System/package.json");
const { chromium } = require("playwright");

const ROOT_DIR = "C:/Users/vsuga/Documents/imperio-ofertas-meta/imperio-swipefile";
const SLUG = "black-vitalicia-combo-ultra-brandsdecode";
const SITE_DIR = path.join(ROOT_DIR, "sites", SLUG);
const INDEX_PATH = path.join(SITE_DIR, "index.html");
const BACKUP_PATH = path.join(
  "C:/Users/vsuga/.gemini/antigravity/brain/2f262271-43b4-48fc-81b6-2d7e2cb95f3a/scratch",
  `${SLUG}.index.bak.html`,
);
const REF_STEP_PATH =
  "C:/Users/vsuga/.gemini/antigravity/brain/2f262271-43b4-48fc-81b6-2d7e2cb95f3a/.system_generated/steps/33/output.txt";

const SITE_TITLE = "Black Vitalícia · Combo ULTRA · BrandsDecoded";
const ORIGINAL_URL = "https://combo.brandsdecoded.com.br/combo-ultra-black";
const GITHUB_URL = `https://github.com/vsugamele/imperio-swipefile/tree/main/sites/${SLUG}`;

function loadDissection() {
  const raw = fs.readFileSync(REF_STEP_PATH, "utf8");
  const outer = JSON.parse(raw);
  const match = String(outer.result || "").match(/<untrusted-data-[^>]+>\s*(\[[\s\S]*\])\s*<\/untrusted-data-/);
  if (!match) throw new Error("Could not parse imphq_referencias JSON");
  const row = JSON.parse(match[1])[0];
  const analise = row.analise || {};
  return {
    ref_id: row.id,
    pagina: analise.pagina || {},
    copy: analise.copy || {},
    editorial: analise.editorial || {},
    aliases: [
      "https://ops.brandsdecoded.com.br/r/blackultra",
      "https://combo.brandsdecoded.com.br/combo-ultra-black",
      "https://combo.brandsdecoded.com.br/combo-claude-ads",
    ],
    branding: {
      paleta: {
        cream: "#FFF8EF",
        cream_2: "#FFFDF9",
        ink: "#0F0D0C",
        coral: "#E8421A",
        coral_2: "#FF6A3D",
        peach: "#FFE6DA",
      },
      fontes: ["Inter Tight", "Inter"],
    },
    engenharia: {
      stack: "Vanilla HTML + Inline CSS + Vanilla JS (zero framework, WOFF2 self-hosted)",
      destaques: [
        "Filtro anti-prerender / aba oculta (document.prerendering + visibilityState) contra visitas fantasmas de IG/Chrome",
        "Separação xcod (visitante 400d) vs sck (ID único 25 chars [a-z0-9] por tentativa Hotmart) + sendBeacon no clique",
        "GTM diferido para primeira interação real (pointerdown/keydown/scroll) ou requestIdleCallback",
        "Vídeos preview com preload=none controlados por IntersectionObserver (play >= 35%, pause offscreen)",
        "Trilho horizontal com física de arraste por inércia (rAF glide + snap) e barra de progresso sincronizada",
      ],
    },
    dissecado_em: analise.dissecado_em || new Date().toISOString(),
  };
}

async function main() {
  fs.mkdirSync(path.dirname(BACKUP_PATH), { recursive: true });
  const originalHtml = fs.readFileSync(INDEX_PATH, "utf8");
  if (!fs.existsSync(BACKUP_PATH)) {
    fs.writeFileSync(BACKUP_PATH, originalHtml, "utf8");
  }

  let html = originalHtml;

  // 1) Remove 3rd-party tracking scripts & beacons (Meta Pixel, BrandsDecoded GTM proxy, /v beacon, checkout-attempt beacon, GTM-injected footer scripts)
  html = html.replace(/<script[^>]*src=["']https?:\/\/connect\.facebook\.net\/[^"']*["'][^>]*><\/script>/gi, "");
  html = html.replace(/<script[^>]*src=["']https?:\/\/load\.tda\.brandsdecoded\.com\.br\/[^"']*["'][^>]*><\/script>/gi, "");
  html = html.replace(/<script>\(function\(\)\{try\{var p=new URLSearchParams[\s\S]*?navigator\.sendBeacon\("\/v"[\s\S]*?<\/script>/i, "");
  html = html.replace(/<!--\s*Google Tag Manager\s*-->[\s\S]*?<!--\s*End Google Tag Manager\s*-->/gi, "");
  html = html.replace(/<!--\s*UTM & Tracking Script\s*-->[\s\S]*?<!--\s*End UTM & Tracking Script\s*-->/gi, "");
  html = html.replace(/<noscript><iframe[^>]*load\.tda\.brandsdecoded\.com\.br[^>]*><\/iframe><\/noscript>/gi, "");
  html = html.replace(/<video[^>]*src=["']https:\/\/cdn\.converteai\.net\/1\.mp4["'][^>]*><\/video>/gi, "");
  html = html.replace(/<script type="text\/javascript" id="" charset="">[\s\S]*?unique_index[\s\S]*?<\/script>/gi, "");
  html = html.replace(/<iframe height="0" width="0" style="display:\s*none;\s*visibility:\s*hidden;"><\/iframe>/gi, "");
  html = html.replace(/<script type="text\/javascript" id="" charset="">[\s\S]*?__tfListenersAttached[\s\S]*?<\/script>/gi, "");

  // 2) Rewrite relative /combo-ultra-black/ paths (especially inside video[data-lista]) to absolute origin URL
  html = html.replace(/(data-lista="[^"]*")/gi, (full) =>
    full.replace(/(["',])\/combo-ultra-black\//g, "$1https://combo.brandsdecoded.com.br/combo-ultra-black/"),
  );
  html = html.replace(/(["'(])\/combo-ultra-black\//g, "$1https://combo.brandsdecoded.com.br/combo-ultra-black/");

  // 3) Replace window.__IMPERIO_SITE_META__ with full synchronized dissection
  const dissection = loadDissection();
  const metaPayload = {
    slug: SLUG,
    title: SITE_TITLE,
    originalUrl: ORIGINAL_URL,
    githubUrl: GITHUB_URL,
    mode: "live-dom-clone",
    dissection,
  };
  html = html.replace(
    /window\.__IMPERIO_SITE_META__\s*=\s*[\s\S]*?;\s*<\/script>/,
    `window.__IMPERIO_SITE_META__ = ${JSON.stringify(metaPayload)};\n  </script>`,
  );

  // Sanity assertions before saving
  if (/connect\.facebook\.net|load\.tda\.brandsdecoded\.com\.br|__tracking\/checkout-attempt|sendBeacon\("\/v"/i.test(html)) {
    throw new Error("Residual 3rd-party tracker detected after cleanup!");
  }
  if (/data-lista="[^"]*(?<!https:\/\/combo\.brandsdecoded\.com\.br)\/combo-ultra-black\//i.test(html)) {
    throw new Error("Residual relative /combo-ultra-black/ path detected in data-lista!");
  }

  fs.writeFileSync(INDEX_PATH, html, "utf8");
  const htmlBytes = Buffer.byteLength(html, "utf8");
  console.log(`✅ Cleaned clone written: ${INDEX_PATH} (${htmlBytes} bytes, prev: ${Buffer.byteLength(originalHtml, "utf8")} bytes)`);

  // Update manifest.json htmlBytes
  const manifestPath = path.join(ROOT_DIR, "manifest.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const entry = manifest.find((m) => m.slug === SLUG);
  if (entry) {
    entry.htmlBytes = htmlBytes;
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf8");
  }

  // 4) Local verification via embedded static server + Playwright
  const mime = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".jpg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".json": "application/json",
  };
  const server = http.createServer((req, res) => {
    const cleanPath = (req.url || "/").split("?")[0];
    let filePath;
    if (cleanPath === `/${SLUG}` || cleanPath === `/${SLUG}/`) {
      filePath = INDEX_PATH;
    } else if (cleanPath.startsWith(`/${SLUG}/`)) {
      filePath = path.join(SITE_DIR, cleanPath.slice(SLUG.length + 2));
    } else {
      filePath = path.join(ROOT_DIR, cleanPath.replace(/^\/+/, ""));
    }
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": mime[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    } else {
      res.writeHead(404);
      res.end("Not found: " + cleanPath);
    }
  });

  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const port = server.address().port;
  const localUrl = `http://127.0.0.1:${port}/${SLUG}/`;

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  const pageErrors = [];
  const leakedTrackers = [];
  page.on("pageerror", (e) => pageErrors.push(e.message));
  page.on("request", (req) => {
    const u = req.url();
    if (/facebook\.net|facebook\.com\/tr|load\.tda\.brandsdecoded\.com\.br|__tracking\/checkout-attempt|127\.0\.0\.1:\d+\/v\b/i.test(u)) {
      leakedTrackers.push(u);
    }
  });

  await page.goto(localUrl, { waitUntil: "domcontentloaded", timeout: 25000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(SITE_DIR, "preview.jpg"), type: "jpeg", quality: 85, fullPage: false });

  const qa = await page.evaluate(() => {
    const vid = document.querySelector("video[data-lista]");
    const lista = vid ? (vid.getAttribute("data-lista") || "").split(",").map((x) => x.split("|")[0]) : [];
    const allAbs = lista.length > 0 && lista.every((u) => u.startsWith("https://combo.brandsdecoded.com.br/combo-ultra-black/"));
    const imgs = Array.from(document.querySelectorAll("img"));
    const brokenVisible = imgs
      .filter((i) => i.offsetParent !== null && i.complete && i.naturalWidth === 0)
      .map((i) => i.src);
    const meta = window.__IMPERIO_SITE_META__ || {};
    const secoesCount = Array.isArray(meta?.dissection?.pagina?.secoes) ? meta.dissection.pagina.secoes.length : 0;
    const hasHud = !!document.querySelector("#imp-swipe-hud, #imp-raiox-drawer");
    return {
      title: document.title,
      listaCount: lista.length,
      allListaAbsolute: allAbs,
      brokenVisibleCount: brokenVisible.length,
      brokenVisible: brokenVisible.slice(0, 5),
      secoesCount,
      hasMecanismo: Boolean(meta?.dissection?.pagina?.mecanismo),
      hasHud,
    };
  });

  await browser.close();
  server.close();

  console.log("🔍 Clone QA:", JSON.stringify(qa, null, 2));
  console.log("🔍 Page errors:", pageErrors.length, pageErrors.slice(0, 5));
  console.log("🔍 Leaked 3rd-party tracker requests:", leakedTrackers.length, leakedTrackers);

  if (pageErrors.length > 0 || leakedTrackers.length > 0 || !qa.allListaAbsolute || qa.secoesCount < 20) {
    throw new Error("QA verification failed!");
  }
  console.log("🚀 BrandsDecoded clone 100% cleaned, dissected & verified!");
}

main().catch((err) => {
  console.error("FATAL:", err);
  process.exit(1);
});

import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { createRequire } from "node:module";

const require = createRequire("C:/Users/vsuga/Desktop/V/Meus Negocios - Dados/Imperio System/package.json");
const { chromium } = require("playwright");

const ROOT_DIR = "C:/Users/vsuga/Documents/imperio-ofertas-meta/imperio-swipefile";
const SITES_DIR = path.join(ROOT_DIR, "sites");
const SCRATCH_DIR = "C:/Users/vsuga/.gemini/antigravity/brain/4e9b9500-8a07-418d-91f4-f845f5d2252c/scratch";
const VERCEL_BASE = "https://imperio-swipefile.vercel.app";
const GITHUB_REPO_BASE = "https://github.com/vsugamele/imperio-swipefile/tree/main/sites";

fs.mkdirSync(SCRATCH_DIR, { recursive: true });

const TARGETS = [
  {
    slug: "agenciamesa8-restauracao",
    siteId: "014aa324-f323-4711-b05f-755ffbcb8146",
    refId: "e2c38836-890e-48f3-b0b3-8a7cb04bc488",
    title: "Marketing para Restaurantes e Restauração em Portugal | Mesa8",
    url: "https://agenciamesa8.com/",
    category: "marketing_funis",
    categoryLabel: "📈 Marketing Direto & Funis",
    tipo: "lp",
  },
  {
    slug: "rafael-calderaro-links",
    siteId: "23d330ef-0232-4ec9-b1a8-26d3afd64b01",
    refId: "941e8d74-fe8c-42e9-a218-ae99f7f9ea1c",
    title: "Rafael Calderaro · Links",
    url: "https://calderaro.appbio.pro/",
    category: "infoprodutos_br",
    categoryLabel: "🇧🇷 Infoprodutos & LPs",
    tipo: "lp",
  },
  {
    slug: "swiper-black-diamond-2026",
    siteId: "4669a4a3-7e51-42e0-8df8-24b4ab83bb36",
    refId: "3b35318d-d542-483c-809a-2c56d38276b8",
    title: "SWIPER BLACK DIAMOND 2026",
    url: "https://swiper.com.br/black-swiper/",
    category: "marketing_funis",
    categoryLabel: "📈 Marketing Direto & Funis",
    tipo: "lp",
  },
];

function buildDissection(target, sig) {
  const title = sig.pageTitle && sig.pageTitle.length > 3 ? sig.pageTitle : target.title;
  const h1 = sig.h1 || title;
  const h2s = Array.isArray(sig.h2s) ? sig.h2s : [];
  const ctas = Array.isArray(sig.ctas) && sig.ctas.length > 0 ? sig.ctas : ["Acessar Oferta"];
  const prices = Array.isArray(sig.prices) ? sig.prices : [];
  const bodyText = sig.bodyText || "";
  const preco = prices[0] || "Consultar na oferta";
  const garantiaMatch = bodyText.match(
    /(\d+\s*dias?\s*de\s*garantia|garantia\s*(?:incondicional\s*)?de\s*\d+\s*dias?|\d+-day\s*money[-\s]*back)/i
  );
  const garantia = garantiaMatch ? garantiaMatch[1] : "Conforme oferta";

  const secoes = (sig.sections || []).slice(0, 10);
  if (secoes.length === 0) {
    secoes.push({
      ordem: 1,
      tipo: "hero",
      titulo: h1,
      funcao: "Abertura principal e redirecionamento para os pontos de conversão",
      trecho: bodyText.slice(0, 280),
    });
  }

  return {
    pagina: {
      tipo_pagina: target.tipo,
      headline: h1,
      mecanismo:
        h2s[0] ||
        `Estrutura de conversão direta (${title}) com proposta clara e atrito mínimo até o clique.`,
      por_que_converte: `Abre com promessa específica ("${h1.slice(0, 100)}") e CTAs diretos (${ctas.slice(0, 3).join(" / ")})${prices.length ? ` com ancoragem (${prices.slice(0, 2).join(" -> ")})` : ""}.`,
      oferta: {
        produto: title,
        preco,
        ancoragem: prices.length > 1 ? prices.slice(0, 2).join(" -> ") : "",
        garantia,
      },
      provas: [
        "Estrutura visual, posicionamento e blocos originais preservados 1:1",
        h2s[1] ? `Bloco de prova/argumento: ${h2s[1]}` : "Hierarquia direta de benefícios e provas",
      ],
      objecoes_tratadas: [
        "Clareza imediata de posicionamento e próximo passo",
        "Redução de atrito visual até o CTA principal",
      ],
      ctas: ctas.slice(0, 6),
      secoes,
    },
    copy: {
      gancho: h1,
      promessa: h2s[0] || h1,
      mecanismo: h2s[1] || h2s[0] || title,
      prova: secoes.slice(1, 3).map((s) => s.titulo).join(" · ") || title,
      cta: ctas[0] || "Saiba mais",
    },
    editorial: {
      formato: "landing_page",
      temperatura_trafego: "morno_frio",
      nivel_consciencia: "Consciente da Solução (C3)",
    },
    dissecado_em: new Date().toISOString(),
  };
}

async function cloneOne(browser, target, idx) {
  const siteDir = path.join(SITES_DIR, target.slug);
  fs.mkdirSync(siteDir, { recursive: true });
  const githubUrl = `${GITHUB_REPO_BASE}/${target.slug}`;
  const vercelUrl = `${VERCEL_BASE}/${target.slug}/`;

  console.log(`\n[${idx + 1}/${TARGETS.length}] 🌐 Cloning ${target.slug} (${target.url})...`);
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    ignoreHTTPSErrors: true,
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  });
  const page = await ctx.newPage();

  const resp = await page.goto(target.url, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForTimeout(3500);
  const httpStatus = resp ? resp.status() : 0;

  // Smooth scroll to trigger lazy images & reveal animations
  await page.evaluate(async () => {
    await new Promise((resolve) => {
      let y = 0;
      const max = Math.min(document.body ? document.body.scrollHeight : 6000, 16000);
      const timer = setInterval(() => {
        window.scrollBy(0, 650);
        y += 650;
        if (y >= max) {
          clearInterval(timer);
          window.scrollTo(0, 0);
          setTimeout(resolve, 600);
        }
      }, 80);
    });
  });

  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(siteDir, "preview.jpg"), type: "jpeg", quality: 84, fullPage: false });

  const extracted = await page.evaluate(() => {
    const originUrl = window.location.href;
    const toAbs = (raw) => {
      if (!raw || typeof raw !== "string") return raw;
      const t = raw.trim();
      if (!t || /^(data:|blob:|mailto:|tel:|javascript:|#)/i.test(t)) return t;
      try {
        return new URL(t, originUrl).href;
      } catch {
        return t;
      }
    };
    const rewriteCssUrls = (cssText, baseHref) => {
      if (!cssText) return "";
      return cssText.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (full, _q, rel) => {
        const t = (rel || "").trim();
        if (!t || /^(data:|blob:|#)/i.test(t)) return full;
        try {
          return `url("${new URL(t, baseHref || originUrl).href}")`;
        } catch {
          return full;
        }
      });
    };

    const h1 = (document.querySelector("h1")?.innerText || "").replace(/\s+/g, " ").trim();
    const h2s = Array.from(document.querySelectorAll("h2, h3"))
      .map((el) => (el.innerText || "").replace(/\s+/g, " ").trim())
      .filter((t) => t.length >= 4 && t.length <= 180)
      .slice(0, 16);
    const ctas = Array.from(document.querySelectorAll("a, button"))
      .map((el) => (el.innerText || "").replace(/\s+/g, " ").trim())
      .filter((t) => t.length >= 3 && t.length <= 80)
      .filter((t, i, arr) => arr.indexOf(t) === i)
      .slice(0, 10);
    const rawBodyText = (document.body ? document.body.innerText : "").trim();
    const prices = Array.from(
      new Set(rawBodyText.match(/(?:R\$|€|\$)\s?\d{1,4}(?:[.,]\d{2,3})?(?:\s*\/?\s*(?:mês|ano|vitalício))?/gi) || [])
    ).slice(0, 8);

    const sections = Array.from(document.querySelectorAll("section, header, main > div"))
      .map((sec, i) => {
        const heading = (sec.querySelector("h1, h2, h3")?.innerText || "").replace(/\s+/g, " ").trim();
        const txt = (sec.innerText || "").replace(/\s+/g, " ").trim();
        if (!heading && txt.length < 35) return null;
        return {
          ordem: i + 1,
          tipo: i === 0 ? "hero" : /garantia|risco/i.test(txt) ? "garantia" : /r\$|€|\$/i.test(txt) ? "oferta" : "bloco",
          titulo: heading || `Seção ${i + 1}`,
          funcao: i === 0 ? "Abertura, proposta de valor e qualificação imediata" : "Argumentação, prova visual e oferta",
          trecho: txt.slice(0, 320),
        };
      })
      .filter(Boolean)
      .slice(0, 10);

    // Reveal delayed/hidden pitch elements if any
    document.querySelectorAll(".esconder, [style*='display: none'], [style*='display:none']").forEach((el) => {
      const idCls = `${el.id || ""} ${el.className || ""}`.toLowerCase();
      if (/esconder|delayed|pitch|offer/.test(idCls)) el.style.display = "block";
    });

    // Capture CSSOM & inline styles cleanly
    const cssomChunks = [];
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        const owner = sheet.ownerNode;
        const sheetHref = sheet.href || originUrl;
        if (owner && owner.tagName === "STYLE") {
          if (!owner.textContent || owner.textContent.trim().length < 20) {
            const rules = Array.from(sheet.cssRules || []).map((r) => r.cssText).join("\n");
            if (rules) cssomChunks.push(rewriteCssUrls(rules, sheetHref));
          } else {
            owner.textContent = rewriteCssUrls(owner.textContent, originUrl);
          }
        }
      } catch {}
    }
    if (document.adoptedStyleSheets) {
      for (const sheet of Array.from(document.adoptedStyleSheets)) {
        try {
          const rules = Array.from(sheet.cssRules || []).map((r) => r.cssText).join("\n");
          if (rules) cssomChunks.push(rewriteCssUrls(rules, originUrl));
        } catch {}
      }
    }

    document.querySelectorAll("link[href]").forEach((link) => {
      const rel = (link.getAttribute("rel") || "").toLowerCase();
      if (rel === "modulepreload" || rel === "preload") {
        link.remove();
        return;
      }
      link.setAttribute("href", toAbs(link.getAttribute("href")));
    });

    document.querySelectorAll("img").forEach((img) => {
      const dataSrc =
        img.getAttribute("data-src") ||
        img.getAttribute("data-lazy-src") ||
        img.getAttribute("data-original") ||
        img.getAttribute("data-orig-src");
      const curSrc = img.getAttribute("src") || "";
      if (dataSrc && (!curSrc || curSrc.startsWith("data:image/svg"))) {
        img.setAttribute("src", toAbs(dataSrc));
      } else if (curSrc) {
        const abs = toAbs(curSrc);
        try {
          const u = new URL(abs);
          const inner = u.searchParams.get("url");
          if (u.pathname.includes("/_next/image") && inner) {
            img.setAttribute("src", new URL(inner, originUrl).href);
            img.removeAttribute("srcset");
          } else {
            img.setAttribute("src", abs);
          }
        } catch {
          img.setAttribute("src", abs);
        }
      }
      if (img.hasAttribute("srcset")) {
        const ss = img
          .getAttribute("srcset")
          .split(",")
          .map((part) => {
            const p = part.trim().split(/\s+/);
            if (!p[0]) return "";
            let resolved = toAbs(p[0]);
            try {
              const u = new URL(resolved);
              if (u.pathname.includes("/_next/image") && u.searchParams.get("url")) {
                resolved = new URL(u.searchParams.get("url"), originUrl).href;
              }
            } catch {}
            return [resolved, p[1]].filter(Boolean).join(" ");
          })
          .filter(Boolean)
          .join(", ");
        img.setAttribute("srcset", ss);
      }
      img.removeAttribute("loading");
    });

    document.querySelectorAll("video, audio, source").forEach((m) => {
      if (m.hasAttribute("src")) m.setAttribute("src", toAbs(m.getAttribute("src")));
      if (m.hasAttribute("poster")) m.setAttribute("poster", toAbs(m.getAttribute("poster")));
    });

    document.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href");
      if (href && !href.startsWith("#")) a.setAttribute("href", toAbs(href));
    });

    document.querySelectorAll("[style]").forEach((el) => {
      let st = el.getAttribute("style") || "";
      if (st.includes("url(")) {
        st = rewriteCssUrls(st, originUrl);
        el.setAttribute("style", st);
      }
      if (/opacity\s*:\s*0\b/i.test(st)) {
        el.style.opacity = "";
        el.style.transform = "";
        el.setAttribute("data-imp-reveal", "up");
      }
    });

    // Remove trackers, analytics, SPA routers & noscript pixels
    document.querySelectorAll("noscript").forEach((ns) => {
      if (/facebook\.com\/tr|googletagmanager|clarity/i.test(ns.innerHTML)) ns.remove();
    });
    document.querySelectorAll("script").forEach((scr) => {
      const src = (scr.getAttribute("src") || "").toLowerCase();
      const type = (scr.getAttribute("type") || "").toLowerCase();
      const txt = (scr.textContent || "").toLowerCase();
      const strip =
        type === "module" ||
        src.includes("/_next/") ||
        src.includes("/assets/index-") ||
        src.includes("googletagmanager") ||
        src.includes("google-analytics") ||
        src.includes("fbevents") ||
        src.includes("connect.facebook") ||
        src.includes("clarity.ms") ||
        src.includes("hotjar") ||
        src.includes("utmify") ||
        src.includes("pixel") ||
        src.includes("tiktok") ||
        src.includes("rocket-loader") ||
        txt.includes("__next_f") ||
        txt.includes("fbq(") ||
        txt.includes("clarity(") ||
        txt.includes("gtag(") ||
        txt.includes("window.location.replace") ||
        txt.includes("window.location.href =");
      if (strip) scr.remove();
      else if (src) scr.setAttribute("src", toAbs(scr.getAttribute("src")));
    });

    return {
      html: "<!DOCTYPE html>\n" + document.documentElement.outerHTML,
      cssom: cssomChunks.join("\n"),
      pageTitle: document.title || "",
      h1,
      h2s,
      ctas,
      prices,
      sections,
      bodyText: rawBodyText.slice(0, 24000),
      bodyTextLen: rawBodyText.length,
    };
  });

  await ctx.close();

  const dissection = buildDissection(target, extracted);
  let finalHtml = extracted.html;

  const headInject = `\n  <link rel="stylesheet" href="/assets/imperio-animation-engine.css" />\n${
    extracted.cssom ? `  <style id="imp-captured-cssom">\n${extracted.cssom}\n  </style>\n` : ""
  }`;
  if (/<\/head>/i.test(finalHtml)) finalHtml = finalHtml.replace(/<\/head>/i, headInject + "</head>");
  else finalHtml = headInject + finalHtml;

  const bodyInject = `
  <script>
    window.__IMPERIO_SITE_META__ = ${JSON.stringify({
      slug: target.slug,
      title: target.title,
      originalUrl: target.url,
      githubUrl,
      mode: "live-dom-clone",
      dissection,
    })};
  </script>
  <script src="/assets/imperio-animation-engine.js" defer></script>
`;
  if (/<\/body>/i.test(finalHtml)) finalHtml = finalHtml.replace(/<\/body>/i, bodyInject + "</body>");
  else finalHtml += bodyInject;

  const outPath = path.join(siteDir, "index.html");
  fs.writeFileSync(outPath, finalHtml, "utf8");
  const htmlBytes = Buffer.byteLength(finalHtml, "utf8");
  console.log(`   ✅ Saved ${outPath} (${(htmlBytes / 1024).toFixed(1)} KB, httpStatus=${httpStatus}, bodyChars=${extracted.bodyTextLen}, h1="${extracted.h1.slice(0, 60)}")`);

  return {
    ...target,
    htmlBytes,
    httpStatus,
    vercelUrl,
    githubUrl,
    thumbUrl: `/sites/${target.slug}/preview.jpg`,
    dissection,
    bodyTextLen: extracted.bodyTextLen,
    h1: extracted.h1,
  };
}

async function verifyLocalClones(browser, clonedList) {
  console.log("\n🔍 Running local HTTP server + Playwright QA on all 3 clones...");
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
  const slugSet = new Set(clonedList.map((c) => c.slug));
  const server = http.createServer((req, res) => {
    const cleanPath = (req.url || "/").split("?")[0];
    const parts = cleanPath.replace(/^\/+/, "").split("/");
    let filePath;
    if (parts.length >= 1 && slugSet.has(parts[0])) {
      const rest = parts.slice(1).join("/");
      filePath = rest ? path.join(SITES_DIR, parts[0], rest) : path.join(SITES_DIR, parts[0], "index.html");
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

  const qaReports = [];
  for (const c of clonedList) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    const pageErrors = [];
    page.on("pageerror", (e) => pageErrors.push(e.message));

    await page.goto(`http://127.0.0.1:${port}/${c.slug}/`, { waitUntil: "domcontentloaded", timeout: 25000 });
    await page.waitForTimeout(2200);

    // Refresh preview.jpg directly from the clean clone (with no trackers/cookie overlays)
    await page.screenshot({ path: path.join(SCRATCH_DIR, `qa_${c.slug}.jpg`), type: "jpeg", quality: 82 });

    const stats = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll("img"));
      const vis = imgs.filter((i) => i.offsetParent !== null);
      const broken = vis.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src);
      return {
        title: document.title,
        totalImgs: imgs.length,
        visibleImgs: vis.length,
        brokenCount: broken.length,
        brokenSample: broken.slice(0, 3),
        hasMeta: !!window.__IMPERIO_SITE_META__,
        hasHud: !!document.querySelector("#imp-swipe-hud, #imp-raiox-drawer"),
        textLen: (document.body?.innerText || "").trim().length,
      };
    });
    await ctx.close();
    qaReports.push({ slug: c.slug, pageErrors: pageErrors.length, ...stats });
    console.log(`   QA [${c.slug}]:`, JSON.stringify({ pageErrors: pageErrors.length, ...stats }));
  }

  server.close();
  return qaReports;
}

function updateHubFiles(clonedList) {
  console.log("\n📦 Updating manifest.json, vercel.json, and Hub index.html...");
  const manifestPath = path.join(ROOT_DIR, "manifest.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

  const vercelPath = path.join(ROOT_DIR, "vercel.json");
  const vercelCfg = JSON.parse(fs.readFileSync(vercelPath, "utf8"));

  const hubPath = path.join(ROOT_DIR, "index.html");
  let hubHtml = fs.readFileSync(hubPath, "utf8");
  const sitesMatch = hubHtml.match(/const SITES = (\[[\s\S]*?\]);/);
  const existingSites = sitesMatch ? JSON.parse(sitesMatch[1]) : [];

  for (const c of clonedList) {
    const newEntry = {
      slug: c.slug,
      title: c.title,
      originalUrl: c.url,
      siteIds: [c.siteId],
      mode: "live-dom-clone",
      statusLabel: "⚡ Clone 1:1 DOM + Animações",
      category: c.categoryLabel,
      htmlBytes: c.htmlBytes,
      vercelUrl: c.vercelUrl,
      githubUrl: c.githubUrl,
    };
    const mIdx = manifest.findIndex((m) => m.slug === c.slug);
    if (mIdx >= 0) manifest[mIdx] = newEntry;
    else manifest.push(newEntry);

    if (!vercelCfg.rewrites.some((r) => r.source === `/${c.slug}`)) {
      vercelCfg.rewrites.push(
        { source: `/${c.slug}`, destination: `/sites/${c.slug}/index.html` },
        { source: `/${c.slug}/`, destination: `/sites/${c.slug}/index.html` },
        { source: `/${c.slug}/:path*`, destination: `/sites/${c.slug}/:path*` }
      );
    }

    const hubEntry = {
      slug: c.slug,
      title: c.title,
      originalUrl: c.url,
      category: c.category,
      categoryLabel: c.categoryLabel,
      statusLabel: "⚡ Clone 1:1 DOM + Animações",
      thumbUrl: c.thumbUrl,
      vercelPath: `/${c.slug}/`,
      githubUrl: c.githubUrl,
    };
    const sIdx = existingSites.findIndex((s) => s.slug === c.slug);
    if (sIdx >= 0) existingSites[sIdx] = hubEntry;
    else existingSites.push(hubEntry);
  }

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf8");
  fs.writeFileSync(vercelPath, JSON.stringify(vercelCfg, null, 2), "utf8");

  const mapCatId = (label) => {
    if (label.includes("IA, Vídeo")) return "ia_video";
    if (label.includes("Marketing Direto")) return "marketing_funis";
    if (label.includes("Projetos Próprios")) return "projetos_proprios";
    if (label.includes("Concorrentes US")) return "concorrentes_us";
    return "infoprodutos_br";
  };
  const total = manifest.length;
  const liveCount = manifest.filter((r) => r.mode !== "vault-reconstructed").length;
  const vaultCount = manifest.filter((r) => r.mode === "vault-reconstructed").length;
  const countCat = (id) => manifest.filter((r) => mapCatId(r.category) === id).length;

  hubHtml = hubHtml.replace(
    /<title>Império Swipefile — \d+ Sites Clonados \(GitHub \+ Vercel c\/ Animações\)<\/title>/,
    `<title>Império Swipefile — ${total} Sites Clonados (GitHub + Vercel c/ Animações)</title>`
  );
  hubHtml = hubHtml.replace(
    /<h1>Swipefile <span>GitHub \+ Vercel<\/span> \(\d+ Sites c\/ Animações\)<\/h1>/,
    `<h1>Swipefile <span>GitHub + Vercel</span> (${total} Sites c/ Animações)</h1>`
  );
  hubHtml = hubHtml.replace(/Todos os \d+ sites únicos/, `Todos os ${total} sites únicos`);
  hubHtml = hubHtml.replace(
    /<div class="num">\d+<\/div>\s*<div class="lbl">Sites Únicos Clonados<\/div>/,
    `<div class="num">${total}</div>\n          <div class="lbl">Sites Únicos Clonados</div>`
  );
  hubHtml = hubHtml.replace(/<div class="num" style="color:#34d399">\d+<\/div>/, `<div class="num" style="color:#34d399">${liveCount}</div>`);
  hubHtml = hubHtml.replace(/<div class="num" style="color:#38bdf8">\d+<\/div>/, `<div class="num" style="color:#38bdf8">${vaultCount}</div>`);
  hubHtml = hubHtml.replace(/<button class="pill-btn active" data-cat="all">Todos \(\d+\)<\/button>/, `<button class="pill-btn active" data-cat="all">Todos (${total})</button>`);
  hubHtml = hubHtml.replace(/<button class="pill-btn" data-cat="concorrentes_us">🇺🇸 Concorrentes US \(\d+\)<\/button>/, `<button class="pill-btn" data-cat="concorrentes_us">🇺🇸 Concorrentes US (${countCat("concorrentes_us")})</button>`);
  hubHtml = hubHtml.replace(/<button class="pill-btn" data-cat="projetos_proprios">👑 Projetos Próprios \(\d+\)<\/button>/, `<button class="pill-btn" data-cat="projetos_proprios">👑 Projetos Próprios (${countCat("projetos_proprios")})</button>`);
  hubHtml = hubHtml.replace(/<button class="pill-btn" data-cat="ia_video">🎬 IA & Vídeo \(\d+\)<\/button>/, `<button class="pill-btn" data-cat="ia_video">🎬 IA & Vídeo (${countCat("ia_video")})</button>`);
  hubHtml = hubHtml.replace(/<button class="pill-btn" data-cat="marketing_funis">📈 Marketing & Funis \(\d+\)<\/button>/, `<button class="pill-btn" data-cat="marketing_funis">📈 Marketing & Funis (${countCat("marketing_funis")})</button>`);
  hubHtml = hubHtml.replace(/<button class="pill-btn" data-cat="infoprodutos_br">🇧🇷 Infoprodutos BR \(\d+\)<\/button>/, `<button class="pill-btn" data-cat="infoprodutos_br">🇧🇷 Infoprodutos BR (${countCat("infoprodutos_br")})</button>`);
  if (sitesMatch) {
    hubHtml = hubHtml.replace(/const SITES = \[[\s\S]*?\];/, `const SITES = ${JSON.stringify(existingSites)};`);
  }
  fs.writeFileSync(hubPath, hubHtml, "utf8");
  console.log(`✅ Hub updated: total=${total} (live=${liveCount}, vault=${vaultCount}, marketing_funis=${countCat("marketing_funis")}, infoprodutos_br=${countCat("infoprodutos_br")})`);
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  try {
    const cloned = [];
    for (let i = 0; i < TARGETS.length; i++) {
      cloned.push(await cloneOne(browser, TARGETS[i], i));
    }
    const qa = await verifyLocalClones(browser, cloned);
    updateHubFiles(cloned);
    fs.writeFileSync(
      path.join(SCRATCH_DIR, "clone_round_dec02_results.json"),
      JSON.stringify({ cloned, qa }, null, 2),
      "utf8"
    );
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error("FATAL:", err);
  process.exit(1);
});

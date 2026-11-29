import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import os from "node:os";
import { createRequire } from "node:module";

const require = createRequire("C:/Users/vsuga/Desktop/V/Meus Negocios - Dados/Imperio System/package.json");
const { chromium } = require("playwright");

const ROOT_DIR = "C:/Users/vsuga/Documents/imperio-ofertas-meta/imperio-swipefile";
const SITES_DIR = path.join(ROOT_DIR, "sites");
const SLUG = "nome-chiclete-bifi";
const SITE_DIR = path.join(SITES_DIR, SLUG);
const ASSETS_DIR = path.join(SITE_DIR, "assets");
const SCRATCH_DIR = "C:/Users/vsuga/.gemini/antigravity/brain/4e9b9500-8a07-418d-91f4-f845f5d2252c/scratch";
const RAW_CACHE_PATH = path.join(os.tmpdir(), "nome_chiclete_raw.html");

const TARGET_URL = "https://guilhermebifi.com.br/aulas/nome-chiclete/#painel";
const FETCH_URL = "https://guilhermebifi.com.br/aulas/nome-chiclete/";
const VERCEL_BASE = "https://imperio-swipefile.vercel.app";
const GITHUB_REPO_BASE = "https://github.com/vsugamele/imperio-swipefile/tree/main/sites";
const VERCEL_URL = `${VERCEL_BASE}/${SLUG}/#painel`;
const GITHUB_URL = `${GITHUB_REPO_BASE}/${SLUG}`;
const SITE_TITLE = "Nome-Chiclete · DTC Affiliate Pro (Guilherme Bifi — Painel Interativo 5 Ramos + FHC + 120 Criativos)";
const SITE_UUID = "c7d4e910-8a2b-4f6e-b3c1-202611290001";

fs.mkdirSync(ASSETS_DIR, { recursive: true });
fs.mkdirSync(SCRATCH_DIR, { recursive: true });

async function getRawHtml() {
  if (fs.existsSync(RAW_CACHE_PATH) && fs.statSync(RAW_CACHE_PATH).size > 1_000_000) {
    console.log("1) Loading cached pristine HTML from", RAW_CACHE_PATH);
    return fs.readFileSync(RAW_CACHE_PATH, "utf8");
  }
  console.log("1) Fetching pristine HTML from", FETCH_URL);
  const res = await fetch(FETCH_URL, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      "Accept-Language": "pt-BR,pt;q=0.9",
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${FETCH_URL}`);
  const text = await res.text();
  fs.writeFileSync(RAW_CACHE_PATH, text, "utf8");
  return text;
}

async function main() {
  let rawHtml = await getRawHtml();

  // Extract the inline IMG dictionary (120 real creative JPEGs) into /sites/nome-chiclete-bifi/assets/<key>.jpg
  console.log("2) Externalizing embedded IMG base64 creatives to local assets/...");
  const imgBlockRe = /const IMG = (\{[\s\S]*?\});/;
  const imgMatch = rawHtml.match(imgBlockRe);
  if (!imgMatch) throw new Error("Could not find `const IMG = {...};` block in raw HTML.");

  const imgDict = JSON.parse(imgMatch[1]);
  const rewrittenDict = {};
  let extractedCount = 0;
  let totalAssetBytes = 0;

  for (const [key, dataUri] of Object.entries(imgDict)) {
    const m = String(dataUri).match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (!m) {
      rewrittenDict[key] = dataUri;
      continue;
    }
    const ext = m[1] === "jpeg" ? "jpg" : m[1];
    const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, "_");
    const fileName = `${safeKey}.${ext}`;
    const outPath = path.join(ASSETS_DIR, fileName);
    const buf = Buffer.from(m[2], "base64");
    fs.writeFileSync(outPath, buf);
    rewrittenDict[key] = `/sites/${SLUG}/assets/${fileName}`;
    extractedCount++;
    totalAssetBytes += buf.length;
  }

  console.log(`   Extracted ${extractedCount} creatives (${(totalAssetBytes / 1024 / 1024).toFixed(2)} MB) into ${ASSETS_DIR}`);

  // Replace huge base64 IMG dictionary with lightweight root-relative asset map
  rawHtml = rawHtml.replace(imgBlockRe, () => `const IMG = ${JSON.stringify(rewrittenDict)};`);

  // Strip any third-party trackers defensively (even though source is already clean)
  rawHtml = rawHtml.replace(/<script[^>]*src=["'](?:\/clarity\.js|\/pixel\.js|\/t\.js|https?:\/\/[^"']*(?:clarity\.ms|googletagmanager|fbevents|facebook)[^"']*)["'][^>]*><\/script>/gi, "");
  rawHtml = rawHtml.replace(/<script[^>]*>(?:(?!(<\/script>))[\s\S])*?(?:fbq\(|clarity\(|gtag\(|googletagmanager|connect\.facebook)[\s\S]*?<\/script>/gi, "");

  // Inject Império Swipefile Raio-X Engine + Full Dissection Metadata
  const dissection = {
    pagina: {
      tipo_pagina: "aula_painel_interativo",
      headline: "Nome-Chiclete · O 80/20 do criativo (DTC Affiliate Pro · Guilherme Bifi)",
      mecanismo:
        "Sistema completo em 5 ramos (24 nós + 8 widgets interativos + 120 criativos reais): (1) Tese do Nome-Chiclete e Low Emotional State (cada nome novo = nova esperança; ciclo Nasce→Escala→Satura→Volta 2 anos); (2) Anatomia (regra de 2 palavras na mesa de bar, 4 Formas de Batizar [Superestrutura · Contraintuitivo · Viralizado Orgânico · Apelido do Problema], Regra da Peça que Falta, Nome = Briefing de Arte por cor de contraste no leilão e Filtro FHC [Fácil · Hype · Curioso]); (3) Garimpo em 5 Fontes (Amazon · TikTok · YouTube · Ofertas Antigas · Outros Nichos) + 6 Sinais de Mercado + Truque dos Comentários + Território Livre; (4) Ordem Invertida (Primeiro o Nome → Depois o Mecanismo → Depois a Oferta) + Escada de 3 Degraus (Degrau 1 Engajamento $ → Degrau 2 Teste Seco CPC $$ → Degrau 3 Funil por Nome Vendas $$$) + 3 Cenários de Decisão; (5) Escala (Modelar repetindo o nome 4× em 109s + Presell de Congruência / Teste da Emenda + Nome na Primeira Tela + Relógio do Nome 4–10 meses).",
      por_que_converte:
        "Transforma uma aula estratégica inteira em um painel interativo self-contained com 120 provas visuais reais (prints da Meta Ad Library, VSLs, quizzes e anúncios nativos), máquina geradora de nomes com avaliação FHC ao vivo, simulador do filtro FHC, banco filtrável de 31+17 nomes reais com views e cenários clicáveis de leitura de teste.",
      oferta: {
        produto: "DTC Affiliate Pro · Aula Interativa Nome-Chiclete (Guilherme Bifi)",
        preco: "Área de membros / Aula fechada (`noindex`)",
        ancoragem: "O nome-chiclete é o 80/20 do criativo: peça de menor custo para trocar e maior impacto em CTR, CPC e vendas.",
        garantia: "N/A (material educacional / framework operacional)",
      },
      provas: [
        "120 prints reais de anúncios nativos, Reels/TikToks, VSLs e quizzes nos EUA",
        "Caso real de mesma oferta trocando só o nome: Truque da Gelatina × Truque do Bicarbonato (~7.600 anúncios ativos)",
        "Caso real Diabetes (mesma oferta, 4 nomes): Parasita 5k × Mel 20k × Ovos 21k × Manteiga com Azeite 58k views → virou VSL nova",
        "Caso real Memória (Vicks): mesmo vídeo rodando em 5 ofertas (Marobrain 169k, Brain Recall 110k, Memo Honey 92k, Golden Brain 10k, Vapo Cept 10k) repetindo o nome 4× em 109s",
        "Caso real Presell de Congruência (Geleia de Chia → VSL Gelatina) + Fio de Palavra e Fio de Imagem em 4 telas",
        "Relógio de onda de buscas EUA (4–10 meses): Gelo 18 sem → Café 42 sem → Sal Rosa 22 sem → Gelatina 27 sem → Bicarbonato 32+ sem",
      ],
      objecoes_tratadas: [
        "Preciso criar o mecanismo e a VSL inteira antes de testar o nome? Não — ordem invertida: primeiro testa 10–20 nomes no Degrau 1 (Engajamento) e Degrau 2 (Teste Seco CPC), só o vencedor vira oferta.",
        "Ingrediente caseiro mata o suplemento? Só se esquecer a Peça que Falta (ex.: aveia+água+limão 45M views sem gap nunca virou oferta; canela/cúrcuma/cacau/melancia têm gap claro).",
        "O nome saturou, morreu? Não — o público se renova a cada 2 anos e o nome também pode pular de nicho (Bicarbonato/Gelatina Emag→DE; Mel Diab→Memória→Neuropatia).",
        "Como ligar um nome novo a uma VSL validada de outro nome? Presell de Congruência (A Ponte) + Teste da Emenda em voz alta.",
      ],
      ctas: ["Abrir #painel (Mapa Mental)", "Passar nome no Filtro FHC", "Rodar Máquina de Nomes", "Desafio 72h (10 nomes → 1 vencedor)"],
      secoes: [
        { ordem: 1, tipo: "tese", titulo: "01 · Por que o nome vende (5 nós)", funcao: "Prova que o truque vence a marca, diagnostica Low Emotional State (13 tentativas) e mostra o ciclo de 4 fases" },
        { ordem: 2, tipo: "anatomia", titulo: "02 · Anatomia do nome (10 nós)", funcao: "Regra das 2 palavras, Fórmula 3 peças, 4 Formas de Batizar, Vilão, Superestrutura, Peça que Falta, Briefing de Arte, Filtro FHC, Do Zero ao Nome e Banco Real" },
        { ordem: 3, tipo: "garimpo", titulo: "03 · O garimpo (5 nós)", funcao: "5 Fontes (Amazon, TikTok, YouTube, Ofertas Antigas, Outros Nichos), 6 Sinais + Truque dos Comentários, Cross-Niche, Cross-Formato e Território Livre" },
        { ordem: 4, tipo: "teste", titulo: "04 · O teste de nome (6 nós)", funcao: "Ordem invertida, Escada 3 Degraus (Engajamento → Teste Seco CPC → Funil por Nome), Lendo o Clique e 3 Cenários de Decisão" },
        { ordem: 5, tipo: "escala", titulo: "05 · Do vencedor à escala (4 nós)", funcao: "Modelar repetindo 4× em 109s, Presell de Congruência (A Ponte + Teste da Emenda), Nome na Primeira Tela e Relógio do Nome (4–10 meses)" },
      ],
    },
    copy: {
      gancho: "O mercado esquece a marca. Lembra do truque.",
      promessa: "Cada nome novo é uma nova esperança — garimpe, passe no filtro FHC, valide na escada de 3 degraus e escale com presell de congruência.",
      mecanismo: "4 Formas de Batizar + Filtro FHC + Garimpo 5 Fontes/6 Sinais + Escada 3 Degraus + Ponte de Congruência + Relógio 4–10 meses.",
      prova: "120 criativos reais nos EUA, 31+17 nomes catalogados e casos reais com visualizações e anúncios ativos.",
      cta: "10 nomes, 1 vencedor, 72 horas.",
    },
    editorial: {
      formato: "painel_interativo_aula",
      temperatura_trafego: "morno_quente",
      nivel_consciencia: "Consciente da Solução / Produto (C3-C4)",
    },
    branding: {
      paleta: { ink: "#14100E", fire: "#D9310B", amber: "#FFB020", soft: "#FBE9E3", paper: "#F6F1EA" },
      fontes: ["Anton", "Inter"],
    },
    dissecado_em: new Date().toISOString(),
  };

  const headInjection = `\n  <link rel="stylesheet" href="/assets/imperio-animation-engine.css" />\n`;
  rawHtml = rawHtml.replace(/<\/head>/i, headInjection + "</head>");

  const bodyInjection = `
  <script>
    window.__IMPERIO_SITE_META__ = ${JSON.stringify({
      slug: SLUG,
      title: SITE_TITLE,
      originalUrl: TARGET_URL,
      githubUrl: GITHUB_URL,
      mode: "live-dom-clone",
      dissection,
    })};
  </script>
  <script src="/assets/imperio-animation-engine.js" defer></script>
`;
  rawHtml = rawHtml.replace(/<\/body>/i, bodyInjection + "</body>");

  const indexPath = path.join(SITE_DIR, "index.html");
  fs.writeFileSync(indexPath, rawHtml, "utf8");
  const htmlBytes = Buffer.byteLength(rawHtml, "utf8");
  console.log(`✅ Built clean interactive 1:1 clone: ${indexPath} (${(htmlBytes / 1024).toFixed(1)} KB HTML + ${extractedCount} local assets)`);

  // 3. Verify locally using embedded HTTP server mimicking Vercel rewrites + Playwright
  console.log("3) Verifying interactive clone (#painel + widgets + images) via Playwright...");
  const mime = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".jpg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".json": "application/json",
    ".woff2": "font/woff2",
  };
  const server = http.createServer((req, res) => {
    const cleanPath = (req.url || "/").split("?")[0];
    let filePath;
    if (cleanPath === `/${SLUG}` || cleanPath === `/${SLUG}/`) {
      filePath = path.join(SITE_DIR, "index.html");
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
  const localUrl = `http://127.0.0.1:${port}/${SLUG}/#painel`;

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  const pageErrors = [];
  const failedReqs = [];
  page.on("pageerror", (e) => pageErrors.push(e.message));
  page.on("requestfailed", (req) => failedReqs.push(`${req.url()} (${req.failure()?.errorText})`));

  await page.goto(localUrl, { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(1800);

  // Screenshot #painel as preview.jpg
  await page.screenshot({ path: path.join(SITE_DIR, "preview.jpg"), type: "jpeg", quality: 86, fullPage: false });

  // Open a node with images & widget (#s=fhc) to verify interactive rendering + image loading!
  await page.goto(`http://127.0.0.1:${port}/${SLUG}/#s=fhc`, { waitUntil: "networkidle", timeout: 20000 });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(SCRATCH_DIR, "qa_fhc_widget.jpg"), type: "jpeg", quality: 82 });

  // Also open #s=banco to verify all 17 real creative thumbnails load cleanly!
  await page.goto(`http://127.0.0.1:${port}/${SLUG}/#s=banco`, { waitUntil: "networkidle", timeout: 20000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(SCRATCH_DIR, "qa_banco_widget.jpg"), type: "jpeg", quality: 82 });

  const check = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll("img"));
    const visibleImgs = imgs.filter((i) => i.offsetParent !== null);
    const brokenVisible = visibleImgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src);
    const loadedVisible = visibleImgs.filter((i) => i.complete && i.naturalWidth > 0).length;
    const raioxBtn = !!document.querySelector("#imp-swipe-hud, #imp-raiox-drawer");
    const bancoCards = document.querySelectorAll(".b2c").length;
    return {
      title: document.title,
      totalImgs: imgs.length,
      visibleImgs: visibleImgs.length,
      loadedVisible,
      brokenVisibleCount: brokenVisible.length,
      brokenVisible: brokenVisible.slice(0, 5),
      bancoCards,
      hasMeta: !!window.__IMPERIO_SITE_META__,
      raioxBtn,
    };
  });

  await browser.close();
  server.close();

  console.log("🔍 Local Clone QA:", JSON.stringify(check, null, 2));
  console.log("🔍 Page errors:", pageErrors.length, pageErrors.slice(0, 5));
  console.log("🔍 Failed reqs:", failedReqs.length, failedReqs.slice(0, 5));

  if (check.brokenVisibleCount > 0 || pageErrors.length > 0 || failedReqs.length > 0) {
    throw new Error(`QA FAILED: broken=${check.brokenVisibleCount}, pageErrors=${pageErrors.length}, failedReqs=${failedReqs.length}`);
  }

  // 4. Update manifest.json, vercel.json, and Hub index.html (idempotent)
  console.log("4) Updating manifest.json, vercel.json, and Hub index.html...");
  const manifestPath = path.join(ROOT_DIR, "manifest.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

  const newEntry = {
    slug: SLUG,
    title: SITE_TITLE,
    originalUrl: TARGET_URL,
    siteIds: [SITE_UUID],
    mode: "live-dom-clone",
    statusLabel: "⚡ Clone 1:1 DOM + Animações",
    category: "📈 Marketing Direto & Funis",
    htmlBytes,
    vercelUrl: VERCEL_URL,
    githubUrl: GITHUB_URL,
  };

  const existingIdx = manifest.findIndex((m) => m.slug === SLUG);
  if (existingIdx >= 0) manifest[existingIdx] = newEntry;
  else manifest.push(newEntry);
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf8");

  const vercelPath = path.join(ROOT_DIR, "vercel.json");
  const vercelCfg = JSON.parse(fs.readFileSync(vercelPath, "utf8"));
  const hasRewrite = vercelCfg.rewrites.some((r) => r.source === `/${SLUG}`);
  if (!hasRewrite) {
    vercelCfg.rewrites.push(
      { source: `/${SLUG}`, destination: `/sites/${SLUG}/index.html` },
      { source: `/${SLUG}/`, destination: `/sites/${SLUG}/index.html` },
      { source: `/${SLUG}/:path*`, destination: `/sites/${SLUG}/:path*` }
    );
    fs.writeFileSync(vercelPath, JSON.stringify(vercelCfg, null, 2), "utf8");
  }

  const hubPath = path.join(ROOT_DIR, "index.html");
  let hubHtml = fs.readFileSync(hubPath, "utf8");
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

  const sitesMatch = hubHtml.match(/const SITES = (\[[\s\S]*?\]);/);
  if (sitesMatch) {
    const existingSites = JSON.parse(sitesMatch[1]);
    const hubEntry = {
      slug: SLUG,
      title: SITE_TITLE,
      originalUrl: TARGET_URL,
      category: "marketing_funis",
      categoryLabel: "📈 Marketing Direto & Funis",
      statusLabel: "⚡ Clone 1:1 DOM + Animações",
      thumbUrl: `/sites/${SLUG}/preview.jpg`,
      vercelPath: `/${SLUG}/#painel`,
      githubUrl: GITHUB_URL,
    };
    const sIdx = existingSites.findIndex((s) => s.slug === SLUG);
    if (sIdx >= 0) existingSites[sIdx] = hubEntry;
    else existingSites.push(hubEntry);
    hubHtml = hubHtml.replace(/const SITES = \[[\s\S]*?\];/, `const SITES = ${JSON.stringify(existingSites)};`);
  }
  fs.writeFileSync(hubPath, hubHtml, "utf8");

  fs.writeFileSync(
    path.join(SCRATCH_DIR, "nome_chiclete_db_payload.json"),
    JSON.stringify({ siteId: SITE_UUID, slug: SLUG, title: SITE_TITLE, url: TARGET_URL, vercelUrl: VERCEL_URL, githubUrl: GITHUB_URL, extractedCount, htmlBytes, dissection }, null, 2),
    "utf8"
  );

  console.log(`✅ Swipefile Hub updated! Total clones: ${total} (live: ${liveCount}, vault: ${vaultCount}, marketing_funis: ${countCat("marketing_funis")})`);
}

main().catch((err) => {
  console.error("FATAL:", err);
  process.exit(1);
});

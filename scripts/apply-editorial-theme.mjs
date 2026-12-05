import { readdir, readFile, writeFile } from "node:fs/promises";

const site = new URL("../site/", import.meta.url);
const home = await readFile(new URL("index.html", site), "utf8");
const phone = home.match(/<a class="btn btn-gold btn-phone"[^>]+>\s*(<svg[\s\S]+?<\/svg>)/)[1];
const mail = home.match(/<a class="icon-btn"[^>]+>\s*(<svg[\s\S]+?<\/svg>)/)[1];
const menu = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
const services = home.match(/<div class="service-menu-panel">([\s\S]*?)<\/div>/)[1].trim().replace(/\s*\r?\n\s*/g, "");
const layoutTag = '<link rel="stylesheet" href="/assets/editorial-layout.css?v=2"><script type="module" src="/assets/editorial-reading.js?v=2"></script>';
const intelligencePhotos = {
  "estrategia-saude-depende-de-cnpj": "estrategia-de-saude-depende-da-sobrevivencia-de-um-cnpj-ai-photo.png",
  "franquia-seguro-saude-internacional": "franquia-anual-seguro-saude-internacional-planejamento-ai-photo.png",
  "holding-familiar-e-saude": "holding-familiar-saude-estrutura-patrimonial-acesso-medico-ai-photo.png",
  "pre-existencias-seguro-saude-internacional": "pre-existencia-o-que-declarar-saude-internacional-ai-photo.png",
  "seguro-internacional-so-para-milionarios": "quanto-custa-seguro-saude-internacional-cotacao-ai-photo.png",
  "titular-falece-continuidade-familiar": "o-que-acontece-se-titular-falecer-continuidade-saude-ai-photo.png",
};
const libraryFeature = `<section class="ed-library-feature ed-dark" aria-labelledby="library-feature-title"><div class="shell ed-split"><div class="ed-copy"><div class="ed-label">Guia em destaque</div><h2 id="library-feature-title">O que muda o valor de uma cotação?</h2><p>Compare propostas para o mesmo perfil: idades, países, franquia e tipo de cobertura fazem diferença.</p><a class="btn btn-gold" href="/blog/quanto-custa-seguro-saude-internacional-cotacao/">Ler o guia <span aria-hidden="true">→</span></a></div><figure class="ed-photo ed-photo-slant"><img src="/assets/blog/quanto-custa-seguro-saude-internacional-cotacao-ai-photo.png" alt="" width="820" height="460" loading="lazy"></figure></div></section>`;
const libraryTools = `<form class="ed-library-tools" data-library-tools hidden role="search" aria-label="Buscar artigos"><label>Buscar por assunto<input name="busca" type="search" placeholder="Ex.: franquia, viagem, reembolso"></label><label>Tema<select name="tema" aria-label="Tema"><option value="">Todos os temas</option></select></label><p role="status" data-library-count></p></form>`;

for (const section of ["blog", "inteligencia"]) {
  const parent = new URL(`${section}/`, site);
  const dirs = (await readdir(parent, { withFileTypes: true })).filter((entry) => entry.isDirectory());
  const routes = dirs.map(({ name }) => `${name}/index.html`);
  if (section === "blog") routes.unshift("index.html");
  for (const route of routes) {
    const file = new URL(route, parent);
    const old = await readFile(file, "utf8");
    const links = '<a href="/">Home</a><a href="/#sobre">Sobre nós</a><a href="/#contato">Contato</a><a href="/blog/"' + (section === "blog" ? ' aria-current="page"' : "") + '>Blog</a>';
    let updated = old
      .replace(/<header class="topbar[^"]*">[\s\S]*?<\/header>/, `<header class="topbar editorial-header"><div class="shell nav"><a class="brand" href="/"><span><strong>Saúde Internacional</strong><span>by hirayama</span></span></a><nav class="nav-links" aria-label="Navegação principal">${links}<details class="service-menu"><summary>Outros serviços</summary><div class="service-menu-panel">${services}</div></details></nav><div class="editorial-nav-actions"><a class="editorial-mail" href="mailto:contato@hirayamacorretora.com.br" aria-label="Enviar e-mail">${mail}</a><a class="btn btn-gold link-quote" href="/#solicitar-cotacao">${phone}Solicite sua cotação</a><details class="editorial-menu"><summary aria-label="Menu principal">${menu}</summary><nav class="service-menu-panel" aria-label="Navegação móvel">${links}<div class="editorial-menu-services">${services}</div></nav></details></div></div></header>`)
      .replace(/(<link[^>]*href="\/assets\/(?:saude-blog|inteligencia)\.css)\?v=[^"]+/, "$1?v=editorial-20261204")
      .replace(/<span class="footer-eyebrow">Saúde Internacional<\/span>/, '<span class="footer-eyebrow">Orientação consultiva</span>')
      .replace(/<strong>Saúde Internacional<\/strong><span>by hirayama<\/span>(?=<p>)/, '<strong>Hirayama</strong><span>Consultoria em benefícios</span>');
    if (section === "inteligencia" && !updated.includes("/assets/editorial-theme.css")) {
      updated = updated.replace("</head>", '<link rel="stylesheet" href="/assets/editorial-theme.css" /></head>');
    }
    if (!updated.includes("editorial-layout.css")) updated = updated.replace("</head>", layoutTag + "</head>");
    if (section === "inteligencia") {
      const photo = intelligencePhotos[route.split("/")[0]];
      if (photo && !updated.includes('class="ed-intel-photo"')) {
        updated = updated.replace('<section class="hero"><div class="shell">', `<section class="hero ed-intel-mast"><div class="ed-intel-photo"><img src="/assets/blog/${photo}" alt="" width="760" height="540" fetchpriority="high"></div><div class="shell">`);
      }
      const footer = updated.indexOf('<footer class="footer"');
      if (footer >= 0) updated = updated.slice(0, footer) + updated.slice(footer).replace("<strong>Saúde Internacional</strong>", "<strong>Hirayama</strong>");
    } else if (route === "index.html") {
      updated = updated
        .replace(/<section class="ed-library-feature[\s\S]*?<\/section>/, "")
        .replace(/<form class="ed-library-tools"[\s\S]*?<\/form>/, "")
        .replace('<section class="shell editorial-pillars"', libraryFeature + '<section class="shell editorial-pillars"')
        .replace('<div class="posts-grid">', libraryTools + '<div class="posts-grid">');
    } else if (route !== "index.html" && !updated.includes('class="ed-article-mast"')) {
      updated = updated.replace(/(<article class="article-main">)\s*(<img class="article-cover"[^>]*>)\s*(<p class="article-image-credit">[^<]*<\/p>)?\s*(<header class="article-head">[\s\S]*?<\/header>)/,
        '$1<div class="ed-article-mast">$4<figure class="ed-article-image">$2$3</figure></div>');
    }
    if (updated.includes('class="feature-article"')) updated = updated.replace("editorial-reading.js?v=2", "editorial-reading.js?v=3");
    if (updated !== old) await writeFile(file, updated);
  }
}

await import("./apply-feature-articles.mjs");

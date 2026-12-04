import { readdir, readFile, writeFile } from "node:fs/promises";

const site = new URL("../site/", import.meta.url);
const home = await readFile(new URL("index.html", site), "utf8");
const phone = home.match(/<a class="btn btn-gold btn-phone"[^>]+>\s*(<svg[\s\S]+?<\/svg>)/)[1];
const mail = home.match(/<a class="icon-btn"[^>]+>\s*(<svg[\s\S]+?<\/svg>)/)[1];
const menu = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
const services = home.match(/<div class="service-menu-panel">([\s\S]*?)<\/div>/)[1].trim().replace(/\s*\r?\n\s*/g, "");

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
    if (updated !== old) await writeFile(file, updated);
  }
}

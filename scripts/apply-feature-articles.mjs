import { readFile, writeFile } from "node:fs/promises";
import { load } from "cheerio";

const origin = "https://www.saudeinternacional.com.br";
const site = new URL("../site/", import.meta.url);
// Fix the initial rollout so each subsequent publication keeps the new design.
const initialArticles = new Set([
  "saude-internacional-para-executivos-previsibilidade-beneficio",
  "viajar-com-remedios-de-uso-continuo-exterior",
  "saude-internacional-para-medicos-autonomia-na-decisao",
  "holding-familiar-saude-estrutura-patrimonial-acesso-medico",
  "documentos-apolice-saude-internacional-organizacao-familiar",
]);
const launch = Date.parse("2026-12-05T00:00:00-03:00");
const now = new Date(process.env.PUBLISH_NOW || Date.now());
const posts = JSON.parse(await readFile(new URL("blog/posts.json", site), "utf8"))
  .filter((post) => /^[a-z0-9-]+$/.test(post.slug) && Date.parse(post.date) <= now)
  .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
const shortDate = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit", month: "short", year: "numeric", timeZone: "America/Sao_Paulo",
});

function escape(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function localImage(path) {
  return /^\/assets\/[\w./%-]+$/.test(path) ? path : "";
}

function relatedCards(post) {
  const others = posts.filter((item) => item.slug !== post.slug);
  return [
    ...others.filter((item) => item.category === post.category),
    ...others.filter((item) => item.category !== post.category),
  ].slice(0, 3).map((item) => {
    const image = localImage(item.image);
    return '<a class="feature-related-card" href="/blog/' + item.slug + '/">' +
      (image ? '<img src="' + escape(image) + '" alt="" loading="lazy" decoding="async">' : "") +
      '<span class="feature-related-copy"><span class="feature-related-category">' + escape(item.category) +
      '</span><strong>' + escape(item.title) + '</strong><span class="feature-related-date">' +
      escape(shortDate.format(new Date(item.date))) + ' · ' + escape(item.readTime) + ' min de leitura</span></span></a>';
  }).join("");
}

for (const post of posts) {
  if (!initialArticles.has(post.slug) && Date.parse(post.date) < launch) continue;

  const file = new URL("blog/" + post.slug + "/index.html", site);
  const old = await readFile(file, "utf8");
  if (old.includes('class="feature-article"')) continue;

  const original = old.match(/<main\b[\s\S]*?<\/main>/)?.[0];
  if (!original) throw new Error("Main ausente no artigo: " + post.slug);
  const $ = load(original, null, false);
  const body = $(".article-body").first();
  const heading = $(".article-head h1").first();
  const cover = $(".article-cover").first();
  if (!body.length || !heading.length || !cover.length) {
    throw new Error("Estrutura do artigo incompatível: " + post.slug);
  }

  const title = heading.text().trim();
  const description = $(".article-head > p").first().text().trim() || post.description;
  const author = $(".article-head .author").first();
  const authorName = author.find("strong").first().text().trim() || "Saúde Internacional";
  const authorRole = author.find("span").first().text().trim();
  const authorPhoto = localImage(author.find("img").first().attr("src") || "");
  const authorAvatar = authorPhoto ? '<img src="' + escape(authorPhoto) + '" alt="" width="42" height="42" decoding="async">' : "";
  const credit = $(".article-image-credit").first();
  const canonical = origin + "/blog/" + post.slug + "/";
  const date = $(".article-meta .pill").eq(1).text().trim() || shortDate.format(new Date(post.date));
  const readTime = $(".article-meta .pill").eq(2).text().trim() || post.readTime + " min de leitura";

  const index = body.find("h2").toArray().map((node, position) => {
    const item = $(node);
    const id = item.attr("id") || "leitura-" + (position + 1);
    item.attr("id", id);
    return '<li><a href="#' + escape(id) + '">' + escape(item.text()) + '</a></li>';
  }).join("");
  const first = body.find(".article-block").first();
  first.find("p").first().addClass("feature-intro");
  first.find("p").eq(1).addClass("feature-quote");
  body.find("ul").each((_, list) => {
    const section = $(list).parent();
    if (/perguntas|checklist|antes de/i.test(section.children("h2").first().text())) $(list).addClass("feature-checklist");
  });
  const priorLinks = $(".sidebar .related-list a").toArray().map(node => {
    const link = $(node);
    const href = link.attr("href");
    const label = link.find("strong").text().trim() || link.text().trim();
    return href ? '<li><a href="' + escape(href) + '">' + escape(label) + '</a></li>' : "";
  }).join("");
  const topics = $(".article-tags").first();
  cover.attr({ fetchpriority: "high", decoding: "async" }).removeAttr("loading");
  const share = encodeURIComponent(canonical);

  const main = [
    '<main class="feature-article"><div class="feature-wrap">',
    '<nav class="feature-crumbs" aria-label="Caminho da página"><a href="/">Início</a><span aria-hidden="true">›</span><a href="/blog/">Blog</a><span aria-hidden="true">›</span><span aria-current="page">' + escape(title) + '</span></nav>',
    '<article><div class="ed-article-mast feature-mast"><header class="article-head">',
    '<span class="feature-category">' + escape(post.category) + '</span><h1>' + escape(title) + '</h1><p>' + escape(description) + '</p>',
    '<div class="feature-meta"><div class="author">' + authorAvatar + '<div class="author-info"><strong>' + escape(authorName) + '</strong>' +
      (authorRole ? '<span>' + escape(authorRole) + '</span>' : '') + '</div></div><span class="feature-meta-item"><time datetime="' + escape(post.date) + '">' + escape(date) + '</time></span><span class="feature-meta-item">' + escape(readTime) + '</span></div>',
    '</header><figure class="ed-article-image">' + $.html(cover) + (credit.length ? $.html(credit) : "") + '</figure></div>',
    '<div class="feature-grid"><div class="article-body feature-copy">' + body.html() +
      (priorLinks ? '<details class="feature-source-links"><summary>Leitura complementar</summary><ul>' + priorLinks + '</ul></details>' : '') +
      (topics.length ? $.html(topics) : '') + '</div>',
    '<aside class="feature-sidebar">',
    (index ? '<nav class="feature-card feature-index" aria-label="Índice do artigo"><h2>Índice do artigo</h2><ol>' + index + '</ol></nav>' : ''),
    '<section class="feature-card feature-cta"><h2>Precisa de orientação?</h2><p>Converse sobre suas necessidades de cobertura e avalie as opções para o seu perfil.</p><a class="btn btn-gold" href="/#solicitar-cotacao">Solicite sua cotação <span aria-hidden="true">→</span></a></section>',
    '<section class="feature-card feature-author"><h2>Sobre a autoria</h2><div class="author">' + authorAvatar + '<div class="author-info"><strong>' + escape(authorName) +
      '</strong>' + (authorRole ? '<span>' + escape(authorRole) + '</span>' : '') + '</div></div></section>',
    '<section class="feature-card feature-share"><h2>Compartilhe este artigo</h2><ul class="feature-share-links"><li><a href="https://www.linkedin.com/sharing/share-offsite/?url=' + share + '" target="_blank" rel="noopener noreferrer">LinkedIn</a></li><li><a href="https://wa.me/?text=' + share + '" target="_blank" rel="noopener noreferrer">WhatsApp</a></li><li><button type="button" data-feature-copy hidden>Copiar link</button></li></ul></section>',
    '</aside></div></article>',
    '<section class="feature-related" aria-labelledby="feature-related-title"><div class="feature-related-head"><h2 id="feature-related-title">Artigos relacionados</h2><a href="/blog/">Ver todos os artigos <span aria-hidden="true">→</span></a></div><div class="feature-related-grid">' + relatedCards(post) + '</div></section>',
    '</div></main>',
  ].join("\n");
  const updated = old.replace(original, () => main).replace("editorial-reading.js?v=2", "editorial-reading.js?v=3").replace("</head>",
    '<link rel="stylesheet" href="/assets/article-feature.css?v=1"></head>');
  await writeFile(file, updated);
}

import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { load } from "cheerio";
import { editorial } from "./feature-article-content.mjs";

const origin = "https://www.saudeinternacional.com.br";
const site = new URL("../site/", import.meta.url);
// Fix the initial rollout so each subsequent publication keeps the new design.
const initialArticles = new Set(Object.keys(editorial));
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

function editorialImage(slug, variant) {
  const path = "/assets/blog/editorial-v2/" + slug + "-" + variant + ".webp";
  return existsSync(new URL(path.slice(1), site)) ? path : "";
}

const ptSentences = new Intl.Segmenter("pt-BR", { granularity: "sentence" });

function extractDecisions($, body) {
  return body.find(".article-block").toArray().flatMap((node) => {
    const section = $(node);
    const heading = section.children("h2").first().text().trim();
    if (!heading || /fontes|perguntas|checklist|referências/i.test(heading)) return [];
    const paragraph = section.children("p").first().text().trim();
    const summary = ptSentences.segment(paragraph)[Symbol.iterator]().next().value?.segment.trim();
    return summary && summary.length <= 215 ? [[heading, summary]] : [];
  }).slice(0, 3);
}

function decorateBody($, body, post, details) {
  const sections = body.find(".article-block");
  const first = sections.first();
  const intro = first.children("p").first();
  const highlight = first.children("p").eq(1);
  if (intro.length && first.parent()[0] === body[0]) first.before(intro.addClass("feature-intro"));
  if (highlight.text().trim().length <= 285) highlight.addClass("feature-quote");

  const preferredSplit = sections.filter((_, node) =>
    $(node).children("h2").first().text().trim() === details?.splitAt).first();
  const split = preferredSplit.length ? preferredSplit : sections.eq(2);
  const image = editorialImage(post.slug, "body");
  const splitParagraphs = split.children("p");
  if (image && splitParagraphs.length) {
    const alt = details?.bodyAlt || "Imagem ilustrativa sobre " + post.title;
    const panel = $('<div class="feature-body-split"></div>');
    panel.append('<figure><img src="' + escape(image) + '" alt="' + escape(alt) +
      '" loading="lazy" decoding="async"></figure>');
    const copy = $('<div class="feature-body-split-copy"></div>');
    splitParagraphs.first().before(panel);
    panel.append(copy.append(splitParagraphs));
  }

  const decisions = details?.decisions || extractDecisions($, body);
  if (decisions.length === 3) {
    const cards = decisions.map(([title, description]) => '<article class="feature-decision">' +
      '<h3>' + escape(title) + '</h3><p>' + escape(description) + '</p></article>').join("");
    const block = '<section class="article-block feature-decisions"><h2 id="pontos-de-decisao">' +
      'O que considerar na sua decisão</h2><div class="feature-decision-grid">' + cards + '</div></section>';
    if (split.length) split.before(block);
    else body.append(block);
  }

  if (details?.checklist) {
    const entries = details.checklist.map((item) => "<li>" + escape(item) + "</li>").join("");
    const block = '<section class="article-block"><h2 id="checklist-da-cotacao">Antes de seguir</h2>' +
      '<ul class="feature-checklist">' + entries + '</ul></section>';
    const sources = sections.filter((_, node) =>
      /^fontes/i.test($(node).children("h2").first().text().trim())).first();
    if (sources.length) sources.before(block);
    else body.append(block);
  }

  body.find("ul").each((_, list) => {
    const section = $(list).parent();
    if (/perguntas|checklist|antes de/i.test(section.children("h2").first().text())) $(list).addClass("feature-checklist");
  });
}

function relatedCards(post) {
  const others = posts.filter((item) => item.slug !== post.slug);
  return [
    ...others.filter((item) => item.category === post.category),
    ...others.filter((item) => item.category !== post.category),
  ].slice(0, 3).map((item) => {
    const image = editorialImage(item.slug, "cover") || localImage(item.image);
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

  // Keep the previous reading anchors when new sections are added.
  body.find("h2").each((position, node) => {
    const anchor = $(node);
    if (!anchor.attr("id")) anchor.attr("id", "leitura-" + (position + 1));
  });
  const details = editorial[post.slug];
  decorateBody($, body, post, details);
  const index = body.find("h2").toArray().map((node) => {
    const item = $(node);
    return '<li><a href="#' + escape(item.attr("id")) + '">' + escape(item.text()) + '</a></li>';
  }).join("");
  const priorLinks = $(".sidebar .related-list a").toArray().map(node => {
    const link = $(node);
    const href = link.attr("href");
    const label = link.find("strong").text().trim() || link.text().trim();
    return href ? '<li><a href="' + escape(href) + '">' + escape(label) + '</a></li>' : "";
  }).join("");
  const topics = $(".article-tags").first();
  const previousCover = localImage(cover.attr("src") || "");
  const customCover = editorialImage(post.slug, "cover");
  if (customCover) {
    cover.attr({ src: customCover, alt: details?.coverAlt || cover.attr("alt") || title })
      .removeAttr("srcset sizes width height");
  }
  cover.attr({ fetchpriority: "high", decoding: "async" }).removeAttr("loading");
  const share = encodeURIComponent(canonical);

  const main = [
    '<main class="feature-article" data-layout-version="2"><div class="feature-wrap">',
    '<nav class="feature-crumbs" aria-label="Caminho da página"><a href="/">Início</a><span aria-hidden="true">›</span><a href="/blog/">Blog</a><span aria-hidden="true">›</span><span aria-current="page">' + escape(title) + '</span></nav>',
    '<article><div class="ed-article-mast feature-mast"><header class="article-head">',
    '<span class="feature-category">' + escape(post.category) + '</span><h1>' + escape(title) + '</h1><p>' + escape(description) + '</p>',
    '<div class="feature-meta"><div class="author">' + authorAvatar + '<div class="author-info"><strong>' + escape(authorName) + '</strong>' +
      (authorRole ? '<span>' + escape(authorRole) + '</span>' : '') + '</div></div><span class="feature-meta-item"><time datetime="' + escape(post.date) + '">' + escape(date) + '</time></span><span class="feature-meta-item">' + escape(readTime) + '</span></div>',
    '</header><figure class="ed-article-image">' + $.html(cover) + (credit.length && !customCover ? $.html(credit) : "") + '</figure></div>',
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
  let updated = old.replace(original, () => main)
    .replace("editorial-reading.js?v=2", "editorial-reading.js?v=3")
    .replace("</head>", '<link rel="stylesheet" href="/assets/article-feature.css?v=2"></head>');
  if (customCover && previousCover) {
    updated = updated.replace(/<head\b[\s\S]*?<\/head>/, (head) => head.replaceAll(previousCover, customCover));
  }
  await writeFile(file, updated);
}

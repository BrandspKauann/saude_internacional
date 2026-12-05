const normalize = (value) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

const filters = document.querySelector("[data-library-tools]");
if (filters) {
  const list = document.querySelector(".posts-grid");
  const entries = [...list.querySelectorAll(".post-card")].map((card) => ({
    card, topic: card.querySelector("a > span")?.textContent.trim() || "",
    text: normalize(card.textContent),
  }));
  const { busca, tema } = filters.elements;
  for (const topic of [...new Set(entries.map(({ topic }) => topic).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"))) {
    tema.add(new Option(topic, topic));
  }
  const status = filters.querySelector("[data-library-count]");
  const update = () => {
    const terms = normalize(busca.value).split(/\s+/);
    let count = 0;
    for (const { card, topic, text } of entries) {
      card.hidden = (tema.value !== "" && tema.value !== topic) || !terms.every((term) => text.includes(term));
      count += !card.hidden;
    }
    status.textContent = count === 0 ? "Nenhum artigo encontrado." : `${count} ${count === 1 ? "artigo" : "artigos"}`;
  };
  filters.addEventListener("submit", (event) => event.preventDefault());
  busca.addEventListener("input", update);
  tema.addEventListener("change", update);
  filters.hidden = false;
  update();
}

const articleBody = document.querySelector(".article-body, article.content");
const headings = articleBody ? [...articleBody.querySelectorAll("h2")] : [];
if (headings.length > 1 && !articleBody.classList.contains("feature-copy")) {
  const toc = document.createElement("details");
  toc.className = "ed-toc";
  toc.open = true;
  const summary = document.createElement("summary");
  summary.textContent = "Neste artigo";
  const list = document.createElement("ol");
  headings.forEach((heading, index) => {
    if (!heading.id) heading.id = `leitura-${index + 1}`;
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = `#${heading.id}`;
    link.textContent = heading.textContent;
    item.append(link);
    list.append(item);
  });
  toc.append(summary, list);
  if (articleBody.matches(".article-body")) {
    const layout = document.createElement("div");
    layout.className = "ed-reading-grid";
    articleBody.before(layout);
    layout.append(toc, articleBody);
  } else {
    articleBody.prepend(toc);
  }
}

const copyLink = document.querySelector("[data-feature-copy]");
if (copyLink && navigator.clipboard) {
  copyLink.hidden = false;
  copyLink.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(document.querySelector('link[rel="canonical"]')?.href || location.href);
      copyLink.textContent = "Link copiado";
    } catch {
      copyLink.textContent = "Copie pela barra de endereço";
    }
  });
}

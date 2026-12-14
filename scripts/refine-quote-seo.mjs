import fs from 'node:fs/promises';
const root=new URL('../',import.meta.url),slug='quanto-custa-seguro-saude-internacional-cotacao',origin='https://www.saudeinternacional.com.br',title='Cotação de seguro saúde internacional: compare antes de decidir',description='Entenda o que muda o preço do seguro saúde internacional. Compare residência, cobertura e franquia e solicite uma análise para seu perfil.';
const updatedAt = '2026-12-14';
const underwritingSlug = 'analise-de-aceitacao-underwriting-saude-internacional';
const quoteInputs = `<section class="article-block" id="dados-para-cotacao">
  <h2>O que informar para receber sua cotação</h2>
  <p>Indique se a cotação é individual, familiar ou empresarial. Tenha em mãos as idades dos participantes ou, se for para uma empresa, a quantidade de funcionários. Para a conversa sobre a proposta, indique o país de residência, onde você precisa de atendimento e o que espera de rede e franquia.</p>
  <p><a class="btn btn-gold" href="/#solicitar-cotacao">Solicitar orçamento de seguro saúde internacional</a></p>
</section>`;
const underwritingPricingLink = `<section class="article-block" id="cotacao-preco-contexto">
  <h2>Da análise de aceitação ao orçamento</h2>
  <p>Ao comparar propostas para o mesmo perfil, peça que a seguradora registre as condições de aceitação junto com os valores, a franquia e a cobertura. Veja <a href="/blog/${slug}/">quais informações ajudam a comparar uma cotação de seguro saúde internacional</a>.</p>
</section>`;

function setArticleModified(html, changes = {}) {
  return html.replace(/(<script[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g, (tag, start, body, end) => {
    try {
      const schema = JSON.parse(body);
      if (!['Article', 'BlogPosting'].includes(schema?.['@type'])) return tag;
      Object.assign(schema, changes, { dateModified: updatedAt });
      return start + JSON.stringify(schema) + end;
    } catch {
      return tag;
    }
  });
}

const file=new URL('site/blog/'+slug+'/index.html',root);let html=await fs.readFile(file,'utf8');
html=html.replace(/<title>[\s\S]*?<\/title>/,'<title>'+title+'</title>').replace(/(<meta[^>]*name="description"[^>]*content=")[^"]*/,'$1'+description).replace(/(<meta[^>]*property="og:title"[^>]*content=")[^"]*/,'$1'+title).replace(/(<meta[^>]*property="og:description"[^>]*content=")[^"]*/,'$1'+description).replace(/<h1[^>]*>[\s\S]*?<\/h1>/,'<h1>'+title+'</h1>');
const marker='id="comparacao-cotacao"';if(!html.includes(marker))html=html.replace('<section class="article-block">','<section class="article-block" id="comparacao-cotacao"><h2>Compare propostas para o mesmo perfil</h2><p>Uma cotação só é comparável quando considera as mesmas pessoas, residência e território de utilização. Antes de escolher pela mensalidade, peça que a proposta identifique franquia, benefícios, limites e condições de aceitação.</p><p>Imagine duas propostas: uma inclui determinado território e outra o exclui. Mesmo que o preço seja parecido, elas respondem a necessidades diferentes. Esse é um exemplo hipotético, sem valores ou promessa de cobertura.</p><p>A Allianz Care informa que idade, residência, composição do grupo e nível de cobertura podem influenciar o preço de seus planos. O exemplo de uma seguradora não substitui a avaliação das condições de cada produto.</p><p><a href="https://www.allianzcare.com/en/personal-international-health-insurance/frequently-asked-questions.html" target="_blank" rel="noreferrer">Consulte a orientação oficial da Allianz Care sobre cotação.</a></p></section><section class="article-block">');
// Use the existing home route rather than assuming a modal anchor.
html=html.replaceAll('href="/#cotacao"','href="/"');
html = html.replace('<p><a href="/">Converse com a Saúde Internacional sobre seu perfil</a></p>', '');
if (!html.includes('id="dados-para-cotacao"')) {
  const firstSection = '<section class="article-block" id="comparacao-cotacao">';
  html = html.replace(firstSection, quoteInputs + firstSection);
}
html = setArticleModified(html, { headline: title, description });
await fs.writeFile(file,html);const metaFile=new URL('site/blog/posts.json',root),posts=JSON.parse(await fs.readFile(metaFile,'utf8'));const p=posts.find(x=>x.slug===slug);if(p){p.title=title;p.description=description;}await fs.writeFile(metaFile,JSON.stringify(posts,null,2)+'\n');
const mapFile=new URL('site/sitemap.xml',root);let map=await fs.readFile(mapFile,'utf8');map=map.replace(new RegExp('(<url><loc>'+origin+'/'+ 'blog/'+slug+'/</loc>)(?:<lastmod>[^<]*</lastmod>)?'), '$1<lastmod>' + updatedAt + '</lastmod>');
// Contextual links from two existing supporting articles.
for(const name of ['franquia-reembolso-seguro-saude-internacional','seguro-saude-internacional-com-ou-sem-eua']){const f=new URL('site/blog/'+name+'/index.html',root);let s=await fs.readFile(f,'utf8');if(!s.includes('id="cotacao-relacionada"')){s=s.replace('</article>','<section class="article-block" id="cotacao-relacionada"><h2>Leve estes critérios para sua cotação</h2><p><a href="/blog/'+slug+'/">Compare propostas de seguro saúde internacional para o mesmo perfil, território e franquia.</a></p></section></article>');await fs.writeFile(f,s);}}
console.log('Quote guide and contextual links updated');

let page=await fs.readFile(file,'utf8');page=page.replace(/(<meta[^>]*name="twitter:title"[^>]*content=")[^"]*/,'$1'+title).replace(/(<meta[^>]*name="twitter:description"[^>]*content=")[^"]*/,'$1'+description).replaceAll('Quanto custa um seguro saúde internacional? O que muda sua cotação',title).replaceAll('{"@type":"Person","name":"Ewerton Hirayama"}','{"@type":"Organization","name":"Saúde Internacional"}');await fs.writeFile(file,page);
const listing=new URL('site/blog/index.html',root);let list=await fs.readFile(listing,'utf8');list=list.replaceAll('Quanto custa um seguro saúde internacional? O que muda sua cotação',title);await fs.writeFile(listing,list);
let updatedMap=map;for(const name of ['franquia-reembolso-seguro-saude-internacional','seguro-saude-internacional-com-ou-sem-eua']){updatedMap=updatedMap.replace(new RegExp('(<url><loc>'+origin+'/blog/'+name+'/</loc>)(?:<lastmod>[^<]*</lastmod>)?'),'$1<lastmod>2026-11-21</lastmod>');}

let finalPage=await fs.readFile(file,"utf8");finalPage=finalPage.replace(/<div class="author">[\s\S]*?<\/div><\/div><button/, '<div class="author"><div><strong>Saúde Internacional</strong><span>Conteúdo editorial</span></div></div><button');await fs.writeFile(file,finalPage);

const underwritingFile = new URL('site/blog/' + underwritingSlug + '/index.html', root);
const underwritingHtml = await fs.readFile(underwritingFile, 'utf8');
const faqStart = '<section class="article-block"><h2>Perguntas frequentes</h2>';
const linkedUnderwritingHtml = underwritingHtml.includes('id="cotacao-preco-contexto"')
  ? underwritingHtml
  : underwritingHtml.replace(faqStart, underwritingPricingLink + faqStart);
await fs.writeFile(underwritingFile, setArticleModified(linkedUnderwritingHtml));

const underwritingLoc = `<url><loc>${origin}/blog/${underwritingSlug}/</loc>`;
const underwritingEntry = updatedMap.replace(/(<url><loc>[^<]+<\/loc>)(?:<lastmod>[^<]*<\/lastmod>)?/g, (entry, loc) =>
  loc === underwritingLoc ? loc + `<lastmod>${updatedAt}</lastmod>` : entry
);
await fs.writeFile(mapFile, underwritingEntry);

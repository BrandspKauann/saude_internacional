import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const copy = JSON.parse(fs.readFileSync(new URL('./search-copy.json', import.meta.url), 'utf8'));
const searchUpdatedAt = '2026-12-14';
const esc = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
export function applySearch(root) {
  const sitemap = path.join(root,'sitemap.xml');
  let xml = fs.readFileSync(sitemap,'utf8');
  const active = new Set([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>decodeURI(new URL(m[1]).pathname)));
  for (const [route, {title, description, heading}] of Object.entries(copy)) {
    if (!active.has(route)) continue;
    const file = path.join(root,route,'index.html');
    const h1 = heading || title.split(' | ')[0];
    let html = fs.readFileSync(file,'utf8');
    html = html.replace(/<title>[^<]*<\/title>/i, '<title>'+esc(title)+'</title>')
      .replace(/<meta\s+[^>]+>/gi, tag => {
        const key = tag.match(/(?:name|property)="((?:og:|twitter:)?(?:title|description))"/i)?.[1];
        return key ? tag.replace(/content="[^"]*"/,'content="'+esc(key.endsWith('title')?title:description)+'"') : tag;
      })
      .replace(/(<h1\b[^>]*>)[\s\S]*?<\/h1>/i, '$1'+h1+'</h1>')
      .replace(/(<\/h1>\s*<p\b[^>]*>)(?:[^<]|<\/?strong>)*<\/p>/i, '$1'+description+'</p>')
      .replace(/(<script[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g, (all,start,raw,end)=>{
        const data = JSON.parse(raw);
        for (const node of data['@graph'] || (Array.isArray(data)?data:[data])) {
          if (['BlogPosting','Article','NewsArticle'].includes(node['@type'])) {
            node.headline=h1.replace(/<[^>]*>/g,'');
            node.description=description;
            // Reapplying the search copy must not backdate a later publication or revision.
            node.dateModified = [node.datePublished, node.dateModified].reduce(
              (latest, date) => Date.parse(date) > Date.parse(latest) ? date : latest,
              searchUpdatedAt
            );
          }
          if(node['@type']==='WebPage') {node.name=title;node.description=description;}
        }
        return start+JSON.stringify(data).replaceAll('<','\\u003c')+end;
      });
    if(!html.includes('<title>'+esc(title)+'</title>') || !html.includes('content="'+esc(description)+'"')) throw Error(route);
    if (!html.includes('/behavior-v1.js')) html=html.replace('</head>','<script defer src="/behavior-v1.js"></script></head>');
    fs.writeFileSync(file,html);
  }
  xml=xml.replace(/<url>[\s\S]*?<\/url>/g,block=>{
    const loc=block.match(/<loc>(.*?)<\/loc>/)?.[1];
    if(!loc || !copy[decodeURI(new URL(loc).pathname)]) return block;
    const stamp='<lastmod>'+searchUpdatedAt+'</lastmod>';
    return block.includes('<lastmod>')?block.replace(/<lastmod>([^<]+)<\/lastmod>/, (old,d)=>d.slice(0,10)>=searchUpdatedAt?old:stamp):block.replace('</loc>','</loc>'+stamp);
  });
  fs.writeFileSync(sitemap,xml);
}

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { load } from 'cheerio';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const catalog = JSON.parse(read('site/blog/posts.json'));
const schedule = JSON.parse(read('content/scheduled-posts.json'));
// Production deployment 6749254834, commit 91328084, ready 2026-09-30T01:24:33Z.
const releasedAt = '2026-09-29T22:24:33-03:00';
const batch = new Set(schedule.filter(post => post.status === 'published'
  && post.publishedAt?.startsWith('2026-09-30T')
  && post.publishAt >= '2026-10-01' && post.publishAt < '2027-03-12'
).map(post => post.slug));

test('September release uses the actual publication date without moving the planned dates', () => {
  assert.equal(batch.size, 24);
  for (const slug of batch) {
    assert.equal(catalog.find(post => post.slug === slug)?.date, releasedAt, slug);
    const $ = load(read('site/blog/' + slug + '/index.html'));
    const time = $('.article-head time');
    const date = time.length ? time : $('.article-meta .pill').eq(1);
    if (time.length) assert.equal(time.attr('datetime'), releasedAt, slug);
    assert.equal(date.text().trim(), '29 de setembro de 2026', slug);
  }
});

test('publication metadata and related cards agree with the catalog', () => {
  const shortDate = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit', month: 'short', year: 'numeric', timeZone: 'America/Sao_Paulo',
  });
  const dates = new Map(catalog.map(post => ['/blog/' + post.slug + '/', post.date]));
  for (const { slug, date } of catalog) {
    const $ = load(read('site/blog/' + slug + '/index.html'));
    const article = $('script[type="application/ld+json"]').toArray()
      .map(node => JSON.parse($(node).text()))
      .flatMap(data => data['@graph'] ?? data)
      .find(node => ['Article', 'BlogPosting', 'NewsArticle'].includes(node['@type']));
    assert.equal(article?.datePublished, date, slug);
    assert.ok(Date.parse(article.dateModified) >= Date.parse(date), slug);
    $('.feature-related-card').each((_, card) => {
      const related = dates.get($(card).attr('href'));
      const shown = $(card).find('.feature-related-date').text().split(' · ')[0];
      assert.equal(shown, shortDate.format(new Date(related)), slug);
    });
  }
});

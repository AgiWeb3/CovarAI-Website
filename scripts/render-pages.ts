import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { canonicalOrigin, languages, pages, routeContent, routePath } from '../src/utils/routes';
import { industryCopy } from '../src/utils/industries';
import type { IndustryScenarioId } from '../src/types';

const output = path.resolve('dist');
const index = await readFile(path.join(output, 'index.html'), 'utf8');
const styles = [...index.matchAll(/<link\b[^>]*>/g)]
  .map((match) => match[0])
  .filter((tag) => /\brel=["']stylesheet["']/.test(tag))
  .join('\n');
const entryScript = index.match(/<script type="module"[^>]*><\/script>/)?.[0];
const aosScript = index.match(/<script src="https:\/\/unpkg\.com\/aos@[^"]+\/dist\/aos\.js"><\/script>/)?.[0];
if (!entryScript || !aosScript) throw new Error('Vite entry or AOS script is missing from the built HTML.');
const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const urls: string[] = [];

for (const page of pages) {
  for (const lang of languages) {
    const route = { page, lang };
    const url = `${canonicalOrigin}${routePath(route)}`;
    const { title, description } = routeContent(route);
    const industry = page.startsWith('solutions/') ? page.slice('solutions/'.length) as IndustryScenarioId : null;
    const details = industry ? industryCopy[industry][lang] : null;
    const additionalContent = details
      ? `<section><h2>${escape(details.heading)}</h2><ul>${details.examples.map((example) => `<li>${escape(example)}</li>`).join('')}</ul><h2>${escape(details.reviewHeading)}</h2><p>${escape(details.review)}</p></section>`
      : '';
    const alternates = languages.map((alternative) =>
      `<link rel="alternate" hreflang="${alternative === 'zh-CN' ? 'zh-Hans' : alternative === 'zh-TW' ? 'zh-Hant' : 'en'}" href="${canonicalOrigin}${routePath({ page, lang: alternative })}">`,
    ).join('\n');
    const html = `<!doctype html>
<html lang="${lang}" class="dark scroll-smooth"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title><meta name="description" content="${escape(description)}">
<link rel="canonical" href="${url}">${alternates}
<link rel="alternate" hreflang="x-default" href="${canonicalOrigin}${routePath({ page, lang: 'en' })}">
<meta property="og:type" content="website"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary"><link rel="icon" href="/favicon.svg">
<script id="page-structured-data" type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebPage', name: title, description, url, inLanguage: lang }).replace(/</g, '\\u003c')}</script>
${styles}
${aosScript}
${entryScript}</head><body style="background:#040e08;color:#f2f5f3">
<div id="root"><main><h1>${escape(title)}</h1><p>${escape(description)}</p>${additionalContent}<p><a href="mailto:contact@covarai.com">contact@covarai.com</a></p></main></div>
</body></html>`;
    const directory = path.join(output, routePath(route));
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, 'index.html'), html);
    urls.push(url);
  }
}
await writeFile(path.join(output, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}\n</urlset>\n`);
await writeFile(path.join(output, 'index.html'), await readFile(path.join(output, 'zh-cn', 'index.html'), 'utf8'));
console.log(`Generated ${urls.length} localized pages and sitemap.`);

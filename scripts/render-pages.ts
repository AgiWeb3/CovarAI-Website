import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { canonicalOrigin, languages, pages, routeContent, routePath, pageStructuredData, type SiteRoute } from '../src/utils/routes';
import { BusinessHero } from '../src/components/BusinessHero';
import { HomeSections } from '../src/components/HomeSections';
import { ProductsTechView } from '../src/components/ProductsTechView';
import { ExecutiveHub } from '../src/components/ExecutiveHub';
import { SecurityHub } from '../src/components/SecurityHub';
import { DeveloperHub } from '../src/components/DeveloperHub';
import { IndustryLanding } from '../src/components/IndustryLanding';
import { Navbar } from '../src/components/Navbar';
import { SiteFooter } from '../src/components/SiteSections';
import { MobileQuickDrawer } from '../src/components/MobileQuickDrawer';

const output = path.resolve('dist');
const index = await readFile(path.join(output, 'index.html'), 'utf8');
const styles = [...index.matchAll(/<link\b[^>]*>/g)].map(match => match[0]).filter(tag => /\brel=["']stylesheet["']/.test(tag)).join('\n');
const entryScript = index.match(/<script type="module"[^>]*><\/script>/)?.[0];
if (!entryScript) throw new Error('Vite entry script is missing from the built HTML.');
const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const noop = () => {};
const urls: string[] = [];

function content(route: SiteRoute) {
  const props = { lang: route.lang, onBackToHome: noop, onRequestDemo: noop };
  switch (route.page) {
    case 'home': return React.createElement(React.Fragment, null,
      React.createElement(BusinessHero, { lang: route.lang, onRequestDemo: noop, onSelectIndustry: noop, onSwitchToProducts: noop }),
      React.createElement(HomeSections, { lang: route.lang, onRequestDemo: noop }));
    case 'products': return React.createElement(ProductsTechView, props);
    case 'executive': return React.createElement(ExecutiveHub, props);
    case 'security': return React.createElement(SecurityHub, props);
    case 'developer': return React.createElement(DeveloperHub, props);
    case 'solutions/legal': return React.createElement(IndustryLanding, { lang: route.lang, industry: 'legal', onRequestDemo: noop });
    case 'solutions/healthcare': return React.createElement(IndustryLanding, { lang: route.lang, industry: 'healthcare', onRequestDemo: noop });
    case 'solutions/finance': return React.createElement(IndustryLanding, { lang: route.lang, industry: 'finance', onRequestDemo: noop });
  }
}

for (const page of pages) for (const lang of languages) {
  const route = { page, lang };
  const url = `${canonicalOrigin}${routePath(route)}`;
  const { title, description } = routeContent(route);
  const activeView = page === 'executive' || page === 'security' || page === 'developer' || page === 'products' ? page : 'home';
  const body = renderToStaticMarkup(React.createElement('div', { className: 'min-h-screen pb-[calc(6rem+env(safe-area-inset-bottom))] bg-[#040e08] text-[#f2f5f3] font-sans antialiased' },
    React.createElement(Navbar, { lang, page, activeView, onLanguageChange: noop, onRequestDemo: noop, onViewChange: noop, onSelectIndustry: noop }),
    React.createElement('main', null, content(route)),
    React.createElement(SiteFooter, { lang }),
    React.createElement(MobileQuickDrawer, { lang, page, onRequestDemo: noop })));
  const alternates = languages.map(alternative =>
    `<link rel="alternate" hreflang="${alternative === 'zh-CN' ? 'zh-Hans' : alternative === 'zh-TW' ? 'zh-Hant' : 'en'}" href="${canonicalOrigin}${routePath({ page, lang: alternative })}">`).join('\n');
  const html = `<!doctype html>
<html lang="${lang}" class="dark scroll-smooth"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title><meta name="description" content="${escape(description)}">
<link rel="canonical" href="${url}">${alternates}
<link rel="alternate" hreflang="x-default" href="${canonicalOrigin}${routePath({ page, lang: 'en' })}">
<meta property="og:type" content="website"><meta property="og:site_name" content="CovarAI">
<meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${canonicalOrigin}/og-cover.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${escape(title)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(description)}"><meta name="twitter:image" content="${canonicalOrigin}/og-cover.png">
<link rel="icon" href="/favicon.svg"><link rel="alternate" type="text/markdown" href="/llms.txt" title="CovarAI">
<script id="page-structured-data" type="application/ld+json">${JSON.stringify(pageStructuredData(route)).replace(/</g, '\\u003c')}</script>
${styles}
${entryScript}</head><body style="background:#040e08;color:#f2f5f3"><div id="root">${body}</div></body></html>`;
  const directory = path.join(output, routePath(route));
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, 'index.html'), html);
  urls.push(url);
}
await writeFile(path.join(output, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(url => `  <url><loc>${url}</loc></url>`).join('\n')}\n</urlset>\n`);
await writeFile(path.join(output, 'index.html'), await readFile(path.join(output, 'zh-cn', 'index.html'), 'utf8'));
console.log(`Generated ${urls.length} fully rendered localized pages and sitemap.`);

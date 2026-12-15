import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import express from 'express';
import type { Server } from 'node:http';
import path from 'node:path';
import { createFrontendRouter } from '../../server/frontend';
import { createServer } from 'vite';
import { languages, pages, routePath } from '../../src/utils/routes';
import { governanceSources, homeCopy } from '../../src/utils/home';
import { industryCopy } from '../../src/utils/industries';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ExecutiveHub } from '../../src/components/ExecutiveHub';
import { SecurityHub } from '../../src/components/SecurityHub';
import { DeveloperHub } from '../../src/components/DeveloperHub';
import { ProductsTechView } from '../../src/components/ProductsTechView';
import { IndustryLanding } from '../../src/components/IndustryLanding';
import { Navbar } from '../../src/components/Navbar';
import { MobileQuickDrawer } from '../../src/components/MobileQuickDrawer';
import { DemoModal } from '../../src/components/DemoModal';
import { siteCopy } from '../../src/utils/site';
import { productDetails, productNames } from '../../src/utils/products';
import { industryStories } from '../../src/utils/industries';
import { comparisonCategories, comparisonCopy } from '../../src/utils/comparison';
import { tcoCopy } from '../../src/components/TcoRoiCalculator';
import { onionCopy } from '../../src/components/OnionArchitecture';
import { deploymentCopy, deploymentModes } from '../../src/utils/deployment';
import { integrationExamples, integrationLanguages } from '../../src/utils/quickstart';

const unwantedPublicCopy = /评估示意|評估示意|Evaluation illustration|待验证：|待驗證：|Validate Auto-Execute|评测结果仅适用于|評測結果僅適用於|Results apply only to the agreed|适用边界：|適用邊界：|not a product certification standard|不代表已交付|not claims of delivered|实际功能、部署要求|實際功能、部署要求|Capabilities, deployment requirements|On a 1:1 linear scale|若按真[实實] 1:1|Based on actual|基[于於] \d+ 卡[专專]用集群|Updating|完善中|Coming Soon|待发布|待發布|CovarAI complies with Zero-Knowledge Proofs|CovarAI 遵循零知[识識]证明/i;
const competitorPromotion = /\b(?:Prisma AIRS|Palo Alto Networks|Check Point AI Guardrails|Lakera|Limina|Private AI|NVIDIA Confidential Computing)\b|paloaltonetworks\.com|docs\.lakera\.ai|docs\.private-ai\.com|docs\.nvidia\.com\/confidential-computing/i;

test('localized homepage HTML contains the real evaluation journey before JavaScript runs', async () => {
  for (const lang of languages) {
    const html = await readFile(`dist${routePath({ lang, page: 'home' })}index.html`, 'utf8');
    const text = html.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
    const copy = homeCopy[lang];
    for (const phrase of [copy.hero.title, copy.hero.emphasis, copy.scope.title, copy.industries.title,
      copy.governance.title, copy.governance.description,
      copy.evaluation.title, copy.faq.title, copy.contact.title, ...copy.faq.items.map(item => item.answer)]) {
      assert.ok(text.includes(phrase), `${lang}: missing rendered homepage content`);
    }
    assert.doesNotMatch(text, unwantedPublicCopy, `${lang}: removed footnotes must not reappear in static homepage HTML`);
    assert.doesNotMatch(text, competitorPromotion, `${lang}: competitor products and outbound links must not appear on the public homepage`);
    const hero = text.match(/<h1[\s\S]*?<\/h1>/)?.[0];
    assert.ok(hero);
    assert.match(hero, /机密推理|機密推理|Confidential inference/, `${lang}: the core positioning must lead the page`);
    const flow = text.match(/<aside[^>]*aria-labelledby="home-flow-title"[\s\S]*?<\/aside>/)?.[0];
    assert.ok(flow, `${lang}: the inference diagram must render before JavaScript`);
    for (const phrase of [copy.hero.flow.title, copy.hero.flow.dataDomain, copy.hero.flow.executionDomain,
      copy.hero.flow.dataBoundary, copy.hero.flow.executionBoundary,
      ...copy.hero.flow.steps.flatMap(step => [step.title, step.description])]) {
      assert.ok(flow.includes(phrase), `${lang}: missing inference stage or protection boundary`);
    }
    assert.equal((flow.match(/aria-controls="home-flow-step-/g) || []).length, 3);
    assert.match(flow, /aria-pressed="true" aria-controls="home-flow-step-0"/);
    assert.doesNotMatch(flow, /0 CHARS|100%|毫秒|毫秒級|native accuracy|乱码|亂碼/);
    assert.doesNotMatch(text, /一次 AI 调用，需要厘清三道边界|一次 AI 呼叫，需要釐清三道邊界|Three boundaries to review in every AI request/);
    const metadata = text.match(/<head>[\s\S]*?<\/head>/)?.[0];
    assert.ok(metadata);
    assert.doesNotMatch(metadata, /\bMAS\b|\bSAFR\b|\bIMDA\b/, `${lang}: metadata must describe CovarAI rather than external frameworks`);
    assert.ok(text.includes(copy.scope.tag), `${lang}: visitors must see when to contact CovarAI`);
    const governance = text.match(/<section id="agent-governance"[\s\S]*?<\/section>/)?.[0];
    assert.ok(governance, `${lang}: the product story must be rendered without JavaScript`);
    assert.doesNotMatch(governance, /\bMAS\b|\bSAFR\b|\bIMDA\b/, `${lang}: products must stand on their own`);
    assert.doesNotMatch(governance, /不代表已实现 SAFR|不代表已實現 SAFR|not a claim that all SAFR components/, 'The long qualification disclaimer must not be rendered on the homepage');
    assert.equal((governance.match(/<article /g) || []).length, 4);
    assert.match(governance, /CovarTeam[\s\S]*?AI-BOM[\s\S]*?CT-2/, `${lang}: CovarTeam evaluation and admission evidence must be visible before JavaScript`);
    for (const item of copy.governance.items) {
      for (const phrase of [item.product, item.title, item.direction]) {
        assert.ok(governance.includes(phrase), `${lang}: missing product mapping`);
      }
    }
    const references = text.match(/<details id="governance-references"[\s\S]*?<\/details>/)?.[0];
    assert.ok(references, `${lang}: optional framework references must remain accessible without JavaScript`);
    assert.doesNotMatch(references, /^<details[^>]*\bopen\b/, `${lang}: references must be collapsed by default`);
    assert.ok(text.indexOf(references) > text.indexOf('<section id="deployment"'), `${lang}: references must follow the main contact section`);
    for (const source of governanceSources) {
      assert.ok(references.includes(`href="${source.href}" target="_blank" rel="noopener noreferrer"`));
      assert.ok(references.includes(`${source.publisher} · ${source.title}`));
      assert.ok(references.includes(copy.governance.sources[source.id]), `${lang}: missing source publication dates`);
    }
    assert.ok(governance.includes(`<button`) && governance.includes(copy.governance.action));
    const comparison = text.match(/<section id="comparison"[\s\S]*?<\/section>/)?.[0];
    assert.ok(comparison, `${lang}: the differentiation section must render without JavaScript`);
    const comparisonText = comparisonCopy[lang];
    for (const phrase of [comparisonText.title, comparisonText.value, comparisonText.action, comparisonText.detailsLabel]) {
      assert.ok(comparison.includes(phrase), `${lang}: missing differentiation value or CTA`);
    }
    assert.ok(text.indexOf(comparison) > text.indexOf(governance) && text.indexOf(comparison) < text.indexOf('<section id="industries"'), `${lang}: product value must lead the market comparison`);
    const comparisonCards = comparison.match(/<article[\s\S]*?<\/article>/g) || [];
    const comparisonDetails = comparison.match(/<details[\s\S]*?<\/details>/)?.[0];
    assert.ok(comparisonDetails, `${lang}: full comparison must remain accessible through native disclosure`);
    assert.doesNotMatch(comparisonDetails, /^<details[^>]*\bopen\b/);
    assert.equal(comparisonCards.length, comparisonCategories.length);
    for (const card of comparisonCards) assert.ok(comparisonDetails.includes(card), 'Secondary comparison cards must not compete with the homepage overview');
    assert.doesNotMatch(text, /<section id="evidence"/, 'The homepage must not repeat the product evidence section');
    for (const [index, category] of comparisonCategories.entries()) {
      const card = comparisonCards[index];
      const item = comparisonText.items[category];
      for (const phrase of [item.category, item.strength, item.connection, comparisonText.focusLabel, comparisonText.approachLabel]) {
        assert.ok(card.includes(phrase), `${lang}: missing technical path or CovarAI approach`);
      }
    }
    assert.doesNotMatch(comparison, /href=/, `${lang}: differentiation must keep visitors on the site`);
    assert.match(comparison, /CovarPri[\s\S]*?EnclaveX[\s\S]*?CovarTeam[\s\S]*?CovarGate/);
    assert.doesNotMatch(comparison, /1,000x|10,000x|3\.5%|100%|SOTA|industry.first|最佳生产级|最佳生產級|完全不可行/i, `${lang}: comparison must not invent benchmarks or blanket superiority`);
    assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, 'Homepage must have one primary heading');
    for (const industry of ['legal', 'healthcare', 'finance'] as const) {
      assert.ok(html.includes(`href="${routePath({ lang, page: `solutions/${industry}` })}"`));
      for (const example of industryCopy[industry][lang].examples) assert.ok(text.includes(example));
    }
    assert.ok(html.includes('href="/privacy.html"'));
    assert.ok(!/70%|98\.4%|100%|7-Day|7 天|完全符合|SOC2 Compliant/.test(text.replace(/<[^>]*>/g, ' ')), 'Unsupported claims must not be rendered on the homepage');
  }
  assert.equal(await readFile('dist/index.html', 'utf8'), await readFile('dist/zh-cn/index.html', 'utf8'));
});

test('public role pages, industry pages and navigation omit removed footnotes and unavailable downloads', () => {
  const onAction = () => undefined;
  for (const lang of languages) {
    const props = { lang, onBackToHome: onAction, onRequestDemo: onAction, onOpenWhitepaper: onAction };
    const components = [
      createElement(ExecutiveHub, props),
      createElement(SecurityHub, props),
      createElement(DeveloperHub, props),
      createElement(ProductsTechView, props),
      ...(['legal', 'healthcare', 'finance'] as const).map(industry =>
        createElement(IndustryLanding, { lang, industry, onRequestDemo: onAction })),
      createElement(Navbar, {
        ...props, activeView: 'home', onViewChange: onAction,
        onLanguageChange: onAction, onSelectIndustry: onAction,
      }),
      createElement(MobileQuickDrawer, { lang, page: 'home', onRequestDemo: onAction }),
    ];
    for (const component of components) {
      const html = renderToStaticMarkup(component);
      assert.doesNotMatch(html, unwantedPublicCopy, `${lang}: removed public footnote or unavailable download`);
      assert.doesNotMatch(html, competitorPromotion, `${lang}: public pages must not promote competitor products`);
      if (component.type === ProductsTechView) {
        const comparison = html.match(/<section id="comparison"[\s\S]*?<\/section>/)?.[0];
        assert.ok(comparison?.includes(comparisonCopy[lang].title), `${lang}: role pages must use the shared differentiation copy`);
        assert.doesNotMatch(comparison, /<details/, 'The product page must keep the full comparison immediately visible');
        assert.match(html, /<section id="evidence"/, 'Detailed product evidence must remain on the product page');
        assert.doesNotMatch(comparison, /href=/);
        assert.doesNotMatch(comparison, /1,000x|10,000x|3\.5%|100%|SOTA|industry.first|最佳生产级|最佳生產級|完全不可行/i);
      }
    }
    const dialogHtml = renderToStaticMarkup(createElement(DemoModal, { lang, isOpen: true, onClose: onAction }));
    assert.match(dialogHtml, /href="\/privacy.html"/, `${lang}: privacy access must remain`);
    assert.match(dialogHtml, /type="checkbox"/, `${lang}: lead-form consent must remain`);
    assert.doesNotMatch(dialogHtml, /VPC|API Key|Developer SDK|CIO \/ CISO/);
    for (const context of [{ source: 'tco' } as const, { source: 'architecture', product: 'EnclaveX' } as const]) {
      const inquiry = renderToStaticMarkup(createElement(DemoModal, { lang, isOpen: true, onClose: onAction, context }));
      assert.ok(inquiry.includes(context.source === 'tco' ? 'TCO' : 'EnclaveX'));
      if (context.source === 'architecture') assert.match(inquiry, /value="execution" selected/);
    }
  }
});

test('all localized pages publish their full product and workflow content without external blocking resources', async () => {
  for (const lang of languages) {
    for (const page of pages) {
      const html = await readFile(`dist${routePath({ lang, page })}index.html`, 'utf8');
      const text = html.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
      assert.doesNotMatch(html, /unpkg\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/);
      assert.match(html, /<html lang="[^"]+" class="dark scroll-smooth">/);
      assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1);
      assert.match(html, /property="og:image" content="https:\/\/www.covarai.com\/og-cover.png"/);
      assert.match(html, /id="about"/);
      assert.match(html, /href="mailto:contact@covarai.com"/);
      assert.match(html, /id="floating-navigation"/, `${lang}/${page}: floating navigation must publish on every public page`);
      assert.doesNotMatch(text, /CovarBox|司法特[权權].*100%|密態免申報|密态免申报|70%|7\.9998|Loss ≡|全球首[个個]/);
      if (page === 'products') {
        for (const name of productNames) {
          assert.ok(text.includes(`id="${name.toLowerCase()}"`));
          for (const phrase of productDetails[lang][name].features) assert.ok(text.includes(phrase));
        }
        assert.ok(text.includes(siteCopy[lang].products.title));
      } else if (page === 'executive' || page === 'security' || page === 'developer') {
        for (const section of siteCopy[lang].audiences[page].sections) {
          assert.ok(text.includes(section.title));
          for (const point of section.points) assert.ok(text.includes(point));
        }
        assert.doesNotMatch(text, /7-Day|100% Port|0 Lines|0 行[业業][务務]|3\.5%/);
      } else if (page.startsWith('solutions/')) {
        const industry = page === 'solutions/legal' ? 'legal' : page === 'solutions/healthcare' ? 'healthcare' : 'finance';
        for (const step of industryStories[industry][lang].flow) {
          assert.ok(text.includes(step.title));
          assert.ok(text.includes(step.description));
        }
        for (const name of productNames) assert.ok(text.includes(name));
      }
    }
  }
  const homepage = await readFile('dist/zh-cn/index.html', 'utf8');
  const cssPaths = [...homepage.matchAll(/href="(\/assets\/[^"]+\.css)"/g)].map(match => match[1]);
  const styles = await Promise.all(cssPaths.map(cssPath => readFile(`dist${cssPath}`, 'utf8')));
  const css = styles.join('\n');
  assert.ok(cssPaths.length, 'built homepage must include the application stylesheet');
  assert.match(css, /\[data-aos\]\{opacity:1!important;transform:none!important\}/);
  const cover = await readFile('dist/og-cover.png');
  assert.equal(cover.subarray(1, 4).toString(), 'PNG');
  assert.equal(cover.readUInt32BE(16), 1200);
  assert.equal(cover.readUInt32BE(20), 630);
  const knowledge = await readFile('dist/llms.txt', 'utf8');
  for (const name of productNames) assert.ok(knowledge.includes(name));
  assert.doesNotMatch(knowledge, /CovarBox|100%|3\.5%|SOC2|FHE.*1,000/);
});

test('floating navigation publishes localized routes, tool deep links and active page without obsolete resources', () => {
  for (const lang of languages) {
    for (const page of pages) {
      const html = renderToStaticMarkup(createElement(MobileQuickDrawer, { lang, page, search: '?utm_source=dock-test', onRequestDemo: () => undefined }));
      for (const target of ['home', 'products', 'executive', 'security', 'developer', 'solutions/legal', 'solutions/healthcare', 'solutions/finance'] as const) {
        assert.ok(html.includes(`href="${routePath({ lang, page: target })}?utm_source=dock-test"`));
      }
      for (const [target, hash] of [['executive', 'tco'], ['products', 'onion'], ['developer', 'quickstart']] as const) {
        assert.ok(html.includes(`href="${routePath({ lang, page: target })}?utm_source=dock-test#${hash}"`));
      }
      const links: string[] = html.match(/<a\b[^>]*>/g) || [];
      const active = links.filter(link => link.includes('aria-current="page"'));
      assert.ok(active.length >= 1);
      assert.ok(active.every(link => link.includes(`href="${routePath({ lang, page })}?utm_source=dock-test"`)));
      assert.match(html, /<summary[^>]*aria-controls="floating-navigation-links"/);
      assert.doesNotMatch(html, /<details[^>]*\bopen\b|whitepaper|7-Day|70%|POC|CFO|CISO/);
    }
  }
});

test('restored TCO and onion modules publish real localized content and homepage entry links', async () => {
  for (const lang of languages) {
    const home = await readFile(`dist${routePath({ lang, page: 'home' })}index.html`, 'utf8');
    assert.ok(home.includes(`href="${routePath({ lang, page: 'executive' })}#tco"`));
    assert.ok(home.includes(`href="${routePath({ lang, page: 'products' })}#onion"`));
    const executive = await readFile(`dist${routePath({ lang, page: 'executive' })}index.html`, 'utf8');
    assert.ok(executive.includes(tcoCopy[lang].title));
    assert.match(executive, /id="tco"/);
    assert.equal((executive.match(/id="tco-(?:monthlyTokens|privateSetup|privateMonthly|privateRate|covarSetup|covarMonthly|covarRate)"/g) || []).length, 7);
    assert.doesNotMatch(executive, /DeepSeek-V4|Kimi K3|Qwen 3\.8|70%|SOTA|GPU Pods/);
    for (const page of ['products', 'security'] as const) {
      const html = await readFile(`dist${routePath({ lang, page })}index.html`, 'utf8');
      assert.ok(html.includes(onionCopy[lang].title));
      assert.match(html, /id="onion"/);
      const onion = html.match(/<section id="onion"[\s\S]*?<\/section>/)?.[0];
      assert.ok(onion);
      assert.equal((onion.match(/role="tab"/g) || []).length, 3);
      assert.equal((onion.match(/role="tabpanel"/g) || []).length, 3);
      assert.match(html, /aria-selected="true" aria-controls="onion-panel-covarpri"/);
      assert.match(html, /CovarTeam[\s\S]*?AI-BOM[\s\S]*?CT-2/);
      assert.doesNotMatch(html, /trustgate|TrustGate|7\.9998|Loss ≡|100%|1,000x|10,000x/);
    }
  }
});

test('restored role entrances, executable examples, deployment modes and evaluation outputs publish in every language', async () => {
  const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
  for (const lang of languages) {
    const home = await readFile(`dist${routePath({ lang, page: 'home' })}index.html`, 'utf8');
    const roleSection = home.match(/<section id="perspectives"[\s\S]*?<\/section>/)?.[0];
    assert.ok(roleSection);
    assert.equal((roleSection.match(/<article /g) || []).length, 3);
    for (const audience of ['executive', 'security', 'developer'] as const) assert.ok(roleSection.includes(`href="${routePath({ lang, page: audience })}"`));
    assert.ok(roleSection.includes(`href="${routePath({ lang, page: 'developer' })}#quickstart"`));
    assert.doesNotMatch(home, /id="explore-tools"/);
    for (const step of homeCopy[lang].evaluation.steps) assert.ok(home.includes(escape(step.deliverable)));
    const developer = await readFile(`dist${routePath({ lang, page: 'developer' })}index.html`, 'utf8');
    const quickstart = developer.match(/<section id="quickstart"[\s\S]*?<\/section>/)?.[0];
    assert.ok(quickstart);
    for (const language of integrationLanguages) assert.ok(quickstart.includes(escape(integrationExamples[language])));
    assert.equal((quickstart.match(/role="tab"/g) || []).length, 3);
    assert.equal((quickstart.match(/role="tabpanel"/g) || []).length, 3);
    assert.doesNotMatch(quickstart, /setTimeout|sk-covar|simulation|100%|98\.4%/);
    for (const page of ['products', 'executive', 'security', 'developer'] as const) {
      const html = await readFile(`dist${routePath({ lang, page })}index.html`, 'utf8');
      const topology = html.match(/<section id="deployment-topology"[\s\S]*?<\/section>/)?.[0];
      assert.ok(topology);
      for (const mode of deploymentModes) {
        const detail = deploymentCopy[lang].modes[mode];
        for (const phrase of [detail.name, detail.data, detail.model, detail.keys]) assert.ok(topology.includes(escape(phrase)));
        const dialog = renderToStaticMarkup(createElement(DemoModal, { lang, isOpen: true, onClose: () => undefined, context: { source: 'deployment', mode } }));
        assert.ok(dialog.includes(escape(detail.name)));
      }
      assert.equal((topology.match(/role="tab"/g) || []).length, 3);
      assert.equal((topology.match(/role="tabpanel"/g) || []).length, 3);
      assert.equal((topology.match(/ hidden="/g) || []).length, 2);
    }
  }
});

test('console has an independent self-hosted entry without public-site scripts or SEO routes', async () => {
  const consoleHtml = await readFile('dist/console/index.html', 'utf8');
  const homepage = await readFile('dist/index.html', 'utf8');
  assert.match(consoleHtml, /id="admin-root"/);
  assert.match(consoleHtml, /noindex, nofollow/);
  assert.ok(!consoleHtml.includes('unpkg.com') && !consoleHtml.includes('fonts.googleapis.com'));
  const consoleScript = consoleHtml.match(/<script type="module"[^>]*src="([^"]+)"/)?.[1];
  const publicScript = homepage.match(/<script type="module"[^>]*src="([^"]+)"/)?.[1];
  assert.ok(consoleScript && publicScript && consoleScript !== publicScript);
  const sitemap = await readFile('dist/sitemap.xml', 'utf8');
  assert.ok(!sitemap.includes('/console/'));
});

test('console HTTP entry redirects only the slashless path and deep links serve the isolated app', async () => {
  const app = express();
  app.use(createFrontendRouter(path.resolve('dist')));
  const server = await new Promise<Server>((resolve, reject) => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
    listener.once('error', reject);
  });

  try {
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    const origin = `http://127.0.0.1:${address.port}`;
    const redirect = await fetch(`${origin}/console`, { redirect: 'manual' });
    assert.equal(redirect.status, 308);
    assert.equal(redirect.headers.get('location'), '/console/');
    for (const route of ['/console/', '/console/leads', '/console/leads/4', '/console/sales', '/console/analytics', '/console/crm', '/console/index.html']) {
      const response = await fetch(origin + route, { redirect: 'manual' });
      assert.equal(response.status, 200, route);
      assert.equal(response.headers.get('cache-control'), 'no-cache');
      assert.match(response.headers.get('content-security-policy') || '', /connect-src 'self'/);
      assert.match(await response.text(), /id="admin-root"/);
    }
    assert.equal((await fetch(`${origin}/console/not-a-page`)).status, 404);
    assert.match(await (await fetch(`${origin}/en/products/`)).text(), /id="root"/);
  } finally {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
});

test('Vite isolates console deep links while preserving localized public routes', async () => {
  const vite = await createServer({
    configFile: path.resolve('vite.config.ts'), logLevel: 'silent',
    server: { port: 0, host: '127.0.0.1', hmr: false, watch: null },
  });
  try {
    await vite.listen();
    const address = vite.httpServer?.address();
    assert.ok(address && typeof address !== 'string');
    const origin = `http://127.0.0.1:${address.port}`;
    for (const route of ['/console', '/console/', '/console/leads', '/console/leads/4', '/console/sales', '/console/analytics', '/console/crm']) {
      const response = await fetch(origin + route);
      assert.equal(response.status, 200);
      assert.match(await response.text(), /id="admin-root"/);
    }
    assert.equal((await fetch(`${origin}/console/not-a-page`)).status, 404);
    for (const lang of languages) for (const page of pages) {
      const response = await fetch(origin + routePath({ lang, page }));
      assert.equal(response.status, 200);
      assert.match(await response.text(), /id="root"/);
    }
  } finally { await vite.close(); }
});

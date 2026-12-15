import React, { useCallback, useEffect, useState } from 'react';
import type { ActivePageView, Language } from './types';
import { Navbar } from './components/Navbar';
import { BusinessHero } from './components/BusinessHero';
import { HomeSections } from './components/HomeSections';
import { ExecutiveHub } from './components/ExecutiveHub';
import { SecurityHub } from './components/SecurityHub';
import { DeveloperHub } from './components/DeveloperHub';
import { ProductsTechView } from './components/ProductsTechView';
import { DemoModal } from './components/DemoModal';
import { MobileQuickDrawer } from './components/MobileQuickDrawer';
import { IndustryLanding } from './components/IndustryLanding';
import { SiteFooter } from './components/SiteSections';
import { AnalyticsConsent } from './components/AnalyticsConsent';
import { getInitialLanguage, persistLanguage } from './utils/language';
import { canonicalOrigin, languageFromQuery, languages, parseRoute, routeContent, routePath, pageStructuredData, type PageId } from './utils/routes';
import { trackEvent } from './utils/analytics';
import { inquiryAnalyticsDetail } from './utils/analytics-events';
import type { InquiryContext } from './utils/inquiry';

export default function App() {
  const initialRoute = parseRoute(window.location.pathname);
  const [lang, setLang] = useState<Language>(() => initialRoute?.lang ?? languageFromQuery(new URLSearchParams(window.location.search).get('lang')) ?? getInitialLanguage());
  const [page, setPage] = useState<PageId>(() => initialRoute?.page ?? 'home');
  const [inquiry, setInquiry] = useState<InquiryContext | null>(null);
  const closeInquiry = useCallback(() => setInquiry(null), []);
  const activeView: ActivePageView = page === 'executive' || page === 'security' || page === 'developer' || page === 'products' ? page : 'home';
  const industry = page === 'solutions/legal' ? 'legal' : page === 'solutions/healthcare' ? 'healthcare' : page === 'solutions/finance' ? 'finance' : null;

  useEffect(() => {
    const popstate = () => {
      const route = parseRoute(window.location.pathname);
      if (route) { setLang(route.lang); setPage(route.page); }
      else if (window.location.pathname === '/') { setLang(getInitialLanguage()); setPage('home'); }
      setInquiry(null);
    };
    window.addEventListener('popstate', popstate);
    return () => window.removeEventListener('popstate', popstate);
  }, []);

  useEffect(() => {
    if (window.location.pathname === '/') {
      const query = new URLSearchParams(window.location.search);
      query.delete('lang');
      const suffix = query.toString();
      window.history.replaceState(null, '', `${routePath({ lang, page })}${suffix ? `?${suffix}` : ''}${window.location.hash}`);
    }
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    const route = { lang, page };
    const { title, description } = routeContent(route);
    const url = `${canonicalOrigin}${routePath(route)}`;
    document.title = title;
    const setMeta = (selector: string, value: string) => document.querySelector(selector)?.setAttribute('content', value);
    setMeta('meta[name="description"]', description);
    for (const prefix of ['og', 'twitter']) {
      setMeta(`meta[${prefix === 'og' ? 'property' : 'name'}="${prefix}:title"]`, title);
      setMeta(`meta[${prefix === 'og' ? 'property' : 'name'}="${prefix}:description"]`, description);
      setMeta(`meta[${prefix === 'og' ? 'property' : 'name'}="${prefix}:url"]`, url);
    }
    document.querySelectorAll('script[type="application/ld+json"]').forEach(item => item.remove());
    const structuredData = document.createElement('script');
    structuredData.type = 'application/ld+json';
    structuredData.id = 'page-structured-data';
    structuredData.textContent = JSON.stringify(pageStructuredData(route));
    document.head.appendChild(structuredData);
    document.querySelectorAll('link[rel="canonical"], link[hreflang]').forEach(item => item.remove());
    const addLink = (rel: string, href: string, hreflang?: string) => {
      const link = document.createElement('link');
      link.rel = rel; link.href = href;
      if (hreflang) link.hreflang = hreflang;
      document.head.appendChild(link);
    };
    addLink('canonical', url);
    languages.forEach(language => addLink('alternate', `${canonicalOrigin}${routePath({ lang: language, page })}`, language === 'zh-CN' ? 'zh-Hans' : language === 'zh-TW' ? 'zh-Hant' : 'en'));
    addLink('alternate', `${canonicalOrigin}${routePath({ lang: 'en', page })}`, 'x-default');
    if (window.location.hash) {
      const id = window.location.hash.slice(1);
      const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' }));
      return () => cancelAnimationFrame(frame);
    }
  }, [lang, page]);

  const navigate = (nextPage: PageId, nextLang = lang, preserveHash = false) => {
    const nextPath = routePath({ lang: nextLang, page: nextPage });
    const hash = preserveHash ? window.location.hash : '';
    if (window.location.pathname !== nextPath || window.location.hash !== hash) {
      window.history.pushState(null, '', `${nextPath}${window.location.search}${hash}`);
    }
    setPage(nextPage); setLang(nextLang); setInquiry(null);
    if (!hash) window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const openInquiry = (context: InquiryContext = { source: 'navigation' }) => {
    trackEvent('cta_click', inquiryAnalyticsDetail(context));
    setInquiry(context);
  };
  const audienceProps = { lang, onBackToHome: () => navigate('home'), onRequestDemo: openInquiry, search: window.location.search };
  return (
    <div className="min-h-screen pb-[calc(6rem+env(safe-area-inset-bottom))] bg-[#040e08] text-[#f2f5f3] font-sans selection:bg-[#4ee48b]/30 selection:text-[#4ee48b] antialiased">
      <div inert={inquiry ? true : undefined} aria-hidden={inquiry ? true : undefined}>
        <Navbar lang={lang} activeView={activeView} page={page} search={window.location.search} onViewChange={navigate}
          onLanguageChange={language => { navigate(page, language, true); persistLanguage(language); }}
          onSelectIndustry={id => navigate(`solutions/${id}`)} onRequestDemo={openInquiry} />
        <main>
          {page === 'home' && <>
            <BusinessHero lang={lang} onRequestDemo={() => openInquiry({ source: 'hero' })}
              onSelectIndustry={id => navigate(`solutions/${id}`)} onSwitchToProducts={() => navigate('products')} />
            <HomeSections lang={lang} search={window.location.search} onRequestDemo={openInquiry} />
          </>}
          {page === 'executive' && <ExecutiveHub {...audienceProps} />}
          {page === 'security' && <SecurityHub {...audienceProps} />}
          {page === 'developer' && <DeveloperHub {...audienceProps} />}
          {page === 'products' && <ProductsTechView {...audienceProps} />}
          {industry && <IndustryLanding lang={lang} industry={industry} search={window.location.search} onRequestDemo={openInquiry} />}
        </main>
        <SiteFooter lang={lang} search={window.location.search} />
        <MobileQuickDrawer lang={lang} page={page} search={window.location.search} onRequestDemo={() => openInquiry({ source: 'floating-nav' })} />
        <AnalyticsConsent lang={lang} />
      </div>
      {inquiry && <DemoModal isOpen onClose={closeInquiry} lang={lang} context={inquiry} />}
    </div>
  );
}

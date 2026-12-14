import React, { useState, useEffect } from 'react';
import { Language, ActivePageView, IndustryScenarioId } from './types';
import { Navbar } from './components/Navbar';
import { BusinessHero } from './components/BusinessHero';
import { PersonaSelectorCards } from './components/PersonaSelectorCards';
import { PromptSandboxMatrix } from './components/PromptSandboxMatrix';
import { IndustryScenariosSection } from './components/IndustryScenariosSection';
import { BusinessValueSection } from './components/BusinessValueSection';
import { DeploymentCTA } from './components/DeploymentCTA';
import { ExecutiveHub } from './components/ExecutiveHub';
import { SecurityHub } from './components/SecurityHub';
import { DeveloperHub } from './components/DeveloperHub';
import { ProductsTechView } from './components/ProductsTechView';
import { WhitepaperModal } from './components/WhitepaperModal';
import { DemoModal } from './components/DemoModal';
import { MobileQuickDrawer } from './components/MobileQuickDrawer';
import { IndustryLanding } from './components/IndustryLanding';
import { AnalyticsConsent } from './components/AnalyticsConsent';
import { getInitialLanguage, persistLanguage } from './utils/language';
import { canonicalOrigin, languageFromQuery, languages, parseRoute, routeContent, routePath, type PageId } from './utils/routes';
import { trackEvent } from './utils/analytics';

// Declare AOS global for TypeScript
declare global {
  interface Window {
    AOS?: {
      init: (options?: Record<string, unknown>) => void;
      refresh: () => void;
    };
  }
}

export default function App() {
  const initialRoute = parseRoute(window.location.pathname);
  const [lang, setLang] = useState<Language>(() => initialRoute?.lang ?? languageFromQuery(new URLSearchParams(window.location.search).get('lang')) ?? getInitialLanguage());
  const [page, setPage] = useState<PageId>(() => initialRoute?.page ?? 'home');
  const activeView: ActivePageView = page.startsWith('solutions/') ? 'home' : page as ActivePageView;
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryScenarioId>('legal');
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [isWhitepaperModalOpen, setIsWhitepaperModalOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [preselectedScenario, setPreselectedScenario] = useState<string | undefined>();

  useEffect(() => {
    const handlePopState = () => {
      const route = parseRoute(window.location.pathname);
      if (route) {
        setLang(route.lang);
        setPage(route.page);
      } else if (window.location.pathname === '/') {
        setLang(languageFromQuery(new URLSearchParams(window.location.search).get('lang')) ?? getInitialLanguage());
        setPage('home');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (window.location.pathname === '/') {
      const query = new URLSearchParams(window.location.search);
      query.delete('lang');
      const suffix = query.toString();
      window.history.replaceState(null, '', `${routePath({ lang, page })}${suffix ? `?${suffix}` : ''}${window.location.hash}`);
    }
    document.documentElement.lang = lang === 'zh-CN' ? 'zh-CN' : lang === 'zh-TW' ? 'zh-TW' : 'en';
    document.documentElement.setAttribute('data-lang', lang);

    const { title, description } = routeContent({ lang, page });
    const url = `${canonicalOrigin}${routePath({ lang, page })}`;
    document.title = title;
    const setMeta = (selector: string, value: string) => document.querySelector(selector)?.setAttribute('content', value);
    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[property="og:url"]', url);
    document.querySelectorAll('script[type="application/ld+json"]').forEach((item) => item.remove());
    const structuredData = document.createElement('script');
    structuredData.type = 'application/ld+json';
    structuredData.id = 'page-structured-data';
    structuredData.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebPage', name: title, description, url, inLanguage: lang });
    document.head.appendChild(structuredData);
    document.querySelectorAll('link[rel="canonical"], link[hreflang]').forEach((item) => item.remove());
    const addLink = (rel: string, href: string, hreflang?: string) => {
      const link = document.createElement('link');
      link.rel = rel;
      link.href = href;
      if (hreflang) link.hreflang = hreflang;
      document.head.appendChild(link);
    };
    addLink('canonical', url);
    languages.forEach((language) => addLink('alternate', `${canonicalOrigin}${routePath({ lang: language, page })}`, language === 'zh-CN' ? 'zh-Hans' : language === 'zh-TW' ? 'zh-Hant' : 'en'));
    addLink('alternate', `${canonicalOrigin}${routePath({ lang: 'en', page })}`, 'x-default');

    if (window.AOS) {
      window.AOS.init({
        duration: 800,
        once: true,
        easing: 'ease-out-cubic',
        offset: 50,
      });
      window.AOS.refresh();
      document.documentElement.classList.add('aos-ready');
    }
  }, [lang, page, selectedIndustry]);

  const navigate = (nextPage: PageId, nextLang = lang) => {
    const nextPath = routePath({ lang: nextLang, page: nextPage });
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, '', `${nextPath}${window.location.search}`);
    }
    setPage(nextPage);
    setLang(nextLang);
  };

  const setActiveView = (view: ActivePageView) => navigate(view);

  const handleLanguageChange = (newLang: Language) => {
    navigate(page, newLang);
    persistLanguage(newLang);
    setTimeout(() => {
      if (window.AOS) {
        window.AOS.refresh();
      }
    }, 50);
  };

  const handleOpenDemoModal = (scenarioName?: string) => {
    trackEvent('cta_click');
    setPreselectedScenario(scenarioName);
    setIsDemoModalOpen(true);
  };

  const handleSelectIndustry = (id: IndustryScenarioId) => {
    setSelectedIndustry(id);
    navigate(`solutions/${id}`);
  };

  return (
    <div className="min-h-screen pb-[calc(6rem+env(safe-area-inset-bottom))] bg-[#040e08] text-[#f2f5f3] font-sans selection:bg-[#4ee48b]/30 selection:text-[#4ee48b] antialiased relative overflow-x-hidden">
      {/* Background Ambient Multi-Spectrum Aurora Elements (Ultra-lightweight GPU-native radial gradients, 0 filter overhead) */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(78,228,139,0.12),rgba(5,22,11,0.6),rgba(3,10,6,0.95))] pointer-events-none -z-30" />
      <div className="fixed inset-0 bg-grid-pattern opacity-40 pointer-events-none -z-20" />
      {/* Combined Hardware Radial Aurora Layer - zero blur filter overhead for old devices */}
      <div 
        className="fixed inset-0 pointer-events-none -z-10" 
        style={{
          backgroundImage: `
            radial-gradient(circle 420px at 0% 0%, rgba(78,228,139,0.085) 0%, transparent 70%),
            radial-gradient(circle 380px at 100% 20%, rgba(0,153,255,0.075) 0%, transparent 70%),
            radial-gradient(circle 320px at 0% 55%, rgba(245,158,11,0.035) 0%, transparent 70%),
            radial-gradient(circle 460px at 80% 100%, rgba(0,210,255,0.06) 0%, transparent 70%)
          `
        }}
      />

      {/* Dynamic Top Navbar */}
      <Navbar
        lang={lang}
        activeView={activeView}
        onViewChange={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onLanguageChange={handleLanguageChange}
        onSelectIndustry={handleSelectIndustry}
        onRequestDemo={() => handleOpenDemoModal()}
        onOpenWhitepaper={() => setIsWhitepaperModalOpen(true)}
      />

      {/* Main View Router */}
      <main>
        {page === 'home' && (
          /* Streamlined Landing Page with Persona Fast-Track & Interactive Sandbox */
          <div className="animate-fade-in">
            {/* Section 1: Business Value Hero */}
            <BusinessHero
              lang={lang}
              onRequestDemo={() => handleOpenDemoModal()}
              onSelectIndustry={(id) => {
                handleSelectIndustry(id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onSwitchToProducts={() => {
                setActiveView('developer');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenWhitepaper={() => setIsWhitepaperModalOpen(true)}
            />

            {/* Section 2: Persona Fast-Track Gateways (CFO / CISO / Dev) */}
            <PersonaSelectorCards
              lang={lang}
              onSelectView={(view) => {
                setActiveView(view);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onRequestDemo={handleOpenDemoModal}
            />

            {/* Section 3: Interactive Light Sandbox Proof */}
            <section className="py-14 bg-black/60 border-y border-white/5 relative">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <PromptSandboxMatrix lang={lang} />
              </div>
            </section>

            {/* Section 4: Interactive Vertical Industry Deep Dives */}
            <IndustryScenariosSection
              lang={lang}
              selectedIndustry={selectedIndustry}
              onSelectIndustry={setSelectedIndustry}
              onRequestDemo={handleOpenDemoModal}
            />

            {/* Section 5: Enterprise Business Value Pillars & Client Social Proof */}
            <BusinessValueSection
              lang={lang}
              onSwitchToProducts={() => {
                setActiveView('developer');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onRequestDemo={() => handleOpenDemoModal()}
            />

            {/* Section 6: Dual-Mode Enterprise Delivery & Booking Footer */}
            <DeploymentCTA
              lang={lang}
              onOpenWhitepaper={() => setIsWhitepaperModalOpen(true)}
            />
          </div>
        )}

        {page.startsWith('solutions/') && (
          <IndustryLanding lang={lang} industry={page.slice('solutions/'.length) as IndustryScenarioId} onRequestDemo={handleOpenDemoModal} />
        )}

        {activeView === 'executive' && (
          /* Business & Executive Decision Hub (CFO / CEO / Strategy) */
          <ExecutiveHub
            lang={lang}
            onBackToHome={() => {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onRequestDemo={handleOpenDemoModal}
            onOpenWhitepaper={() => setIsWhitepaperModalOpen(true)}
          />
        )}

        {activeView === 'security' && (
          /* CISO, Security & Compliance Trust Center (CISO / DPO / Red Team) */
          <SecurityHub
            lang={lang}
            onBackToHome={() => {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onRequestDemo={handleOpenDemoModal}
            onOpenWhitepaper={() => setIsWhitepaperModalOpen(true)}
          />
        )}

        {activeView === 'developer' && (
          /* Chief Architect & Developer Hub (Architect / AI Engineer) */
          <DeveloperHub
            lang={lang}
            onBackToHome={() => {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onRequestDemo={handleOpenDemoModal}
            onOpenWhitepaper={() => setIsWhitepaperModalOpen(true)}
          />
        )}

        {activeView === 'products' && (
          /* Products & Deep-Tech Sub-page */
          <ProductsTechView
            lang={lang}
            onBackToHome={() => {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onRequestDemo={() => handleOpenDemoModal()}
            onOpenWhitepaper={() => setIsWhitepaperModalOpen(true)}
          />
        )}
      </main>
      <nav aria-label="Site pages" className="max-w-7xl mx-auto px-6 pb-12 flex flex-wrap gap-4 text-sm text-gray-400">
        {(['legal', 'healthcare', 'finance'] as IndustryScenarioId[]).map((industry) => (
          <a key={industry} href={`${routePath({ lang, page: `solutions/${industry}` })}${window.location.search}`} className="hover:text-[#4ee48b]">
            {routeContent({ lang, page: `solutions/${industry}` }).title.split(' | ')[0]}
          </a>
        ))}
        {(['executive', 'security', 'developer', 'products'] as const).map((view) => (
          <a key={view} href={`${routePath({ lang, page: view })}${window.location.search}`} className="hover:text-[#4ee48b]">
            {routeContent({ lang, page: view }).title.split(' | ')[0]}
          </a>
        ))}
      </nav>

      {/* Mobile Floating Quick Dock & Bottom Sheet Drawer */}
      <MobileQuickDrawer
        lang={lang}
        activeView={activeView}
        selectedIndustry={selectedIndustry}
        isOpen={isMobileDrawerOpen}
        onToggleOpen={() => setIsMobileDrawerOpen(!isMobileDrawerOpen)}
        onClose={() => setIsMobileDrawerOpen(false)}
        onViewChange={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectIndustry={handleSelectIndustry}
        onRequestDemo={() => handleOpenDemoModal()}
        onOpenWhitepaper={() => setIsWhitepaperModalOpen(true)}
      />

      {/* Interactive Modals */}
      <WhitepaperModal
        isOpen={isWhitepaperModalOpen}
        onClose={() => setIsWhitepaperModalOpen(false)}
        lang={lang}
      />

      <DemoModal
        isOpen={isDemoModalOpen}
        onClose={() => setIsDemoModalOpen(false)}
        lang={lang}
        initialScenario={preselectedScenario}
      />
      <AnalyticsConsent lang={lang} />
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Globe, Menu, Sparkles, X } from 'lucide-react';
import type { ActivePageView, Language } from '../types';
import { homeCopy } from '../utils/home';
import { siteCopy } from '../utils/site';
import { routePath, type PageId } from '../utils/routes';
import type { InquiryContext } from '../utils/inquiry';

interface NavbarProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  onRequestDemo: (context?: InquiryContext) => void;
  activeView: ActivePageView;
  page?: PageId;
  search?: string;
  onViewChange: (view: ActivePageView) => void;
  onSelectIndustry: (id: 'legal' | 'healthcare' | 'finance') => void;
}

export function Navbar({ lang, onLanguageChange, onRequestDemo, activeView, page = activeView, search = '', onViewChange, onSelectIndustry }: NavbarProps) {
  const [openMenu, setOpenMenu] = useState<'industries' | 'resources' | null>(null);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const industryRef = useRef<HTMLButtonElement>(null);
  const resourceRef = useRef<HTMLButtonElement>(null);
  const mobileRef = useRef<HTMLButtonElement>(null);
  const languageRef = useRef<HTMLButtonElement>(null);
  const t = siteCopy[lang];
  const languageLabels: Record<Language, string> = { 'zh-CN': '简体中文', 'zh-TW': '繁體中文', en: 'English' };
  const closeMenus = () => { setOpenMenu(null); setLanguageOpen(false); setMobileOpen(false); };

  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 40);
    scroll();
    window.addEventListener('scroll', scroll, { passive: true });
    return () => window.removeEventListener('scroll', scroll);
  }, []);

  useEffect(() => {
    if (!openMenu && !languageOpen && !mobileOpen) return;
    const outside = (event: MouseEvent) => {
      if (headerRef.current && !event.composedPath().includes(headerRef.current)) closeMenus();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      const trigger = openMenu === 'industries' ? industryRef.current : openMenu === 'resources' ? resourceRef.current
        : languageOpen ? languageRef.current : mobileRef.current;
      closeMenus();
      trigger?.focus();
    };
    document.addEventListener('click', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('click', outside); document.removeEventListener('keydown', escape); };
  }, [openMenu, languageOpen, mobileOpen]);

  const activate = (event: React.MouseEvent<HTMLAnchorElement>, action: () => void) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    closeMenus();
    action();
  };
  const views = [{ page: 'home', label: t.nav.home }, { page: 'products', label: t.nav.products }, { page: 'developer', label: t.nav.technology }] as const;
  const linkClass = 'min-h-11 px-3 py-2 inline-flex items-center text-sm font-medium rounded-xl text-gray-200 hover:text-[#80f2b0] hover:bg-white/5';
  const renderDropdown = (id: 'industries' | 'resources') => {
    const open = openMenu === id;
    const ref = id === 'industries' ? industryRef : resourceRef;
    return <div className="relative group" onMouseEnter={() => setOpenMenu(id)}
      onMouseLeave={event => { if (!event.currentTarget.contains(document.activeElement)) setOpenMenu(null); }}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpenMenu(null); }}>
      <button ref={ref} type="button" aria-expanded={open} aria-controls={`nav-${id}`} onClick={event => {
        // Hover already opens pointer menus; keyboard activation still toggles them.
        setOpenMenu(open && event.detail === 0 ? null : id);
      }}
        onKeyDown={event => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setOpenMenu(id);
            requestAnimationFrame(() => document.getElementById(`nav-${id}`)?.querySelector('a')?.focus());
          }
        }} className={`${linkClass} gap-1`}>
        {id === 'industries' ? t.nav.industries : t.nav.resources}<ChevronDown aria-hidden="true" className="w-3 h-3" />
      </button>
      <div id={`nav-${id}`} className={`absolute top-full left-1/2 -translate-x-1/2 pt-2 w-64 z-50 ${open ? 'visible opacity-100 pointer-events-auto' : 'invisible opacity-0 pointer-events-none'}`}>
        <div className="rounded-xl bg-[#061c0e] border border-[#1f794d]/60 shadow-xl p-2">
          {id === 'industries' ? (['legal', 'healthcare', 'finance'] as const).map((industry, index) => <a key={industry}
            href={`${routePath({ lang, page: `solutions/${industry}` })}${search}`}
            onClick={event => activate(event, () => onSelectIndustry(industry))} className={`${linkClass} w-full`}>
            {homeCopy[lang].industries.names[index]}
          </a>) : (['executive', 'security'] as const).map(view => <a key={view} href={`${routePath({ lang, page: view })}${search}`}
            onClick={event => activate(event, () => onViewChange(view))} className={`${linkClass} w-full`}>{t.audiences[view].tag}</a>)}
        </div>
      </div>
    </div>;
  };

  return (
    <header ref={headerRef} className={`fixed top-0 inset-x-0 z-50 ${scrolled || mobileOpen || page !== 'home' ? 'bg-[#040e08]/95 border-b border-[#1f794d]/30' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3">
        <a href={`${routePath({ lang, page: 'home' })}${search}`} onClick={event => activate(event, () => onViewChange('home'))}
          className="shrink-0 min-h-11 flex items-center gap-2 text-white font-bold text-base sm:text-xl">
          <span aria-hidden="true" className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-[#4ee48b]/50 bg-[#061c0e] flex items-center justify-center">
            <span className="w-4 h-4 rotate-45 rounded-sm bg-[#4ee48b] flex items-center justify-center"><span className="w-1.5 h-1.5 bg-[#05160b]" /></span>
          </span>
          Covar<span className="text-[#80f2b0] -ml-2">AI</span>
        </a>
        <nav aria-label={t.nav.menu} className="hidden lg:flex items-center gap-1">
          <a href={`${routePath({ lang, page: 'products' })}${search}`} aria-current={page === 'products' ? 'page' : undefined}
            onClick={event => activate(event, () => onViewChange('products'))} className={linkClass}>{t.nav.products}</a>
          {renderDropdown('industries')}
          <a href={`${routePath({ lang, page: 'developer' })}${search}`} aria-current={page === 'developer' ? 'page' : undefined}
            onClick={event => activate(event, () => onViewChange('developer'))} className={linkClass}>{t.nav.technology}</a>
          <a href="#about" className={linkClass} onClick={closeMenus}>{t.nav.company}</a>
          {renderDropdown('resources')}
        </nav>
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button onClick={() => { closeMenus(); onRequestDemo({ source: 'navigation' }); }} aria-label={homeCopy[lang].hero.primary}
            className="min-h-11 px-2 sm:px-4 rounded-full bg-[#4ee48b] text-[#05160b] text-sm font-semibold inline-flex items-center gap-1.5">
            <Sparkles aria-hidden="true" className="hidden sm:block w-4 h-4" /><span className="hidden xl:inline">{homeCopy[lang].hero.primary}</span><span className="xl:hidden">{t.nav.shortAction}</span>
          </button>
          <div className="relative">
            <button ref={languageRef} aria-label="Language Selector" aria-expanded={languageOpen} aria-controls="nav-languages"
              onClick={() => { setLanguageOpen(!languageOpen); setOpenMenu(null); }} className="min-h-11 min-w-11 px-2 sm:px-3 text-sm text-gray-200 inline-flex items-center gap-1 rounded-full border border-white/15">
              <Globe aria-hidden="true" className="hidden xl:block w-4 h-4" /><span className="hidden xl:inline">{languageLabels[lang]}</span><span className="xl:hidden">{lang === 'en' ? 'EN' : lang === 'zh-TW' ? '繁' : '简'}</span>
            </button>
            {languageOpen && <div id="nav-languages" className="absolute right-0 top-full pt-2 w-36">
              <div className="rounded-xl border border-[#1f794d]/60 bg-[#061c0e] p-2">
                {(['zh-CN', 'zh-TW', 'en'] as const).map(language => <button key={language}
                  onClick={() => { closeMenus(); onLanguageChange(language); }} className={`${linkClass} w-full`}>{languageLabels[language]}</button>)}
              </div>
            </div>}
          </div>
          <button ref={mobileRef} aria-label="Toggle Menu" aria-expanded={mobileOpen} aria-controls="nav-mobile" onClick={() => { setMobileOpen(!mobileOpen); setOpenMenu(null); setLanguageOpen(false); }}
            className="lg:hidden min-h-11 min-w-11 inline-flex items-center justify-center text-gray-200 rounded-xl border border-white/15">
            {mobileOpen ? <X aria-hidden="true" className="w-4 h-4" /> : <Menu aria-hidden="true" className="w-4 h-4" />}
          </button>
        </div>
      </div>
      {mobileOpen && <nav id="nav-mobile" aria-label={t.nav.menu} className="lg:hidden max-h-[calc(100dvh-5rem)] overflow-y-auto bg-[#040e08] border-b border-[#1f794d]/40 px-4 py-4">
        {views.map(view => <a key={view.page} href={`${routePath({ lang, page: view.page })}${search}`} onClick={event => activate(event, () => onViewChange(view.page))} className={`${linkClass} w-full`}>{view.label}</a>)}
        {(['legal', 'healthcare', 'finance'] as const).map((industry, index) => <a key={industry}
          href={`${routePath({ lang, page: `solutions/${industry}` })}${search}`} onClick={event => activate(event, () => onSelectIndustry(industry))} className={`${linkClass} w-full`}>{homeCopy[lang].industries.names[index]}</a>)}
        {(['executive', 'security'] as const).map(view => <a key={view} href={`${routePath({ lang, page: view })}${search}`}
          onClick={event => activate(event, () => onViewChange(view))} className={`${linkClass} w-full`}>{t.audiences[view].tag}</a>)}
        <a href="#about" onClick={closeMenus} className={`${linkClass} w-full`}>{t.nav.company}</a>
      </nav>}
    </header>
  );
}

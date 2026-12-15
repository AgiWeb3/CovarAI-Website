import React, { useEffect, useRef } from 'react';
import { ArrowUp, Briefcase, Code2, Compass, Home, ShieldCheck, Sparkles } from 'lucide-react';
import type { Language } from '../types';
import { homeCopy } from '../utils/home';
import { routePath, type PageId } from '../utils/routes';
import { siteCopy } from '../utils/site';

interface MobileQuickDrawerProps {
  lang: Language;
  page: PageId;
  search?: string;
  onRequestDemo: () => void;
}

const dockCopy = {
  'zh-CN': { label: '底部快捷导航', menu: '快捷导航', home: '首页', executive: '业务', security: '安全', developer: '研发', action: '咨询', top: '回到顶部', tools: '探索工具', tco: 'TCO 成本测算', onion: '洋葱安全架构', quickstart: '接入代码与部署' },
  'zh-TW': { label: '底部快捷導覽', menu: '快捷導覽', home: '首頁', executive: '業務', security: '安全', developer: '研發', action: '諮詢', top: '回到頂部', tools: '探索工具', tco: 'TCO 成本測算', onion: '洋蔥安全架構', quickstart: '整合程式碼與部署' },
  en: { label: 'Floating quick navigation', menu: 'Explore', home: 'Home', executive: 'Business', security: 'Security', developer: 'Dev', action: 'Talk', top: 'Back to top', tools: 'Explore tools', tco: 'TCO calculator', onion: 'Onion security', quickstart: 'Integration code and deployment' },
};

export function MobileQuickDrawer({ lang, page, search = '', onRequestDemo }: MobileQuickDrawerProps) {
  const t = dockCopy[lang];
  const site = siteCopy[lang];
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const summaryRef = useRef<HTMLElement>(null);
  const close = () => { if (detailsRef.current) detailsRef.current.open = false; };

  useEffect(() => {
    const pointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !detailsRef.current?.contains(event.target)) close();
    };
    document.addEventListener('pointerdown', pointerDown);
    return () => {
      document.removeEventListener('pointerdown', pointerDown);
    };
  }, []);

  const href = (target: PageId, hash = '') => `${routePath({ lang, page: target })}${search}${hash}`;
  const portals = [
    { page: 'home', label: t.home, fullLabel: site.nav.home, icon: Home },
    { page: 'executive', label: t.executive, fullLabel: site.audiences.executive.tag, icon: Briefcase },
    { page: 'security', label: t.security, fullLabel: site.audiences.security.tag, icon: ShieldCheck },
    { page: 'developer', label: t.developer, fullLabel: site.audiences.developer.tag, icon: Code2 },
  ] as const;
  const linkClass = 'min-h-11 inline-flex items-center px-3 py-2 rounded-xl text-sm text-gray-200 hover:bg-white/10 hover:text-[#80f2b0]';

  return (
    <div id="floating-navigation" className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] inset-x-3 z-[46] pointer-events-none flex justify-center">
      <nav aria-label={t.label} className="relative w-full max-w-2xl pointer-events-auto flex items-center justify-between gap-0 sm:gap-1 rounded-2xl sm:rounded-full border border-white/20 bg-[#06180e]/90 supports-[backdrop-filter]:bg-[#06180e]/75 backdrop-blur-xl p-1 sm:p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_12px_40px_rgba(0,0,0,0.5)]">
        <details ref={detailsRef} onKeyDown={event => {
          if (event.key === 'Escape' && event.currentTarget.open) {
            event.preventDefault();
            close();
            summaryRef.current?.focus();
          }
        }}
          onBlur={event => { if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) close(); }}>
          <summary ref={summaryRef} aria-controls="floating-navigation-links" title={t.menu}
            className="min-h-11 min-w-11 px-2.5 sm:px-3 rounded-xl sm:rounded-full cursor-pointer list-none [&::-webkit-details-marker]:hidden flex items-center justify-center gap-2 text-[#80f2b0] bg-white/10 hover:bg-white/15">
            <Compass aria-hidden="true" className="w-4 h-4" /><span className="sr-only sm:not-sr-only sm:text-xs sm:font-semibold">{t.menu}</span>
          </summary>
          <div id="floating-navigation-links" className="absolute bottom-full mb-3 left-0 right-0 max-h-[calc(100dvh-8rem-env(safe-area-inset-bottom))] overflow-y-auto overscroll-contain rounded-2xl border border-[#4ee48b]/30 bg-[#06180e] p-4 sm:p-5 shadow-2xl">
            <div className="grid grid-cols-2 gap-x-4 gap-y-5">
              <div className="min-w-0">
                <p className="px-3 text-xs font-semibold text-[#80f2b0]">{site.nav.menu}</p>
                <div className="mt-2 flex flex-col items-start">
                  <a className={linkClass} href={href('products')} aria-current={page === 'products' ? 'page' : undefined}>{site.nav.products}</a>
                  {portals.map(portal => <a key={portal.page} className={linkClass} href={href(portal.page)} aria-current={page === portal.page ? 'page' : undefined}>{portal.fullLabel}</a>)}
                </div>
              </div>
              <div className="min-w-0">
                <p className="px-3 text-xs font-semibold text-[#80f2b0]">{site.nav.industries}</p>
                <div className="mt-2 flex flex-col items-start">
                  {(['legal', 'healthcare', 'finance'] as const).map((industry, index) => <a key={industry} className={linkClass}
                    href={href(`solutions/${industry}`)} aria-current={page === `solutions/${industry}` ? 'page' : undefined}>{homeCopy[lang].industries.names[index]}</a>)}
                </div>
                <p className="mt-4 px-3 text-xs font-semibold text-[#80f2b0]">{t.tools}</p>
                <div className="mt-2 flex flex-col items-start">
                  <a className={linkClass} href={href('executive', '#tco')}>{t.tco}</a>
                  <a className={linkClass} href={href('products', '#onion')}>{t.onion}</a>
                  <a className={linkClass} href={href('developer', '#quickstart')}>{t.quickstart}</a>
                </div>
              </div>
            </div>
          </div>
        </details>
        {portals.map(portal => <a key={portal.page} href={href(portal.page)} aria-label={portal.fullLabel}
          aria-current={page === portal.page ? 'page' : undefined} title={portal.fullLabel}
          className={`min-h-11 min-w-11 ${portal.page === 'home' ? 'hidden sm:flex' : 'flex'} flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 px-0 sm:px-3 py-1.5 rounded-xl sm:rounded-full text-[10px] sm:text-xs font-semibold ${page === portal.page ? 'bg-[#4ee48b] text-[#05160b]' : 'text-gray-200 hover:bg-white/10'}`}>
          <portal.icon aria-hidden="true" className="w-4 h-4 shrink-0" /><span>{portal.label}</span>
        </a>)}
        <button aria-label={homeCopy[lang].hero.primary} onClick={() => { close(); onRequestDemo(); }} className="min-h-11 min-w-11 flex items-center justify-center gap-1.5 rounded-xl sm:rounded-full bg-[#4ee48b] px-2.5 sm:px-4 text-xs font-bold text-[#05160b] hover:bg-[#80f2b0]">
          <Sparkles aria-hidden="true" className="hidden sm:block w-4 h-4" />{t.action}
        </button>
        <button aria-label={t.top} title={t.top} onClick={() => {
          close();
          window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
        }} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-gray-200 hover:bg-white/10">
          <ArrowUp aria-hidden="true" className="w-4 h-4" />
        </button>
      </nav>
    </div>
  );
}

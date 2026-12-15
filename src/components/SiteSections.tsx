import React from 'react';
import { ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import type { Language } from '../types';
import { homeCopy } from '../utils/home';
import type { InquiryContext } from '../utils/inquiry';
import { siteCopy } from '../utils/site';
import { routePath } from '../utils/routes';

export function ProductEvidence({ lang }: { lang: Language }) {
  const t = siteCopy[lang].evidence;
  return (
    <section id="evidence" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 scroll-mt-24">
      <h2 className="text-2xl sm:text-3xl font-bold text-white">{t.title}</h2>
      <p className="mt-4 max-w-3xl text-gray-300 leading-relaxed">{t.description}</p>
      <div className="mt-8 grid md:grid-cols-3 gap-5">
        {t.items.map(item => (
          <article key={item.title} className="rounded-2xl border border-[#1f794d]/40 bg-[#061c0e]/60 p-6 min-w-0">
            <CheckCircle2 aria-hidden="true" className="w-5 h-5 text-[#4ee48b]" />
            <h3 className="mt-4 text-lg font-semibold text-white">{item.title}</h3>
            <p className="mt-3 text-sm text-gray-300 leading-relaxed">{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function IntegrationPaths({ lang }: { lang: Language }) {
  const t = siteCopy[lang].integration;
  return (
    <section id="integration" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 scroll-mt-24">
      <h2 className="text-2xl sm:text-3xl font-bold text-white">{t.title}</h2>
      <p className="mt-4 max-w-3xl text-gray-300 leading-relaxed">{t.description}</p>
      <div className="mt-8 grid md:grid-cols-2 gap-5">
        {[{ title: t.governance, description: t.governanceDescription, products: 'CovarGate' },
          { title: t.inference, description: t.inferenceDescription, products: 'CovarPri + EnclaveX' }].map(item => (
          <article key={item.title} className="min-w-0 border-t border-[#4ee48b]/40 pt-5">
            <p className="brand-eyebrow text-sm font-semibold">{item.products}</p>
            <h3 className="mt-3 text-xl font-semibold text-white">{item.title}</h3>
            <p className="mt-3 text-gray-300 leading-relaxed">{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function InquiryCTA({ lang, context, onRequestDemo }: {
  lang: Language; context: InquiryContext; onRequestDemo: (context: InquiryContext) => void;
}) {
  const t = siteCopy[lang].contact;
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="surface-accent rounded-3xl border bg-[#06180e] p-6 sm:p-10">
        <h2 className="text-2xl sm:text-3xl font-bold text-white">{t.title}</h2>
        <p className="mt-4 max-w-3xl text-gray-200 leading-relaxed">{t.description}</p>
        <button onClick={() => onRequestDemo(context)} className="mt-6 min-h-12 px-6 py-3 rounded-full bg-[#4ee48b] text-[#05160b] font-bold inline-flex items-center gap-2 hover:bg-[#80f2b0] transition-colors">
          {homeCopy[lang].hero.primary}<ArrowRight aria-hidden="true" className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}

export function SiteFooter({ lang, search = '' }: { lang: Language; search?: string }) {
  const t = siteCopy[lang];
  return (
    <footer id="about" className="border-t border-white/10 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid md:grid-cols-2 gap-10">
        <div>
          <h2 className="text-xl font-bold text-white">{t.about.title}</h2>
          <p className="mt-4 max-w-xl text-sm text-gray-300 leading-relaxed">{t.about.description}</p>
          <a href="mailto:contact@covarai.com" className="mt-5 min-h-11 inline-flex items-center gap-2 text-sm text-[#80f2b0] hover:text-white">
            <Mail aria-hidden="true" className="w-4 h-4" />contact@covarai.com
          </a>
        </div>
        <div className="grid grid-cols-2 gap-6">
          <nav aria-label={t.nav.menu} className="flex flex-col items-start gap-2 text-sm text-gray-300">
            <a className="min-h-11 inline-flex items-center hover:text-[#80f2b0]" href={`${routePath({ lang, page: 'products' })}${search}`}>{t.nav.products}</a>
            {(['legal', 'healthcare', 'finance'] as const).map((industry, index) => (
              <a key={industry} className="min-h-11 inline-flex items-center hover:text-[#80f2b0]" href={`${routePath({ lang, page: `solutions/${industry}` })}${search}`}>{homeCopy[lang].industries.names[index]}</a>
            ))}
          </nav>
          <nav aria-label={t.about.resources} className="flex flex-col items-start gap-2 text-sm text-gray-300">
            {(['executive', 'security', 'developer'] as const).map(page => (
              <a key={page} className="min-h-11 inline-flex items-center hover:text-[#80f2b0]" href={`${routePath({ lang, page })}${search}`}>{t.audiences[page].tag}</a>
            ))}
            <a className="min-h-11 inline-flex items-center hover:text-[#80f2b0]" href="/privacy.html">{t.about.privacy}</a>
          </nav>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 flex flex-wrap gap-x-6 gap-y-3 text-xs text-gray-400">
        <span>© 2026 CovarAI Technologies Inc. All Rights Reserved.</span>
        <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer" className="hover:text-white">沪ICP备17051813号-6</a>
      </div>
    </footer>
  );
}

import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { Language } from '../types';
import { governanceSources, homeCopy } from '../utils/home';
import { industryCopy } from '../utils/industries';
import { routePath } from '../utils/routes';
import type { InquiryContext } from '../utils/inquiry';
import { TechComparisonMatrix } from './TechComparisonMatrix';
import { PersonaSelectorCards } from './PersonaSelectorCards';

interface HomeSectionsProps {
  lang: Language;
  onRequestDemo: (context?: InquiryContext) => void;
  search?: string;
}

export const HomeSections: React.FC<HomeSectionsProps> = ({ lang, onRequestDemo, search = '' }) => {
  const t = homeCopy[lang];
  const sectionClass = 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16';
  const headingClass = 'text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white leading-tight text-balance';
  const labelClass = 'brand-eyebrow text-sm font-medium mb-3';
  const linkClass = 'min-h-11 inline-flex items-center gap-2 text-sm font-semibold text-[#80f2b0] hover:text-white';
  const productsPath = `${routePath({ lang, page: 'products' })}${search}`;

  return (
    <>
      <section id="values" className={`${sectionClass} grid lg:grid-cols-2 gap-8 lg:gap-16 scroll-mt-24`}>
        <div>
          <p className={labelClass}>{t.scope.tag}</p>
          <h2 className={headingClass}>{t.scope.title}</h2>
          <p className="mt-4 max-w-xl text-gray-300 leading-relaxed">{t.scope.description}</p>
        </div>
        <ul className="divide-y divide-white/10">
          {t.scope.items.map((item, index) => (
            <li key={item.title} className="min-w-0 flex gap-4 py-4 first:pt-0 last:pb-0">
              <span aria-hidden="true" className="pt-1 font-mono text-sm text-champagne">0{index + 1}</span>
              <div>
                <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-sm text-gray-300 leading-relaxed">{item.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <PersonaSelectorCards lang={lang} search={search} />
      <section id="agent-governance" aria-labelledby="agent-governance-title" className={`${sectionClass} scroll-mt-24`}>
        <p className={labelClass}>{t.governance.tag}</p>
        <h2 id="agent-governance-title" className={headingClass}>{t.governance.title}</h2>
        <p className="mt-4 max-w-3xl text-gray-300 leading-relaxed">{t.governance.description}</p>
        <div className="mt-8 grid lg:grid-cols-2 gap-5">
          {t.governance.items.map(item => (
            <article key={item.product} className="surface-accent min-w-0 rounded-2xl border bg-[#061c0e]/70 p-6">
              <p className="text-sm font-semibold text-champagne">{item.product}</p>
              <h3 className="mt-3 text-xl font-bold text-white">{item.title}</h3>
              <p className="mt-4 text-sm text-gray-300 leading-relaxed">{item.direction}</p>
              <a href={`${productsPath}#${item.product.toLowerCase()}`} className={`${linkClass} mt-4`}>{item.product}<ArrowRight aria-hidden="true" className="w-4 h-4 shrink-0" /></a>
            </article>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button onClick={() => onRequestDemo({ source: 'home-products' })} className="min-h-12 px-6 py-3 rounded-full bg-[#4ee48b] text-[#05160b] font-bold inline-flex items-center justify-center gap-2 hover:bg-[#80f2b0] transition-colors">
            {t.governance.action}<ArrowRight aria-hidden="true" className="w-4 h-4 shrink-0" />
          </button>
          <a href={productsPath} className={linkClass}>{t.scope.action}<ArrowRight aria-hidden="true" className="w-4 h-4 shrink-0" /></a>
        </div>
      </section>
      <TechComparisonMatrix lang={lang} compact onRequestDemo={() => onRequestDemo({ source: 'comparison' })} />
      <section id="industries" className="border-y border-white/5 bg-black/20 scroll-mt-24">
        <div className={sectionClass}>
          <p className={labelClass}>{t.industries.tag}</p>
          <h2 className={headingClass}>{t.industries.title}</h2>
          <div className="mt-8 grid md:grid-cols-3 gap-6">
            {(['legal', 'healthcare', 'finance'] as const).map((industry, index) => (
              <article key={industry} className="min-w-0 border-t border-champagne/25 pt-5 flex flex-col">
                <h3 className="text-xl font-bold text-white">{t.industries.names[index]}</h3>
                <ul className="my-4 space-y-2">
                  {industryCopy[industry][lang].examples.map(example => (
                    <li key={example} className="flex items-start gap-2 text-sm text-gray-300 leading-relaxed">
                      <CheckCircle2 aria-hidden="true" className="w-4 h-4 shrink-0 text-[#4ee48b] mt-0.5" />{example}
                    </li>
                  ))}
                </ul>
                <a href={`${routePath({ lang, page: `solutions/${industry}` })}${search}`} className={`${linkClass} mt-auto`}>
                  {t.industries.action}<ArrowRight aria-hidden="true" className="w-4 h-4 shrink-0" />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section id="evaluation" className={`${sectionClass} scroll-mt-24`}>
        <p className={labelClass}>{t.evaluation.tag}</p>
        <h2 className={headingClass}>{t.evaluation.title}</h2>
        <ol className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {t.evaluation.steps.map((step, index) => (
            <li key={step.title} className="min-w-0 border-t border-champagne/25 pt-5">
              <span className="text-sm font-mono text-champagne">0{index + 1}</span>
              <h3 className="mt-3 text-xl font-bold text-white">{step.title}</h3>
              <p className="mt-3 text-sm text-gray-300 leading-relaxed">{step.description}</p>
              <p className="mt-3 text-sm text-champagne leading-relaxed"><span className="sr-only">{t.evaluation.outputLabel}: </span>{step.deliverable}</p>
            </li>
          ))}
        </ol>
      </section>
      <section id="deployment" className={`${sectionClass} grid lg:grid-cols-2 items-start gap-10 lg:gap-16 scroll-mt-24`}>
        <div>
          <h2 className={headingClass}>{t.faq.title}</h2>
          <div className="mt-6 divide-y divide-white/10 border-y border-white/10">
            {t.faq.items.map(item => (
              <details key={item.question} className="group py-3">
                <summary className="min-h-11 cursor-pointer text-base font-semibold text-white leading-relaxed pr-2">{item.question}</summary>
                <p className="mt-3 pb-2 text-sm text-gray-300 leading-relaxed">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
        <div className="surface-accent rounded-3xl border bg-[#06180e] p-6 sm:p-10">
          <h2 className={headingClass}>{t.contact.title}</h2>
          <p className="mt-4 max-w-2xl text-gray-200 leading-relaxed">{t.contact.description}</p>
          <button onClick={() => onRequestDemo({ source: 'home-contact' })} className="mt-6 min-h-12 px-6 py-3 rounded-full bg-[#4ee48b] text-[#05160b] font-bold inline-flex items-center justify-center gap-2 hover:bg-[#80f2b0] transition-colors">
            {t.hero.primary}<ArrowRight aria-hidden="true" className="w-4 h-4 shrink-0" />
          </button>
          <p className="mt-4 max-w-2xl text-sm text-gray-300 leading-relaxed">{t.contact.note}</p>
          <a href="/privacy.html" target="_blank" rel="noopener noreferrer" className={`${linkClass} mt-2 underline underline-offset-4`}>{t.contact.privacy}</a>
        </div>
      </section>
      <details id="governance-references" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 text-sm text-gray-400">
        <summary className="min-h-11 py-3 cursor-pointer hover:text-gray-200">{t.governance.sourcesTitle}</summary>
        <ul className="mt-3 space-y-4">
          {governanceSources.map(source => (
            <li key={source.id} className="min-w-0 leading-relaxed">
              <a href={source.href} target="_blank" rel="noopener noreferrer" className="min-h-11 inline-flex items-center underline underline-offset-4 hover:text-gray-200 break-words">
                {source.publisher} · {source.title}
              </a>
              <p>{t.governance.sources[source.id]}</p>
            </li>
          ))}
        </ul>
      </details>
    </>
  );
};

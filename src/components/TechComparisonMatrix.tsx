import React from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import type { Language } from '../types';
import { comparisonCategories, comparisonCopy } from '../utils/comparison';

interface TechComparisonMatrixProps {
  lang: Language;
  onRequestDemo?: () => void;
  compact?: boolean;
}

export const TechComparisonMatrix: React.FC<TechComparisonMatrixProps> = ({ lang, onRequestDemo, compact = false }) => {
  const t = comparisonCopy[lang];
  const cards = (
    <div className="mt-8 grid md:grid-cols-2 gap-5">
      {comparisonCategories.map(category => {
        const item = t.items[category];
        return (
          <article key={category} className="min-w-0 rounded-2xl border border-white/10 bg-[#061c0e]/60 p-6">
            <h3 className="text-xl font-bold text-white">{item.category}</h3>
            <dl className="mt-3 space-y-4 text-sm leading-relaxed">
              <div>
                <dt className="font-semibold text-gray-100">{t.focusLabel}</dt>
                <dd className="mt-1 text-gray-300">{item.strength}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#80f2b0]">{t.approachLabel}</dt>
                <dd className="mt-1 text-gray-300">{item.connection}</dd>
              </div>
            </dl>
          </article>
        );
      })}
    </div>
  );
  return (
    <section id="comparison" aria-labelledby="comparison-title" className="border-y border-white/5 bg-black/20 scroll-mt-24">
      <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${compact ? 'py-12 sm:py-16' : 'py-14 sm:py-20'}`}>
        <p className="brand-eyebrow text-sm font-medium mb-3">{t.tag}</p>
        <h2 id="comparison-title" className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white leading-tight text-balance">{t.title}</h2>
        <p className="mt-4 max-w-3xl text-gray-300 leading-relaxed">{compact ? t.value : t.description}</p>
        {compact ? <>
          <details className="group mt-5 border-t border-white/10">
            <summary className="min-h-12 py-3 cursor-pointer text-sm font-semibold text-[#80f2b0] flex items-center justify-between gap-4 list-none [&::-webkit-details-marker]:hidden">
              {t.detailsLabel}<ChevronDown aria-hidden="true" className="w-4 h-4 shrink-0 transition-transform group-open:rotate-180" />
            </summary>
            {cards}
          </details>
          {onRequestDemo && <button onClick={onRequestDemo} className="mt-3 min-h-11 inline-flex items-center gap-2 text-sm font-semibold text-[#80f2b0] hover:text-white">
            {t.action}<ArrowRight aria-hidden="true" className="w-4 h-4 shrink-0" />
          </button>}
        </> : <>
          {cards}
          <div className="mt-6 rounded-2xl border border-[#4ee48b]/30 bg-[#0d301b]/60 p-6">
            <h3 className="text-xl font-bold text-white">{t.valueTitle}</h3>
            <p className="mt-3 max-w-4xl text-gray-200 leading-relaxed">{t.value}</p>
            {onRequestDemo && <button onClick={onRequestDemo} className="mt-5 min-h-12 px-6 py-3 rounded-full bg-[#4ee48b] text-[#05160b] font-bold inline-flex items-center justify-center gap-2 hover:bg-[#80f2b0]">
              {t.action}<ArrowRight aria-hidden="true" className="w-4 h-4 shrink-0" />
            </button>}
          </div>
        </>}
      </div>
    </section>
  );
};

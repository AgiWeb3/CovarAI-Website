import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { Language } from '../types';
import { homeCopy } from '../utils/home';
import type { InquiryContext } from '../utils/inquiry';
import { productDetails, productNames } from '../utils/products';
import { siteCopy } from '../utils/site';
import { InquiryCTA, IntegrationPaths, ProductEvidence } from './SiteSections';
import { TechComparisonMatrix } from './TechComparisonMatrix';
import { OnionArchitecture } from './OnionArchitecture';
import { DeploymentTopology } from './DeploymentTopology';

interface ProductsTechViewProps {
  lang: Language;
  onBackToHome: () => void;
  onRequestDemo: (context?: InquiryContext) => void;
  search?: string;
}

export function ProductsTechView({ lang, onBackToHome, onRequestDemo, search = '' }: ProductsTechViewProps) {
  const t = siteCopy[lang];
  const stories = [...homeCopy[lang].governance.items].sort((a, b) => productNames.indexOf(a.product) - productNames.indexOf(b.product));
  return (
    <div>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-12">
        <button onClick={onBackToHome} className="min-h-11 inline-flex items-center gap-2 text-sm text-[#80f2b0] hover:text-white"><ArrowLeft aria-hidden="true" className="w-4 h-4" />{t.nav.home}</button>
        <p className="brand-eyebrow mt-6 text-sm font-medium">{t.products.tag}</p>
        <h1 className="mt-4 max-w-4xl text-3xl sm:text-5xl font-bold text-white leading-tight">{t.products.title}</h1>
        <p className="mt-6 max-w-3xl text-lg text-gray-200 leading-relaxed">{t.products.description}</p>
        <nav className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4" aria-label={t.products.tag}>
          {stories.map(story => <a key={story.product} href={`#${story.product.toLowerCase()}`} className="rounded-2xl border border-[#4ee48b]/30 bg-[#061c0e]/70 p-5 hover:border-[#4ee48b] transition-colors">
            <span className="block text-xl font-bold text-[#80f2b0]">{story.product}</span>
            <span className="mt-3 block text-sm text-gray-200 leading-relaxed">{story.title}</span>
            <span className="mt-4 min-h-11 inline-flex items-center gap-2 text-sm text-[#80f2b0]">{t.products.explore}<ArrowRight aria-hidden="true" className="w-4 h-4" /></span>
          </a>)}
        </nav>
      </section>
      <OnionArchitecture lang={lang} search={search} onRequestDemo={onRequestDemo} />
      {stories.map(story => {
        const detail = productDetails[lang][story.product];
        return <section id={story.product.toLowerCase()} key={story.product} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 scroll-mt-24 border-t border-white/10">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-14">
            <div>
              <p className="brand-eyebrow text-sm font-semibold">{story.product}</p>
              <h2 className="mt-3 text-2xl sm:text-3xl font-bold text-white">{story.title}</h2>
              <p className="mt-5 text-gray-200 leading-relaxed">{story.direction}</p>
              <h3 className="mt-6 text-base font-semibold text-white">{t.products.need}</h3>
              <p className="mt-2 text-sm text-gray-300 leading-relaxed">{detail.need}</p>
              <button onClick={() => onRequestDemo({ source: 'product', product: story.product })} className="mt-6 min-h-12 px-6 py-3 rounded-full bg-[#4ee48b] text-[#05160b] font-bold inline-flex items-center gap-2">
                {t.products.action}<ArrowRight aria-hidden="true" className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-2xl border border-[#1f794d]/50 bg-[#061c0e]/60 p-6 sm:p-8">
              <h3 className="text-lg font-semibold text-white">{t.products.features}</h3>
              <ul className="mt-5 space-y-4">{detail.features.map(feature => <li key={feature} className="flex items-start gap-3 text-sm text-gray-200 leading-relaxed">
                <CheckCircle2 aria-hidden="true" className="mt-0.5 w-4 h-4 text-[#4ee48b] shrink-0" />{feature}
              </li>)}</ul>
              <h3 className="mt-7 pt-5 border-t border-white/10 text-base font-semibold text-white">{t.products.output}</h3>
              <p className="mt-3 text-sm text-gray-300 leading-relaxed">{detail.output}</p>
            </div>
          </div>
        </section>;
      })}
      <IntegrationPaths lang={lang} />
      <DeploymentTopology lang={lang} onRequestDemo={onRequestDemo} />
      <ProductEvidence lang={lang} />
      <TechComparisonMatrix lang={lang} onRequestDemo={() => onRequestDemo({ source: 'comparison' })} />
      <InquiryCTA lang={lang} context={{ source: 'product-overview' }} onRequestDemo={onRequestDemo} />
    </div>
  );
}

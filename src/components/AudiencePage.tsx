import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { Language } from '../types';
import type { Audience } from '../utils/site';
import { siteCopy } from '../utils/site';
import { homeCopy } from '../utils/home';
import type { InquiryContext } from '../utils/inquiry';
import { productNames } from '../utils/products';
import { routePath } from '../utils/routes';
import { InquiryCTA, IntegrationPaths, ProductEvidence } from './SiteSections';
import { TcoRoiCalculator } from './TcoRoiCalculator';
import { OnionArchitecture } from './OnionArchitecture';
import { QuickstartIntegration } from './QuickstartIntegration';
import { DeploymentTopology } from './DeploymentTopology';

export interface AudiencePageProps {
  lang: Language;
  onBackToHome: () => void;
  onRequestDemo: (context?: InquiryContext) => void;
}

export function AudiencePage({ lang, audience, onBackToHome, onRequestDemo, search = '' }: AudiencePageProps & { audience: Audience; search?: string }) {
  const t = siteCopy[lang];
  const copy = t.audiences[audience];
  const context: InquiryContext = { source: 'audience', audience };
  return (
    <div>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-12">
        <button onClick={onBackToHome} className="min-h-11 inline-flex items-center gap-2 text-sm text-[#80f2b0] hover:text-white">
          <ArrowLeft aria-hidden="true" className="w-4 h-4" />{t.nav.home}
        </button>
        <p className="brand-eyebrow mt-6 text-sm font-medium">{copy.tag}</p>
        <h1 className="mt-4 max-w-4xl text-3xl sm:text-5xl font-bold text-white leading-tight">{copy.title}</h1>
        <p className="mt-6 max-w-3xl text-lg text-gray-200 leading-relaxed">{copy.description}</p>
        <button onClick={() => onRequestDemo(context)} className="mt-7 min-h-12 px-6 py-3 rounded-full bg-[#4ee48b] text-[#05160b] font-bold">
          {homeCopy[lang].hero.primary}
        </button>
      </section>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid lg:grid-cols-3 gap-6">
        {copy.sections.map((section, index) => (
          <article key={section.title} className="min-w-0 rounded-2xl border border-[#1f794d]/50 bg-[#061c0e]/70 p-6">
            <span className="text-sm font-mono text-champagne">0{index + 1}</span>
            <h2 className="mt-4 text-xl font-bold text-white">{section.title}</h2>
            <p className="mt-4 text-sm text-gray-300 leading-relaxed">{section.description}</p>
            <ul className="mt-5 space-y-3">
              {section.points.map(point => <li key={point} className="flex items-start gap-2 text-sm text-gray-200 leading-relaxed">
                <CheckCircle2 aria-hidden="true" className="mt-0.5 w-4 h-4 shrink-0 text-[#4ee48b]" />{point}
              </li>)}
            </ul>
          </article>
        ))}
      </section>
      {audience === 'executive' && <TcoRoiCalculator lang={lang} onRequestDemo={onRequestDemo} />}
      {audience === 'security' && <OnionArchitecture lang={lang} search={search} onRequestDemo={onRequestDemo} />}
      {audience === 'developer' ? <>
        <IntegrationPaths lang={lang} />
        <QuickstartIntegration lang={lang} search={search} onRequestDemo={onRequestDemo} />
      </> : <ProductEvidence lang={lang} />}
      <DeploymentTopology lang={lang} onRequestDemo={onRequestDemo} />
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h2 className="text-2xl font-bold text-white">{t.products.tag}</h2>
        <nav className="mt-5 flex flex-wrap gap-3" aria-label={t.products.explore}>
          {productNames.map(product => <a key={product} href={`${routePath({ lang, page: 'products' })}${search}#${product.toLowerCase()}`} className="min-h-11 px-4 py-2 inline-flex items-center gap-2 rounded-full border border-[#4ee48b]/30 text-sm text-[#80f2b0] hover:bg-[#092915]">
            {product}<ArrowRight aria-hidden="true" className="w-4 h-4" />
          </a>)}
        </nav>
      </section>
      <InquiryCTA lang={lang} context={context} onRequestDemo={onRequestDemo} />
    </div>
  );
}

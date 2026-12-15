import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { IndustryScenarioId, Language } from '../types';
import { routePath } from '../utils/routes';
import { industryCopy, industryStories } from '../utils/industries';
import { homeCopy } from '../utils/home';
import type { InquiryContext } from '../utils/inquiry';
import { productDetails } from '../utils/products';
import { InquiryCTA } from './SiteSections';

interface Props {
  lang: Language;
  industry: IndustryScenarioId;
  onRequestDemo: (context: InquiryContext) => void;
  search?: string;
}

export function IndustryLanding({ lang, industry, onRequestDemo, search = '' }: Props) {
  const details = industryCopy[industry][lang];
  const story = industryStories[industry][lang];
  const context: InquiryContext = { source: 'industry', industry };
  const index = (['legal', 'healthcare', 'finance'] as const).indexOf(industry);
  return (
    <div>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-12">
        <p className="brand-eyebrow text-sm font-medium">{homeCopy[lang].industries.names[index]}</p>
        <h1 className="mt-4 max-w-4xl text-3xl sm:text-5xl font-bold text-white leading-tight">{story.title}</h1>
        <p className="mt-6 max-w-3xl text-lg text-gray-200 leading-relaxed">{story.challenge}</p>
        <button onClick={() => onRequestDemo(context)} className="mt-7 min-h-12 px-6 py-3 rounded-full bg-[#4ee48b] text-[#05160b] font-bold inline-flex items-center gap-2">
          {homeCopy[lang].hero.primary}<ArrowRight aria-hidden="true" className="w-4 h-4" />
        </button>
      </section>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-white/10">
        <h2 className="text-2xl sm:text-3xl font-bold text-white">{story.challengeTitle}</h2>
        <h3 className="mt-6 text-base font-semibold text-[#80f2b0]">{details.heading}</h3>
        <ul className="mt-5 grid sm:grid-cols-3 gap-4">
          {details.examples.map(example => <li key={example} className="rounded-2xl border border-[#1f794d]/40 bg-[#061c0e]/70 p-6 text-gray-200">{example}</li>)}
        </ul>
      </section>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-2xl sm:text-3xl font-bold text-white">{story.flowTitle}</h2>
        <ol className="mt-8 grid lg:grid-cols-3 gap-6">
          {story.flow.map((step, stepIndex) => <li key={step.title} className="min-w-0 border-t border-champagne/25 pt-5">
            <span className="font-mono text-sm text-champagne">0{stepIndex + 1}</span>
            <h3 className="mt-3 text-xl font-semibold text-white">{step.title}</h3>
            <p className="mt-4 text-sm text-gray-300 leading-relaxed">{step.description}</p>
          </li>)}
        </ol>
        <div className="mt-8 rounded-2xl bg-[#0d301b]/60 border border-[#4ee48b]/20 p-6">
          <h3 className="text-lg font-semibold text-white">{details.reviewHeading}</h3>
          <p className="mt-3 text-gray-200 leading-relaxed">{details.review}</p>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-2xl sm:text-3xl font-bold text-white">{story.productsTitle}</h2>
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {story.products.map(product => <a key={product} href={`${routePath({ lang, page: 'products' })}${search}#${product.toLowerCase()}`} className="min-w-0 rounded-2xl border border-[#1f794d]/50 bg-[#061c0e]/70 p-6 hover:border-[#4ee48b] transition-colors">
            <h3 className="text-xl font-bold text-[#80f2b0]">{product}</h3>
            <p className="mt-4 text-sm text-gray-300 leading-relaxed">{productDetails[lang][product].output}</p>
            <ArrowRight aria-hidden="true" className="mt-5 w-4 h-4 text-[#80f2b0]" />
          </a>)}
        </div>
      </section>
      <InquiryCTA lang={lang} context={context} onRequestDemo={onRequestDemo} />
    </div>
  );
}

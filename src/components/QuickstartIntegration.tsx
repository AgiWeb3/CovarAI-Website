import React, { useRef, useState } from 'react';
import { ArrowRight, Copy } from 'lucide-react';
import type { Language } from '../types';
import type { InquiryContext } from '../utils/inquiry';
import { integrationExamples, integrationLanguages, quickstartCopy, type IntegrationLanguage } from '../utils/quickstart';
import { nextTabIndex } from '../utils/tabs';
import { routePath } from '../utils/routes';

export function QuickstartIntegration({ lang, search = '', onRequestDemo }: {
  lang: Language; search?: string; onRequestDemo: (context?: InquiryContext) => void;
}) {
  const t = quickstartCopy[lang];
  const [active, setActive] = useState<IntegrationLanguage>('python');
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');
  const copyVersion = useRef(0);
  const select = (language: IntegrationLanguage) => {
    copyVersion.current += 1;
    setActive(language);
    setCopyState('idle');
  };
  const copy = async () => {
    const version = ++copyVersion.current;
    try {
      await navigator.clipboard.writeText(integrationExamples[active]);
      if (version === copyVersion.current) setCopyState('copied');
    } catch {
      if (version === copyVersion.current) setCopyState('error');
    }
  };
  return <section id="quickstart" aria-labelledby="quickstart-title" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 scroll-mt-24">
    <h2 id="quickstart-title" className="text-2xl sm:text-3xl font-bold text-white">{t.title}</h2>
    <p className="mt-4 max-w-3xl text-gray-300 leading-relaxed">{t.description}</p>
    <p className="mt-4 max-w-3xl text-sm text-gray-300 leading-relaxed">{t.setup}</p>
    <div className="mt-7 min-w-0 rounded-2xl border border-[#4ee48b]/30 bg-[#020a05] overflow-hidden">
      <div className="p-3 sm:p-4 border-b border-white/10 flex flex-wrap justify-between gap-3">
        <div role="tablist" aria-label={t.title} className="flex flex-wrap gap-2">
          {integrationLanguages.map((language, index) => <button key={language} id={`quickstart-tab-${language}`} role="tab"
            aria-selected={active === language} aria-controls={`quickstart-panel-${language}`} tabIndex={active === language ? 0 : -1}
            onClick={() => select(language)} onKeyDown={event => {
              const next = nextTabIndex(event.key, index, integrationLanguages.length);
              if (next === null) return;
              event.preventDefault();
              select(integrationLanguages[next]);
              document.getElementById(`quickstart-tab-${integrationLanguages[next]}`)?.focus();
            }} className={`min-h-11 px-4 rounded-xl text-sm font-semibold ${active === language ? 'bg-[#4ee48b] text-[#05160b]' : 'text-gray-200 hover:bg-[#0d301b]'}`}>
            {t.languages[language]}
          </button>)}
        </div>
        <button onClick={copy} className="min-h-11 inline-flex items-center gap-2 px-3 text-sm text-[#80f2b0]">
          <Copy aria-hidden="true" className="w-4 h-4" />{copyState === 'copied' ? t.copied : t.copy}
        </button>
      </div>
      {integrationLanguages.map(language => <pre key={language} id={`quickstart-panel-${language}`} role="tabpanel"
        aria-labelledby={`quickstart-tab-${language}`} tabIndex={0} hidden={active !== language}
        className="max-h-[36rem] overflow-auto p-4 sm:p-6 text-sm text-gray-200 leading-relaxed"><code>{integrationExamples[language]}</code></pre>)}
    </div>
    {copyState === 'error' && <p role="alert" className="mt-3 text-sm text-[#ffc5a3]">{t.error}</p>}
    {copyState === 'copied' && <p role="status" className="sr-only">{t.copied}</p>}
    <div className="mt-6 flex flex-wrap items-center gap-5">
      <button onClick={() => onRequestDemo({ source: 'audience', audience: 'developer' })} className="min-h-12 rounded-full bg-[#4ee48b] px-5 py-3 font-bold text-[#05160b]">{t.action}</button>
      <a href={`${routePath({ lang, page: 'products' })}${search}#onion`} className="min-h-11 text-sm text-[#80f2b0] inline-flex items-center gap-2">{t.architecture}<ArrowRight aria-hidden="true" className="w-4 h-4" /></a>
      <a href="#deployment-topology" className="min-h-11 text-sm text-[#80f2b0] inline-flex items-center gap-2">{t.deployment}<ArrowRight aria-hidden="true" className="w-4 h-4" /></a>
    </div>
  </section>;
}

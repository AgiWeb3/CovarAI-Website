import React, { useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import type { Language } from '../types';
import type { InquiryContext } from '../utils/inquiry';
import { deploymentCopy, deploymentModes, type DeploymentMode } from '../utils/deployment';
import { nextTabIndex } from '../utils/tabs';

export function DeploymentTopology({ lang, onRequestDemo }: { lang: Language; onRequestDemo: (context?: InquiryContext) => void }) {
  const t = deploymentCopy[lang];
  const [active, setActive] = useState<DeploymentMode>('local');
  return <section id="deployment-topology" aria-labelledby="deployment-topology-title" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 scroll-mt-24">
    <h2 id="deployment-topology-title" className="text-2xl sm:text-3xl font-bold text-white">{t.title}</h2>
    <p className="mt-4 max-w-3xl text-gray-300 leading-relaxed">{t.description}</p>
    <div className="mt-7 flex flex-wrap gap-3" role="tablist" aria-label={t.title}>
      {deploymentModes.map((mode, index) => <button key={mode} id={`deployment-tab-${mode}`} role="tab" aria-selected={mode === active}
        aria-controls={`deployment-panel-${mode}`} tabIndex={mode === active ? 0 : -1} onClick={() => setActive(mode)}
        onKeyDown={event => {
          const next = nextTabIndex(event.key, index, deploymentModes.length);
          if (next === null) return;
          event.preventDefault();
          setActive(deploymentModes[next]);
          document.getElementById(`deployment-tab-${deploymentModes[next]}`)?.focus();
        }} className={`min-h-12 rounded-xl border px-4 py-3 text-sm font-semibold ${active === mode ? 'bg-[#4ee48b] border-[#4ee48b] text-[#05160b]' : 'border-[#4ee48b]/30 text-gray-200 hover:bg-[#0d301b]'}`}>
        {t.modes[mode].name}
      </button>)}
    </div>
    {deploymentModes.map(mode => {
      const detail = t.modes[mode];
      return <div key={mode} id={`deployment-panel-${mode}`} role="tabpanel" aria-labelledby={`deployment-tab-${mode}`} hidden={active !== mode} tabIndex={0}
        className="mt-6 rounded-3xl border border-[#4ee48b]/30 bg-gradient-to-br from-[#0d301b] to-[#06180e] p-5 sm:p-8">
        <h3 className="text-xl font-bold text-white">{detail.name}</h3>
        <p className="mt-3 text-gray-200 leading-relaxed">{detail.fit}</p>
        <ol className="mt-7 grid lg:grid-cols-4 gap-5">
          {detail.nodes.map((node, index) => <li key={index} className="relative min-w-0">
            <div className="h-full rounded-2xl border border-[#4ee48b]/30 bg-[#020a05]/70 p-5">
              <p className="text-sm text-champagne">{node.domain}</p>
              <h4 className="mt-3 text-lg font-semibold text-white">{node.title}</h4>
              <p className="mt-3 text-sm text-gray-300 leading-relaxed">{node.detail}</p>
            </div>
            {index < detail.nodes.length - 1 && <>
              <ArrowRight aria-hidden="true" className="hidden lg:block absolute -right-4 top-1/2 w-3 h-4 text-[#80f2b0]" />
              <ArrowDown aria-hidden="true" className="lg:hidden absolute left-1/2 -bottom-5 w-4 h-5 text-[#80f2b0]" />
            </>}
          </li>)}
        </ol>
        <dl className="mt-7 grid md:grid-cols-3 gap-5">
          {[{ label: t.data, value: detail.data }, { label: t.model, value: detail.model }, { label: t.keys, value: detail.keys }].map(item => <div key={item.label} className="min-w-0 border-t border-[#4ee48b]/30 pt-4">
            <dt className="font-semibold text-white">{item.label}</dt><dd className="mt-3 text-sm text-gray-300 leading-relaxed">{item.value}</dd>
          </div>)}
        </dl>
        <button onClick={() => onRequestDemo({ source: 'deployment', mode })} className="mt-7 min-h-12 px-5 py-3 rounded-full bg-[#4ee48b] text-[#05160b] font-bold">{t.action}</button>
      </div>;
    })}
  </section>;
}

import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { Language } from '../types';
import { siteCopy, type Audience } from '../utils/site';
import { routePath } from '../utils/routes';

const copy = {
  'zh-CN': {
    title: '从您的职责出发，找到下一步。',
    executive: '打开 TCO 测算',
    security: '查看洋葱安全架构',
    developer: '查看接入代码',
  },
  'zh-TW': {
    title: '從您的職責出發，找到下一步。',
    executive: '開啟 TCO 測算',
    security: '查看洋蔥安全架構',
    developer: '查看整合程式碼',
  },
  en: {
    title: 'Find your next step, starting with your role.',
    executive: 'Open the TCO calculator',
    security: 'Explore onion security',
    developer: 'Explore integration code',
  },
};
const audiences: Audience[] = ['executive', 'security', 'developer'];

export function PersonaSelectorCards({ lang, search = '' }: { lang: Language; search?: string }) {
  const t = copy[lang];
  const tools = {
    executive: `${routePath({ lang, page: 'executive' })}${search}#tco`,
    security: `${routePath({ lang, page: 'products' })}${search}#onion`,
    developer: `${routePath({ lang, page: 'developer' })}${search}#quickstart`,
  };
  return <section id="perspectives" aria-labelledby="perspectives-title" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16 scroll-mt-24">
    <h2 id="perspectives-title" className="sr-only">{t.title}</h2>
    <div className="grid md:grid-cols-3 gap-x-8 rounded-2xl border border-[#4ee48b]/25 bg-[#061c0e]/50 px-5 sm:px-6">
      {audiences.map(audience => <article key={audience} className="min-w-0 flex flex-col border-b last:border-b-0 md:border-b-0 border-white/10 py-4">
        <h3>
          <a href={`${routePath({ lang, page: audience })}${search}`} className="min-h-11 text-base font-semibold text-white inline-flex items-center hover:text-[#80f2b0]">
            {siteCopy[lang].audiences[audience].tag}
          </a>
        </h3>
        <a href={tools[audience]} className="min-h-11 inline-flex items-center gap-2 text-sm text-[#80f2b0] hover:text-white">
          {t[audience]}<ArrowRight aria-hidden="true" className="w-4 h-4 shrink-0" />
        </a>
      </article>)}
    </div>
  </section>;
}

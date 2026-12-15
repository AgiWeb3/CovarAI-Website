import React from 'react';
import { ArrowUp } from 'lucide-react';
import type { Language } from '../types';
import { homeCopy } from '../utils/home';

export function MobileInquiryBar({ lang, onRequestDemo }: { lang: Language; onRequestDemo: () => void }) {
  return (
    <div className="lg:hidden fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] inset-x-4 z-40 flex gap-2 max-w-lg mx-auto">
      <button onClick={onRequestDemo} className="flex-1 min-h-12 px-5 py-3 rounded-full bg-[#4ee48b] text-[#05160b] font-semibold shadow-lg">{homeCopy[lang].hero.primary}</button>
      <button aria-label={lang === 'en' ? 'Back to top' : lang === 'zh-TW' ? '回到頂部' : '回到顶部'}
        onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}
        className="min-h-12 min-w-12 rounded-full border border-[#4ee48b]/40 bg-[#061c0e] text-[#80f2b0] inline-flex items-center justify-center">
        <ArrowUp aria-hidden="true" className="w-5 h-5" />
      </button>
    </div>
  );
}

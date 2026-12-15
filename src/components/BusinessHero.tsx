import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { Language, IndustryScenarioId } from '../types';
import { homeCopy } from '../utils/home';
import { FluidShaderCanvas } from './FluidShaderCanvas';
import { SecretFlowAnimation } from './SecretFlowAnimation';

interface BusinessHeroProps {
  lang: Language;
  onRequestDemo: () => void;
  onSelectIndustry: (id: IndustryScenarioId) => void;
  onSwitchToProducts: () => void;
}

export const BusinessHero: React.FC<BusinessHeroProps> = ({
  lang, onRequestDemo, onSelectIndustry, onSwitchToProducts,
}) => {
  const { hero, industries } = homeCopy[lang];

  return (
    <section id="hero" className="relative overflow-hidden bg-[#040e08] pt-28 pb-16 md:pt-36 md:pb-24 lg:min-h-[82vh] flex items-center">
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <FluidShaderCanvas className="w-full h-full" color1="rgb(2, 7, 4)" color2="rgb(13, 114, 58)"
          color3="rgb(88, 245, 156)" speed={0.5} scale={0.48} swirl={0.42}
          swirlIterations={6} distortion={0.04} proportion={0.43} softness={0.66} grainOpacity={0.018} />
        <div className="absolute inset-0 bg-[#040e08]/[0.62] lg:bg-transparent" />
        <div className="absolute inset-0 hidden lg:block" style={{ background: 'linear-gradient(90deg, rgba(4,14,8,0.64) 0%, rgba(4,14,8,0.62) 60%, transparent 85%)' }} />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(0deg, #040e08 0%, rgba(4,14,8,0) 28%)' }} />
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative w-full">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12 items-center">
          <div className="lg:col-span-7 min-w-0 space-y-6">
            <p className="brand-eyebrow text-sm font-medium">{hero.badge}</p>
            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-black tracking-tight leading-[1.16] text-balance">
              <span className="block text-white">{hero.title}</span>
              <span className="block mt-3 text-[#80f2b0]">{hero.emphasis}</span>
            </h1>
            <p className="max-w-2xl text-base sm:text-lg text-gray-200 leading-relaxed">{hero.description}</p>
            <div className="flex flex-col sm:flex-row flex-wrap gap-3">
              <button onClick={onRequestDemo} className="min-h-12 px-6 py-3 rounded-full bg-[#4ee48b] text-[#05160b] font-bold inline-flex items-center justify-center gap-2 hover:bg-[#80f2b0] transition-colors">
                {hero.primary}<ArrowRight aria-hidden="true" className="w-4 h-4 shrink-0" />
              </button>
              <button onClick={onSwitchToProducts} className="min-h-12 px-6 py-3 rounded-full border border-champagne/40 bg-[#061c0e]/90 text-champagne font-medium hover:border-champagne hover:text-white transition-colors">
                {hero.secondary}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {(['legal', 'healthcare', 'finance'] as const).map((industry, index) => (
                <button key={industry} onClick={() => onSelectIndustry(industry)}
                  className="min-h-11 px-4 py-2 text-sm text-gray-200 rounded-full border border-white/15 bg-[#061c0e]/80 hover:text-[#80f2b0] hover:border-[#4ee48b]/50 transition-colors">
                  {industries.names[index]}
                </button>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5 min-w-0">
            <SecretFlowAnimation lang={lang} onExploreTechnology={onSwitchToProducts} />
          </div>
        </div>
      </div>
    </section>
  );
};

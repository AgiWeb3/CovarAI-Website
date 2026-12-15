import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Cpu, Lock, Pause, Play, ShieldCheck } from 'lucide-react';
import type { Language } from '../types';
import { homeCopy } from '../utils/home';

interface SecretFlowAnimationProps {
  lang?: Language;
  onExploreTechnology?: () => void;
}

export const SecretFlowAnimation: React.FC<SecretFlowAnimationProps> = ({
  lang = 'zh-CN', onExploreTechnology,
}) => {
  const t = homeCopy[lang].hero.flow;
  const containerRef = useRef<HTMLElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const controls = controlsRef.current;
    if (!container || !controls) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const saveData = 'connection' in navigator && typeof navigator.connection === 'object'
      && navigator.connection !== null && 'saveData' in navigator.connection && navigator.connection.saveData === true;
    const rect = container.getBoundingClientRect();
    let visible = rect.bottom > 0 && rect.top < innerHeight;
    let hovered = controls.matches(':hover');
    let focused = controls.contains(document.activeElement);
    let interval: ReturnType<typeof setInterval> | undefined;
    const sync = () => {
      clearInterval(interval);
      interval = undefined;
      if (visible && !paused && !hovered && !focused && !document.hidden && !preference.matches && !saveData) {
        interval = setInterval(() => setStage(previous => (previous + 1) % t.steps.length), 3500);
      }
    };
    const enter = () => { hovered = true; sync(); };
    const leave = () => { hovered = false; sync(); };
    const focus = () => { focused = true; sync(); };
    const blur = (event: FocusEvent) => {
      focused = event.relatedTarget instanceof Node && controls.contains(event.relatedTarget);
      sync();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { threshold: 0.1 });
    observer.observe(container);
    controls.addEventListener('mouseenter', enter);
    controls.addEventListener('mouseleave', leave);
    controls.addEventListener('focusin', focus);
    controls.addEventListener('focusout', blur);
    document.addEventListener('visibilitychange', sync);
    preference.addEventListener('change', sync);
    sync();
    return () => {
      clearInterval(interval);
      observer.disconnect();
      controls.removeEventListener('mouseenter', enter);
      controls.removeEventListener('mouseleave', leave);
      controls.removeEventListener('focusin', focus);
      controls.removeEventListener('focusout', blur);
      document.removeEventListener('visibilitychange', sync);
      preference.removeEventListener('change', sync);
    };
  }, [paused, t.steps.length]);

  return (
    <aside ref={containerRef} aria-labelledby="home-flow-title" data-stage={stage}
      className="w-full max-w-[520px] mx-auto rounded-3xl bg-gradient-to-b from-[#082214]/95 to-[#030d07]/95 border border-champagne/25 shadow-[0_20px_50px_rgba(0,0,0,0.5)] p-5 sm:p-6 relative overflow-hidden">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-champagne/50 to-transparent" />
      <h2 id="home-flow-title" className="min-h-14 text-lg font-bold text-white leading-snug">{t.title}</h2>
      <div className="grid grid-cols-2 gap-4 relative mt-4">
        <div className={`min-w-0 rounded-2xl bg-[#061c0e] border p-3 sm:p-4 min-h-52 flex flex-col items-center justify-between transition-colors duration-700 motion-reduce:transition-none ${stage !== 1 ? 'border-[#4ee48b]/70' : 'border-[#1f794d]/40'}`}>
          <h3 className="min-h-10 text-center text-xs sm:text-sm font-semibold text-[#80f2b0]">{t.dataDomain}</h3>
          <div aria-hidden="true" className={`w-14 h-16 rounded-xl border border-[#4ee48b]/60 bg-[#092915] flex flex-col items-center justify-center gap-1.5 transition-opacity duration-700 motion-reduce:transition-none ${stage !== 1 ? 'opacity-100' : 'opacity-50'}`}>
            <span className="w-8 h-1 rounded bg-[#4ee48b]" />
            <span className="w-6 h-1 rounded bg-[#80f2b0]/50" />
            <Lock className="w-4 h-4 mt-1 text-[#80f2b0]" />
          </div>
          <p className="mt-3 text-sm font-bold text-white">CovarPri</p>
          <p className="mt-2 text-center text-xs text-[#80f2b0] leading-relaxed">{t.dataBoundary}</p>
        </div>
        <div aria-hidden="true" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full border border-[#4ee48b]/60 bg-[#05160b] flex items-center justify-center text-[#80f2b0]">
          <ArrowRight className={`w-4 h-4 transition-transform duration-700 motion-reduce:transition-none ${stage === 2 ? 'rotate-180' : ''}`} />
        </div>
        <div className={`min-w-0 rounded-2xl bg-[#171c15] border p-3 sm:p-4 min-h-52 flex flex-col items-center justify-between transition-colors duration-700 motion-reduce:transition-none ${stage === 1 ? 'border-champagne/80' : 'border-champagne/30'}`}>
          <h3 className="min-h-10 text-center text-xs sm:text-sm font-semibold text-champagne">{t.executionDomain}</h3>
          <div aria-hidden="true" className="w-14 h-16 rounded-xl border border-champagne/60 bg-champagne/5 flex flex-col items-center justify-center gap-2">
            <Cpu className="w-5 h-5 text-champagne" />
            <div className="grid grid-cols-3 gap-1">
              {Array.from({ length: 9 }, (_, index) => (
                <span key={index} className={`w-1.5 h-1.5 rounded-full transition-colors duration-700 motion-reduce:transition-none ${stage === 1 ? 'bg-champagne' : 'bg-champagne/30'}`} />
              ))}
            </div>
          </div>
          <p className="mt-3 text-sm font-bold text-white">EnclaveX</p>
          <p className="mt-2 text-center text-xs text-champagne leading-relaxed">{t.executionBoundary}</p>
        </div>
      </div>
      <div ref={controlsRef} className="grid grid-cols-3 gap-2 mt-5">
        {t.steps.map((step, index) => (
          <button key={step.title} type="button" aria-pressed={stage === index}
            aria-controls={`home-flow-step-${index}`} onClick={() => setStage(index)}
            className={`min-h-12 min-w-0 px-2 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors motion-reduce:transition-none ${stage === index ? 'bg-[#4ee48b] text-[#05160b]' : 'bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white'}`}>
            <span className="block text-[10px] mb-0.5">{index + 1}</span>{step.title}
          </button>
        ))}
      </div>
      <div className="grid min-h-[4.5rem] mt-4">
        {t.steps.map((step, index) => (
          <p key={step.title} id={`home-flow-step-${index}`} aria-hidden={stage !== index}
            className={`col-start-1 row-start-1 text-sm text-gray-200 leading-6 ${stage === index ? 'visible' : 'invisible'}`}>{step.description}</p>
        ))}
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-[#1f794d]/30 pt-2">
        {onExploreTechnology && (
          <button onClick={onExploreTechnology} className="min-h-11 inline-flex items-center gap-2 text-sm font-semibold text-[#80f2b0] hover:text-white">
            <ShieldCheck aria-hidden="true" className="w-4 h-4 shrink-0" />{t.explore}
          </button>
        )}
        <button type="button" aria-label={paused ? t.resume : t.pause} aria-pressed={paused}
          onClick={() => setPaused(previous => !previous)} className="min-h-11 min-w-11 rounded-xl inline-flex items-center justify-center text-gray-300 hover:bg-white/10 hover:text-white shrink-0">
          {paused ? <Play aria-hidden="true" className="w-4 h-4" /> : <Pause aria-hidden="true" className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
};

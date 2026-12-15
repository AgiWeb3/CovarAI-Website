import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import type { Language } from '../types';
import { homeCopy } from '../utils/home';
import { initialInquiryNeed, inquiryCopy, inquiryRequestType, type InquiryContext, type InquiryNeed } from '../utils/inquiry';
import { createLeadSubmission, submitLead } from '../utils/lead';
import { trackEvent } from '../utils/analytics';
import { inquiryAnalyticsDetail } from '../utils/analytics-events';
import { deploymentCopy } from '../utils/deployment';

interface DemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  context?: InquiryContext;
}
const defaultContext: InquiryContext = { source: 'navigation' };
const needs: InquiryNeed[] = ['workflow', 'privacy', 'execution', 'agent', 'assessment'];

export function DemoModal({ isOpen, onClose, lang, context = defaultContext }: DemoModalProps) {
  const t = inquiryCopy[lang];
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [need, setNeed] = useState<InquiryNeed>(() => initialInquiryNeed(context));
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [leadId, setLeadId] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const submissionIdRef = useRef<string | null>(null);
  const startedRef = useRef(false);
  const activeRef = useRef(false);
  const submittingRef = useRef(false);
  const successRef = useRef<HTMLHeadingElement>(null);
  const detail = inquiryAnalyticsDetail(context);

  useEffect(() => {
    if (!isOpen) return;
    activeRef.current = true;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.querySelector('button')?.focus();
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); onClose(); return; }
      if (event.key !== 'Tab') return;
      const elements = [...(dialogRef.current?.querySelectorAll<HTMLElement>('button, input, select, a[href]') ?? [])]
        .filter(element => element.tabIndex >= 0 && !element.matches(':disabled') && element.getClientRects().length > 0);
      const first = elements[0];
      const last = elements.at(-1);
      if (!first || !last) return;
      if (!dialogRef.current?.contains(document.activeElement)) { event.preventDefault(); first.focus(); }
      else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', keydown);
    return () => {
      activeRef.current = false;
      document.removeEventListener('keydown', keydown);
      document.body.style.overflow = overflow;
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, [isOpen, onClose]);

  useEffect(() => { if (leadId) successRef.current?.focus(); }, [leadId]);

  if (!isOpen) return null;
  const changed = () => { submissionIdRef.current = null; };
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    setLoading(true);
    setError('');
    try {
      submissionIdRef.current ??= crypto.randomUUID();
      const response = await submitLead(createLeadSubmission({
        submissionId: submissionIdRef.current, name, company, email,
        requestType: inquiryRequestType(lang, need, context), language: lang, consent,
        website: String(new FormData(event.currentTarget).get('website') ?? ''),
      }));
      if (!activeRef.current) return;
      submissionIdRef.current = null;
      setLeadId(response.id);
      trackEvent('form_success', detail);
    } catch {
      if (!activeRef.current) { console.warn('Inquiry submission failed after the dialog closed.'); return; }
      setError(t.error);
      trackEvent('form_failure', detail);
    } finally { submittingRef.current = false; if (activeRef.current) setLoading(false); }
  };
  const copyReference = async () => {
    setCopyError(false);
    try { await navigator.clipboard.writeText(leadId); if (activeRef.current) setCopied(true); }
    catch { setCopyError(true); }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-black/80">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="demo-title" className="w-full max-w-lg max-h-[calc(100dvh-2rem)] flex flex-col bg-[#061c0e] border border-[#1f794d]/60 rounded-3xl shadow-xl overflow-hidden">
        <div className="shrink-0 px-4 sm:px-6 py-3 border-b border-[#1f794d]/30 flex items-center justify-between gap-3">
          <h2 id="demo-title" className="text-lg font-semibold text-white">{t.title}</h2>
          <button onClick={onClose} aria-label={t.close} className="min-h-11 min-w-11 shrink-0 inline-flex items-center justify-center rounded-full text-gray-300 hover:bg-white/10"><X aria-hidden="true" className="w-5 h-5" /></button>
        </div>
        <div className="min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6">
          {leadId ? <div className="py-5 space-y-5">
            <CheckCircle2 aria-hidden="true" className="w-10 h-10 text-[#4ee48b]" />
            <h3 ref={successRef} tabIndex={-1} className="text-xl font-bold text-white" role="status">{t.success}</h3>
            <p className="text-base text-gray-200 leading-relaxed">{t.next}</p>
            <p className="text-sm text-gray-300">{t.reference}: <span className="font-mono text-white select-all">{leadId}</span></p>
            <button onClick={copyReference} className="min-h-11 px-5 py-2 rounded-full border border-[#4ee48b]/50 text-[#80f2b0]">{copied ? t.copied : t.copy}</button>
            {copyError && <p role="alert" className="text-sm text-rose-300">{t.copyError}</p>}
          </div> : <form onSubmit={submit} onFocus={() => {
            if (!startedRef.current) { startedRef.current = true; trackEvent('form_start', detail); }
          }} className="space-y-5">
            <p className="text-base text-gray-200 leading-relaxed">{t.description}</p>
            {(context.source === 'product' || context.source === 'architecture') && <p className="text-sm font-semibold text-[#80f2b0]">
              {context.product}{context.source === 'architecture' && ` · ${t.sources.architecture}`}
            </p>}
            {context.source === 'tco' && <p className="text-sm font-semibold text-[#80f2b0]">{t.sources.tco}</p>}
            {context.source === 'deployment' && <p className="text-sm font-semibold text-[#80f2b0]">{deploymentCopy[lang].modes[context.mode].name} · {t.sources.deployment}</p>}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[10000px]" />
            <fieldset disabled={loading} className="space-y-4">
              <div><label htmlFor="inquiry-name" className="block text-sm text-gray-200 mb-2">{t.name}</label>
                <input id="inquiry-name" value={name} onChange={event => { setName(event.target.value); changed(); }} required maxLength={120} autoComplete="name"
                  className="w-full min-h-12 px-4 py-3 rounded-xl bg-[#05160b] border border-[#1f794d]/60 text-white text-base focus:outline-2 focus:outline-[#4ee48b]" /></div>
              <div><label htmlFor="inquiry-company" className="block text-sm text-gray-200 mb-2">{t.company}</label>
                <input id="inquiry-company" value={company} onChange={event => { setCompany(event.target.value); changed(); }} required maxLength={200} autoComplete="organization"
                  className="w-full min-h-12 px-4 py-3 rounded-xl bg-[#05160b] border border-[#1f794d]/60 text-white text-base focus:outline-2 focus:outline-[#4ee48b]" /></div>
              <div><label htmlFor="inquiry-email" className="block text-sm text-gray-200 mb-2">{t.email}</label>
                <input id="inquiry-email" type="email" value={email} onChange={event => { setEmail(event.target.value); changed(); }} required maxLength={254} autoComplete="email"
                  className="w-full min-h-12 px-4 py-3 rounded-xl bg-[#05160b] border border-[#1f794d]/60 text-white text-base focus:outline-2 focus:outline-[#4ee48b]" /></div>
              <div><label htmlFor="inquiry-need" className="block text-sm text-gray-200 mb-2">{t.need}</label>
                <select id="inquiry-need" value={need} onChange={event => {
                  const selected = needs.find(value => value === event.target.value);
                  if (selected) { setNeed(selected); changed(); }
                }} className="w-full min-h-12 px-4 py-3 rounded-xl bg-[#05160b] border border-[#1f794d]/60 text-white text-base">
                  {needs.map(value => <option key={value} value={value}>{t.needs[value]}</option>)}
                </select></div>
              <p className="text-sm text-gray-300 leading-relaxed">{homeCopy[lang].contact.note}</p>
              <label className="flex items-start gap-3 text-sm text-gray-200 leading-relaxed">
                <input type="checkbox" checked={consent} onChange={event => { setConsent(event.target.checked); changed(); }} required className="mt-1 accent-[#4ee48b]" />
                <span>{lang === 'en' ? 'I agree that CovarAI may use this information to respond to my inquiry. ' : lang === 'zh-TW' ? '我同意 CovarAI 使用這些資訊回覆本次諮詢。' : '我同意 CovarAI 使用这些信息回复本次咨询。'}
                  <a href="/privacy.html" target="_blank" rel="noopener noreferrer" className="text-[#80f2b0] underline">{homeCopy[lang].contact.privacy}</a>
                </span>
              </label>
            </fieldset>
            {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
            <button type="submit" disabled={loading || !consent} className="w-full min-h-12 py-3 rounded-full bg-[#4ee48b] text-[#05160b] font-semibold disabled:opacity-50">{loading ? t.submitting : t.submit}</button>
          </form>}
        </div>
      </div>
    </div>
  );
}

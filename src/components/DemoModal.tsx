import React, { useState, useEffect, useRef } from 'react';
import { Language } from '../types';
import { translations } from '../translations';
import { X, Sparkles, Building, User, Mail, CheckCircle2, Lock } from 'lucide-react';
import { createLeadSubmission, submitLead } from '../utils/lead';
import { trackEvent } from '../utils/analytics';

interface DemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  initialScenario?: string;
}

export const DemoModal: React.FC<DemoModalProps> = ({
  isOpen,
  onClose,
  lang,
  initialScenario,
}) => {
  const currentTrans = translations[lang] || translations['zh-CN'];
  const cta = currentTrans.deployment?.ctaSection || translations['zh-CN'].deployment.ctaSection;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [tier, setTier] = useState(initialScenario || cta?.tierOptions?.[0] || 'POC');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [leadId, setLeadId] = useState('');
  const submissionIdRef = useRef<string | null>(null);
  const formStartedRef = useRef(false);

  useEffect(() => {
    if (isOpen) formStartedRef.current = false;
  }, [isOpen]);

  useEffect(() => {
    if (initialScenario) {
      setTier(initialScenario);
    } else if (cta?.tierOptions?.[0]) {
      setTier(cta.tierOptions[0]);
    }
  }, [initialScenario, lang, cta]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const form = e.currentTarget;
    const submissionId = submissionIdRef.current ?? crypto.randomUUID();
    submissionIdRef.current = submissionId;

    try {
      const response = await submitLead(createLeadSubmission({
        submissionId,
        name,
        company,
        email,
        requestType: tier,
        language: lang,
        consent,
        website: String(new FormData(form).get('website') ?? ''),
      }));
      submissionIdRef.current = null;
      setLeadId(response.id);
      setSubmitted(true);
      trackEvent('form_success');
      setTimeout(() => {
        setSubmitted(false);
        setLeadId('');
        onClose();
      }, 2500);
    } catch {
      trackEvent('form_failure');
      setError(
        lang === 'en'
          ? 'We could not submit your request. Please try again.'
          : lang === 'zh-TW'
          ? '提交失敗，請稍後重試。'
          : '提交失败，请稍后重试。',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xl animate-fade-in">
      <div role="dialog" aria-modal="true" aria-labelledby="demo-title" className="relative w-full max-w-lg max-h-[calc(100dvh-2rem)] flex flex-col bg-[#061c0e] border border-[#1f794d]/60 rounded-3xl shadow-[0_0_50px_rgba(78,228,139,0.2)] overflow-hidden">
        {/*Header */}
        <div className="shrink-0 px-4 sm:px-6 py-3 border-b border-[#1f794d]/30 flex items-center justify-between gap-2 bg-[#05160b]">
          <div className="min-w-0 flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-[#092915] text-[#4ee48b] border border-[#1f794d]">
              <Sparkles className="w-4 h-4" />
            </div>
            <h3 id="demo-title" className="text-base font-bold text-white">
              {lang === 'en' ? 'Request an enterprise evaluation' : lang === 'zh-TW' ? '申請企業方案評估' : '申请企业方案评估'}
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label={lang === 'en' ? 'Close' : lang === 'zh-TW' ? '關閉' : '关闭'}
            className="min-h-11 min-w-11 shrink-0 flex items-center justify-center p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6">
          {submitted ? (
            <div className="py-8 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-[#4ee48b] mx-auto" />
              <h4 className="text-lg font-bold text-white">
                {cta.successMsg}
              </h4>
              <p className="text-xs text-gray-400 font-mono">
                {lang === 'en' ? `Request reference: ${leadId}` : `申请编号：${leadId}`}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} onFocus={() => {
              if (!formStartedRef.current) {
                formStartedRef.current = true;
                trackEvent('form_start');
              }
            }} className="space-y-4">
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute -left-[10000px]"
              />
              <p className="text-xs text-gray-300 leading-relaxed mb-2">
                {cta.finalSubtitle}
              </p>

              {/* Quick Low-Friction Mode Switcher */}
              <div className="grid grid-cols-3 gap-2 pb-1">
                {(cta?.tierOptions || []).slice(0, 3).map((opt, idx) => {
                  const shortLabels =
                    lang === 'en'
                      ? ['🔑 Sandbox Evaluation', '📄 Executive Brief', '🛡️ 7-Day POC']
                      : lang === 'zh-TW'
                      ? ['🔑 沙箱評估', '📄 高管簡報', '🛡️ 7天 POC']
                      : ['🔑 沙箱评估', '📄 高管简报', '🛡️ 7天 POC'];
                  const isActive = tier === opt;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setTier(opt);
                        submissionIdRef.current = null;
                      }}
                      className={`py-2 px-2 rounded-xl text-[11px] font-mono font-bold border transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#4ee48b] text-[#05160b] border-[#4ee48b] shadow-md'
                          : 'bg-[#05160b] text-gray-300 border-[#1f794d]/40 hover:border-[#4ee48b]/50'
                      }`}
                    >
                      {shortLabels[idx]}
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-400 mb-1">
                  {lang === 'en' ? 'Your Name & Title' : '姓名 / 职位'}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      submissionIdRef.current = null;
                    }}
                    placeholder={cta.namePlaceholder}
                    maxLength={120}
                    autoComplete="name"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#05160b] border border-[#1f794d]/40 text-white text-xs focus:border-[#4ee48b] focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-400 mb-1">
                  {lang === 'en' ? 'Organization / Firm' : '机构 / 律所 / 医院名称'}
                </label>
                <div className="relative">
                  <Building className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => {
                      setCompany(e.target.value);
                      submissionIdRef.current = null;
                    }}
                    placeholder={cta.companyPlaceholder}
                    maxLength={200}
                    autoComplete="organization"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#05160b] border border-[#1f794d]/40 text-white text-xs focus:border-[#4ee48b] focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-400 mb-1">
                  {lang === 'en' ? 'Business Work Email' : '商务工作邮箱'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      submissionIdRef.current = null;
                    }}
                    placeholder={cta.emailPlaceholder}
                    maxLength={254}
                    autoComplete="email"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#05160b] border border-[#1f794d]/40 text-white text-xs focus:border-[#4ee48b] focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-400 mb-1">
                  {lang === 'en' ? 'Desired Solution / Architecture' : '目标方案 / 部署模式'}
                </label>
                <select
                  value={tier}
                  onChange={(e) => {
                    setTier(e.target.value);
                    submissionIdRef.current = null;
                  }}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#05160b] border border-[#1f794d]/40 text-gray-200 text-xs focus:border-[#4ee48b] focus:outline-none"
                >
                  {tier && !(cta?.tierOptions || []).includes(tier) && <option value={tier}>{tier}</option>}
                  {(cta?.tierOptions || []).map((opt, idx) => (
                    <option key={idx} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-start gap-2 text-[11px] leading-relaxed text-gray-300">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.target.checked);
                    submissionIdRef.current = null;
                  }}
                  required
                  className="mt-0.5 accent-[#4ee48b]"
                />
                <span>
                  {lang === 'en'
                    ? 'I agree that CovarAI may use this information to respond to my inquiry. '
                    : lang === 'zh-TW'
                    ? '我同意 CovarAI 使用這些資訊回覆本次諮詢。'
                    : '我同意 CovarAI 使用这些信息回复本次咨询。'}
                  <a
                    href="/privacy.html"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#80f2b0] underline underline-offset-2"
                  >
                    {lang === 'en' ? 'Privacy notice' : lang === 'zh-TW' ? '隱私說明' : '隐私说明'}
                  </a>
                </span>
              </label>

              {error && (
                <p role="alert" className="text-xs text-rose-300">
                  {error}
                </p>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading || !consent}
                  className="w-full py-3 rounded-xl bg-[#4ee48b] hover:bg-[#38d677] text-[#05160b] font-bold text-xs sm:text-sm shadow-xl shadow-[#4ee48b]/20 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                >
                  {loading ? cta.submitting : cta.submitBtn}
                </button>
              </div>

              <div className="text-center text-[11px] font-mono text-gray-400 flex items-center justify-center gap-1 pt-1">
                <Lock className="w-3 h-3 text-[#4ee48b]" />
                <span>{cta.guarantee}</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

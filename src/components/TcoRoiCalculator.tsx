import React, { useState } from 'react';
import { ArrowRight, Download } from 'lucide-react';
import type { Language } from '../types';
import type { InquiryContext } from '../utils/inquiry';
import { calculateTco, tcoFields, tcoLimits, validTcoValue, type TcoField, type TcoInputs } from '../utils/tco';

interface TcoCopy {
  tag: string; title: string; description: string; currency: string; horizon: string; year: string;
  fields: Record<TcoField, string>; private: string; covar: string; total: string; fixed: string; usage: string;
  less: string; more: string; same: string; empty: string; crossing: string; noCrossing: string; above: string;
  tokens: string; error: string; export: string; action: string; formula: string; currencyChanged: string; identical: string; outsideRange: string;
}

export const tcoCopy: Record<Language, TcoCopy> = {
  'zh-CN': {
    tag: 'TCO · 企业 AI 成本决策', title: '用您的预算，算清机密推理的投入。',
    description: '填入采购预算、运营投入与服务报价，比较自建推理与 CovarAI 接入的总拥有成本。全部金额按所选币种输入，测算在您的浏览器中完成。',
    currency: '币种', horizon: '评估周期', year: '年',
    fields: { monthlyTokens: '每月调用量（百万 Token）', privateSetup: '硬件与建设一次性投入', privateMonthly: '每月固定费用（运维、电力、软件）', privateRate: '每百万 Token 额外推理变动成本', covarSetup: '接入与实施一次性投入', covarMonthly: '每月服务与运维固定费用', covarRate: '每百万 Token 推理与保护费用' },
    private: '自建推理', covar: 'CovarAI 接入', total: '总拥有成本', fixed: '建设与固定费用', usage: '用量费用',
    less: '预计减少支出', more: '预计增加支出', same: '两条路径成本相同', empty: '填入两条路径的成本，开始比较。',
    crossing: '成本相等时的月调用量', noCrossing: '当前成本曲线在非负用量下没有交点。', above: '超过此用量，成本更低的路径：',
    tokens: '百万 Token / 月', error: '请为所有输入填写范围内的非负数；输入上限显示在对应字段下方。',
    export: '下载测算结果', action: '讨论我的成本与接入方案', formula: '总成本 = 一次性投入 + 月数 ×（每月固定费用 + 月调用量 × 单位推理费用）',
    currencyChanged: '币种已切换，金额已清零。请填写对应币种的预算与报价。',
    identical: '在所有调用量下，两条路径的总成本均相同。',
    outsideRange: '交点超出当前可输入的月调用量范围。',
  },
  'zh-TW': {
    tag: 'TCO · 企業 AI 成本決策', title: '用您的預算，算清機密推理的投入。',
    description: '填入採購預算、營運投入與服務報價，比較自建推理與 CovarAI 整合的總擁有成本。全部金額按所選幣種輸入，測算在您的瀏覽器中完成。',
    currency: '幣種', horizon: '評估週期', year: '年',
    fields: { monthlyTokens: '每月呼叫量（百萬 Token）', privateSetup: '硬體與建置一次性投入', privateMonthly: '每月固定費用（維運、電力、軟體）', privateRate: '每百萬 Token 額外推理變動成本', covarSetup: '整合與實施一次性投入', covarMonthly: '每月服務與維運固定費用', covarRate: '每百萬 Token 推理與保護費用' },
    private: '自建推理', covar: 'CovarAI 整合', total: '總擁有成本', fixed: '建置與固定費用', usage: '用量費用',
    less: '預計減少支出', more: '預計增加支出', same: '兩條路徑成本相同', empty: '填入兩條路徑的成本，開始比較。',
    crossing: '成本相等時的月呼叫量', noCrossing: '目前成本曲線在非負用量下沒有交點。', above: '超過此用量，成本更低的路徑：',
    tokens: '百萬 Token / 月', error: '請為所有輸入填寫範圍內的非負數；輸入上限顯示在對應欄位下方。',
    export: '下載測算結果', action: '討論我的成本與整合方案', formula: '總成本 = 一次性投入 + 月數 ×（每月固定費用 + 月呼叫量 × 單位推理費用）',
    currencyChanged: '幣種已切換，金額已歸零。請填寫對應幣種的預算與報價。',
    identical: '在所有呼叫量下，兩條路徑的總成本均相同。',
    outsideRange: '交點超出目前可輸入的月呼叫量範圍。',
  },
  en: {
    tag: 'TCO · Enterprise AI cost decisions', title: 'Put your confidential inference investment into numbers.',
    description: 'Enter procurement budgets, operating costs and service quotes to compare self-hosted inference with CovarAI integration. Enter all amounts in the selected currency. Calculations stay in your browser.',
    currency: 'Currency', horizon: 'Evaluation period', year: 'years',
    fields: { monthlyTokens: 'Monthly volume (million tokens)', privateSetup: 'One-time hardware and setup', privateMonthly: 'Monthly fixed operations, power and software', privateRate: 'Additional variable inference cost per million tokens', covarSetup: 'One-time integration and implementation', covarMonthly: 'Monthly fixed service and operations', covarRate: 'Inference and protection cost per million tokens' },
    private: 'Self-hosted inference', covar: 'CovarAI integration', total: 'Total cost of ownership', fixed: 'Setup and fixed costs', usage: 'Usage costs',
    less: 'Projected cost reduction', more: 'Projected cost increase', same: 'Both paths have the same cost', empty: 'Enter the costs of both paths to start comparing.',
    crossing: 'Monthly volume at equal cost', noCrossing: 'These cost curves do not cross at a non-negative volume.', above: 'Lower-cost path above this volume:',
    tokens: 'million tokens / month', error: 'Enter a non-negative number within the displayed limit for every field.',
    export: 'Download calculation', action: 'Discuss my costs and integration', formula: 'Total cost = setup + months × (monthly fixed costs + monthly volume × unit inference cost)',
    currencyChanged: 'Currency changed and monetary inputs reset. Enter budgets and quotes in the new currency.',
    identical: 'Both paths cost the same at every volume.',
    outsideRange: 'The intersection lies beyond the supported monthly volume range.',
  },
};

const initialValues: Record<TcoField, string> = {
  monthlyTokens: '100', privateSetup: '0', privateMonthly: '0', privateRate: '0',
  covarSetup: '0', covarMonthly: '0', covarRate: '0',
};

export function TcoRoiCalculator({ lang, onRequestDemo }: { lang: Language; onRequestDemo: (context?: InquiryContext) => void }) {
  const t = tcoCopy[lang];
  const [values, setValues] = useState(initialValues);
  const [years, setYears] = useState<TcoInputs['years']>(3);
  const [currency, setCurrency] = useState<'CNY' | 'USD'>('CNY');
  const [currencyChanged, setCurrencyChanged] = useState(false);
  const locale = lang === 'en' ? 'en-US' : lang;
  const money = (value: number) => new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 2 }).format(value);
  const number = (value: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value);
  const horizon = (value: number) => `${value} ${lang === 'en' && value === 1 ? 'year' : t.year}`;
  const invalid = (field: TcoField) => !values[field].trim() || !validTcoValue(field, Number(values[field]));
  const isValid = tcoFields.every(field => !invalid(field));
  const result = isValid ? calculateTco({
    years, monthlyTokens: Number(values.monthlyTokens),
    privateSetup: Number(values.privateSetup), privateMonthly: Number(values.privateMonthly), privateRate: Number(values.privateRate),
    covarSetup: Number(values.covarSetup), covarMonthly: Number(values.covarMonthly), covarRate: Number(values.covarRate),
  }) : null;
  const hasCosts = result !== null && (result.privateTotal > 0 || result.covarTotal > 0);
  const differenceLabel = result && result.savings > 0 ? t.less : result && result.savings < 0 ? t.more : t.same;
  const crossingDescription = result?.equalAtAllVolumes ? t.identical : result?.breakEvenOutsideRange ? t.outsideRange : t.noCrossing;
  const input = (field: TcoField) => <label key={field} htmlFor={`tco-${field}`} className="block min-w-0 text-sm text-gray-200">
    {t.fields[field]}
    <input id={`tco-${field}`} type="number" inputMode="decimal" min="0" max={tcoLimits[field]} step="any" required
      value={values[field]} aria-invalid={invalid(field)} aria-describedby={invalid(field) ? `tco-error tco-limit-${field}` : undefined}
      onChange={event => setValues(previous => ({ ...previous, [field]: event.target.value }))}
      className="mt-2 block w-full min-h-12 rounded-xl border border-[#4ee48b]/30 bg-[#020a05] px-3 py-2 text-base text-white focus:outline-2 focus:outline-[#80f2b0]" />
    {invalid(field) && <span id={`tco-limit-${field}`} className="mt-2 block text-[#ffc5a3]">0 – {number(tcoLimits[field])}</span>}
  </label>;
  const download = () => {
    if (!result) return;
    const text = [
      `CovarAI — ${t.total}`, `${t.currency}: ${currency}`, `${t.horizon}: ${horizon(years)}`,
      ...tcoFields.map(field => `${t.fields[field]}: ${values[field]}`),
      `${t.private}: ${money(result.privateTotal)}`, `${t.covar}: ${money(result.covarTotal)}`,
      `${differenceLabel}: ${money(Math.abs(result.savings))}`,
      result.savingsPercent === null ? '' : `${number(Math.abs(result.savingsPercent))}%`,
      result.breakEvenTokens === null ? crossingDescription : `${t.crossing}: ${number(result.breakEvenTokens)} ${t.tokens}\n${t.above} ${result.covarCheaperAbove ? t.covar : t.private}`,
      t.formula,
    ].filter(Boolean).join('\n');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `CovarAI-TCO-${lang}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <section id="tco" aria-labelledby="tco-title" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 scroll-mt-24">
    <p className="brand-eyebrow text-sm font-medium">{t.tag}</p>
    <h2 id="tco-title" className="mt-3 max-w-4xl text-2xl sm:text-3xl font-bold text-white">{t.title}</h2>
    <p className="mt-4 max-w-3xl text-gray-300 leading-relaxed">{t.description}</p>
    <div className="mt-7 rounded-3xl border border-[#4ee48b]/30 bg-[#061c0e]/70 p-5 sm:p-8">
      <div className="grid sm:grid-cols-3 gap-5">
        {input('monthlyTokens')}
        <label htmlFor="tco-years" className="text-sm text-gray-200">{t.horizon}
          <select id="tco-years" value={years} onChange={event => {
            const value = Number(event.target.value);
            if (value !== 1 && value !== 3 && value !== 5) throw new RangeError('Unsupported TCO horizon.');
            setYears(value);
          }} className="mt-2 block w-full min-h-12 rounded-xl border border-[#4ee48b]/30 bg-[#020a05] px-3 text-base text-white">
            {[1, 3, 5].map(year => <option key={year} value={year}>{horizon(year)}</option>)}
          </select>
        </label>
        <label htmlFor="tco-currency" className="text-sm text-gray-200">{t.currency}
          <select id="tco-currency" value={currency} onChange={event => {
            const value = event.target.value;
            if (value !== 'USD' && value !== 'CNY') throw new RangeError('Unsupported TCO currency.');
            setCurrency(value);
            setValues(previous => ({ ...initialValues, monthlyTokens: previous.monthlyTokens }));
            setCurrencyChanged(true);
          }} className="mt-2 block w-full min-h-12 rounded-xl border border-[#4ee48b]/30 bg-[#020a05] px-3 text-base text-white">
            <option value="CNY">CNY</option><option value="USD">USD</option>
          </select>
        </label>
      </div>
      {currencyChanged && <p role="status" className="mt-4 text-sm text-gray-200">{t.currencyChanged}</p>}
      <div className="mt-7 grid md:grid-cols-2 gap-6">
        {([
          { id: 'private', title: t.private, fields: ['privateSetup', 'privateMonthly', 'privateRate'] },
          { id: 'covar', title: t.covar, fields: ['covarSetup', 'covarMonthly', 'covarRate'] },
        ] satisfies { id: 'private' | 'covar'; title: string; fields: TcoField[] }[]).map(path => <fieldset key={path.id} className="min-w-0 rounded-2xl border border-white/10 p-5">
          <legend className={`px-2 text-lg font-semibold ${path.id === 'private' ? 'text-champagne' : 'text-[#80f2b0]'}`}>{path.title}</legend>
          <div className="space-y-5">{path.fields.map(input)}</div>
        </fieldset>)}
      </div>
      {!result && <p id="tco-error" role="alert" className="mt-5 text-sm text-[#ffc5a3]">{t.error}</p>}
      {result && <div className="mt-8 border-t border-white/10 pt-7" aria-live="polite" aria-atomic="true">
        {!hasCosts && <p className="mb-5 text-gray-300">{t.empty}</p>}
        <div className="grid md:grid-cols-2 gap-6">
          {[
            { name: t.private, id: 'private', total: result.privateTotal, fixed: result.privateFixed, usage: result.privateUsage },
            { name: t.covar, id: 'covar', total: result.covarTotal, fixed: result.covarFixed, usage: result.covarUsage },
          ].map(path => <div key={path.id} className="min-w-0">
            <h3 className="text-base font-semibold text-white">{path.name} · {t.total}</h3>
            <p id={`tco-${path.id}-total`} className={`mt-3 text-2xl sm:text-3xl font-bold break-words ${path.id === 'private' ? 'text-champagne' : 'text-[#80f2b0]'}`}>{money(path.total)}</p>
            <div aria-hidden="true" className="mt-4 h-2 rounded-full bg-white/10 overflow-hidden">
              <div className={`h-full rounded-full ${path.id === 'private' ? 'bg-champagne' : 'bg-[#4ee48b]'}`} style={{ width: `${path.total / Math.max(result.privateTotal, result.covarTotal, 1) * 100}%` }} />
            </div>
            <dl className="mt-4 space-y-2 text-sm text-gray-300">
              <div className="flex flex-wrap justify-between gap-2"><dt>{t.fixed}</dt><dd>{money(path.fixed)}</dd></div>
              <div className="flex flex-wrap justify-between gap-2"><dt>{t.usage}</dt><dd>{money(path.usage)}</dd></div>
            </dl>
          </div>)}
        </div>
        {hasCosts && <div className="mt-7 rounded-2xl bg-[#0d301b] p-5">
          <h3 className="text-base font-semibold text-white">{differenceLabel}</h3>
          <p id="tco-difference" className="mt-2 text-2xl font-bold text-[#80f2b0] break-words">{money(Math.abs(result.savings))}
            {result.savingsPercent !== null && <span className="ml-3 text-lg">({number(Math.abs(result.savingsPercent))}%)</span>}
          </p>
          <p id="tco-crossing" className="mt-4 text-sm text-gray-200 leading-relaxed">{result.breakEvenTokens === null ? crossingDescription : <>
            {t.crossing}: {number(result.breakEvenTokens)} {t.tokens}<br />{t.above} {result.covarCheaperAbove ? t.covar : t.private}
          </>}</p>
        </div>}
      </div>}
      <p className="mt-6 text-sm text-gray-300 leading-relaxed">{t.formula}</p>
      <div className="mt-6 flex flex-wrap gap-4">
        <button onClick={() => onRequestDemo({ source: 'tco' })} className="min-h-12 rounded-full bg-[#4ee48b] px-5 py-3 font-bold text-[#05160b] inline-flex items-center gap-2">
          {t.action}<ArrowRight aria-hidden="true" className="w-4 h-4 shrink-0" />
        </button>
        <button onClick={download} disabled={!result || !hasCosts} className="min-h-12 rounded-full border border-[#4ee48b]/30 px-5 py-3 text-sm font-semibold text-[#80f2b0] disabled:opacity-50 inline-flex items-center gap-2">
          <Download aria-hidden="true" className="w-4 h-4 shrink-0" />{t.export}
        </button>
      </div>
    </div>
  </section>;
}

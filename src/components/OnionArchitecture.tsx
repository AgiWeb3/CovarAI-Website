import React, { useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import type { Language } from '../types';
import type { InquiryContext } from '../utils/inquiry';
import { routePath } from '../utils/routes';

const layers = ['CovarGate', 'EnclaveX', 'CovarPri'] as const;
type Layer = (typeof layers)[number];
interface OnionCopy {
  tag: string; title: string; description: string; core: string; select: string; connection: string;
  layers: Record<Layer, { name: string; description: string; connection: string }>;
  team: string; teamDescription: string; teamLink: string; action: string;
}
export const onionCopy: Record<Language, OnionCopy> = {
  'zh-CN': {
    tag: '洋葱式纵深防御', title: '从调用边界到推理核心，层层协作保护。',
    description: '像洋葱一样组织保护层：外层约束调用与动作，中层建立可信执行环境，核心保护推理数据。以机密推理为中心，让权限、环境与数据保护形成一套体系。',
    core: '机密推理', select: '选择安全保护层', connection: '为什么需要层间协作',
    layers: {
      CovarGate: { name: '外层 · 调用与权限', description: '由 CovarGate 连接身份、模型与工具权限、人工审批和审计，明确谁可以调用什么、执行什么动作。', connection: '将获授权的请求连接到机密推理流程，让调用治理与敏感数据保护协作。' },
      EnclaveX: { name: '中层 · 可信执行', description: '由 EnclaveX 承载机密推理，连接运行环境验证、密钥管理与部署设计，建立推理执行的信任边界。', connection: '让环境验证与数据保护协作，明确推理过程中数据与密钥的控制边界。' },
      CovarPri: { name: '核心 · 推理数据', description: '由 CovarPri 面向可控模型保护推理数据与张量，围绕业务任务明确模型可见范围。', connection: '与可信执行、权限治理组合，让保护覆盖敏感数据、运行环境与 Agent 动作。' },
    },
    team: 'CovarTeam · 贯穿评测与验证', teamDescription: '上线前通过红队评测与 AI-BOM 检查识别风险，形成 CT-2 签名准入证据；通过修复回归支持持续验证，为整套安全体系提供可追溯的评测依据。',
    teamLink: '了解 CovarTeam', action: '讨论这套保护方案',
  },
  'zh-TW': {
    tag: '洋蔥式縱深防禦', title: '從呼叫邊界到推理核心，層層協作保護。',
    description: '像洋蔥一樣組織保護層：外層約束呼叫與動作，中層建立可信執行環境，核心保護推理資料。以機密推理為中心，讓權限、環境與資料保護形成一套體系。',
    core: '機密推理', select: '選擇安全保護層', connection: '為什麼需要層間協作',
    layers: {
      CovarGate: { name: '外層 · 呼叫與權限', description: '由 CovarGate 連結身分、模型與工具權限、人工審批和稽核，明確誰可以呼叫什麼、執行什麼動作。', connection: '將獲授權的請求連結到機密推理流程，讓呼叫治理與敏感資料保護協作。' },
      EnclaveX: { name: '中層 · 可信執行', description: '由 EnclaveX 承載機密推理，連結執行環境驗證、金鑰管理與部署設計，建立推理執行的信任邊界。', connection: '讓環境驗證與資料保護協作，明確推理過程中資料與金鑰的控制邊界。' },
      CovarPri: { name: '核心 · 推理資料', description: '由 CovarPri 面向可控模型保護推理資料與張量，圍繞業務任務明確模型可見範圍。', connection: '與可信執行、權限治理組合，讓保護涵蓋敏感資料、執行環境與 Agent 動作。' },
    },
    team: 'CovarTeam · 貫穿評測與驗證', teamDescription: '上線前透過紅隊評測與 AI-BOM 檢查識別風險，形成 CT-2 簽名准入證據；透過修復回歸支援持續驗證，為整套安全體系提供可追溯的評測依據。',
    teamLink: '了解 CovarTeam', action: '討論這套保護方案',
  },
  en: {
    tag: 'Onion defense in depth', title: 'Connected protection, from access boundaries to the inference core.',
    description: 'Organize protection like an onion: govern requests and actions outside, establish trusted execution within, and protect inference data at the core. Confidential inference connects these layers into one system.',
    core: 'Confidential inference', select: 'Select a protection layer', connection: 'Why the layers work together',
    layers: {
      CovarGate: { name: 'Outer layer · Access and actions', description: 'CovarGate connects identity, model and tool permissions, human approval and audit to define who can request what and take which actions.', connection: 'Connect authorized requests to confidential inference so access governance works with sensitive-data protection.' },
      EnclaveX: { name: 'Middle layer · Trusted execution', description: 'EnclaveX hosts confidential inference, connecting environment verification, key management and deployment design to establish execution trust boundaries.', connection: 'Connect environment verification with data protection to define control over data and keys during inference.' },
      CovarPri: { name: 'Core · Inference data', description: 'CovarPri protects inference data and tensors for controllable models, defining model visibility around the business task.', connection: 'Combine data protection with trusted execution and access governance to cover sensitive data, execution environments and agent actions.' },
    },
    team: 'CovarTeam · Evaluation across the lifecycle', teamDescription: 'Red teaming and AI-BOM checks identify pre-release risks and produce CT-2 signed admission evidence. Remediation regression supports ongoing validation, providing traceable evaluation evidence for the protection architecture.',
    teamLink: 'Explore CovarTeam', action: 'Discuss this protection architecture',
  },
};

export function OnionArchitecture({ lang, search = '', onRequestDemo }: { lang: Language; search?: string; onRequestDemo: (context?: InquiryContext) => void }) {
  const t = onionCopy[lang];
  const [selected, setSelected] = useState<Layer>('CovarPri');
  const tabId = (layer: Layer) => `onion-tab-${layer.toLowerCase()}`;
  const panelId = (layer: Layer) => `onion-panel-${layer.toLowerCase()}`;
  const keydown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number;
    if (event.key === 'ArrowRight') next = (index + 1) % layers.length;
    else if (event.key === 'ArrowLeft') next = (index + layers.length - 1) % layers.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = layers.length - 1;
    else return;
    event.preventDefault();
    const layer = layers[next];
    setSelected(layer);
    document.getElementById(tabId(layer))?.focus();
  };
  return <section id="onion" aria-labelledby="onion-title" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 scroll-mt-24">
    <p className="brand-eyebrow text-sm font-medium">{t.tag}</p>
    <h2 id="onion-title" className="mt-3 max-w-4xl text-2xl sm:text-3xl font-bold text-white">{t.title}</h2>
    <p className="mt-4 max-w-3xl text-gray-300 leading-relaxed">{t.description}</p>
    <div className="mt-8 grid lg:grid-cols-2 gap-7 lg:gap-12 items-center">
      <div className="min-w-0 rounded-3xl border border-[#4ee48b]/30 bg-gradient-to-br from-[#0d301b] to-[#020a05] p-4 sm:p-6">
        <svg aria-hidden="true" viewBox="0 0 560 420" className="w-full max-w-lg mx-auto">
          {layers.map((layer, index) => <circle key={layer} cx="280" cy="210" r={180 - index * 48}
            fill={['#061c0e', '#171c15', '#0d3820'][index]} stroke={layer === 'EnclaveX' ? 'var(--color-champagne)' : selected === layer ? '#80f2b0' : '#2a6843'} strokeWidth={selected === layer ? 3 : 1}
            onClick={() => setSelected(layer)} className="cursor-pointer transition-colors duration-200 motion-reduce:transition-none" />)}
          {layers.map((layer, index) => <text key={layer} x="280" y={46 + index * 49} textAnchor="middle" fill={layer === 'EnclaveX' ? 'var(--color-champagne)' : '#c5f7d9'} fontSize="19"
            onClick={() => setSelected(layer)} className="cursor-pointer">{layer}</text>)}
          <path d="M265 174h30v22c0 12-15 22-15 22s-15-10-15-22z" fill="none" stroke="#80f2b0" strokeWidth="2" />
          {lang === 'en' ? <>
            <text x="280" y="245" textAnchor="middle" fill="#f2f5f3" fontSize="22">Confidential</text>
            <text x="280" y="270" textAnchor="middle" fill="#f2f5f3" fontSize="22">inference</text>
          </> : <text x="280" y="248" textAnchor="middle" fill="#f2f5f3" fontSize="23">{t.core}</text>}
        </svg>
        <div role="tablist" aria-label={t.select} className="grid grid-cols-3 gap-2">
          {layers.map((layer, index) => <button key={layer} id={tabId(layer)} type="button" role="tab" aria-selected={selected === layer}
            aria-controls={panelId(layer)} tabIndex={selected === layer ? 0 : -1} onClick={() => setSelected(layer)} onKeyDown={event => keydown(event, index)}
            className={`min-h-12 min-w-0 rounded-xl border px-1 sm:px-3 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#80f2b0] ${selected === layer ? 'border-[#80f2b0] bg-[#4ee48b] text-[#05160b]' : 'border-[#4ee48b]/30 text-gray-200 hover:bg-[#0d301b]'}`}>
            {layer}
          </button>)}
        </div>
      </div>
      <div className="min-w-0">
        {layers.map(layer => <div key={layer} id={panelId(layer)} role="tabpanel" aria-labelledby={tabId(layer)} tabIndex={0} hidden={selected !== layer}>
          <p className="text-sm font-semibold text-[#80f2b0]">{layer}</p>
          <h3 className="mt-3 text-2xl font-bold text-white">{t.layers[layer].name}</h3>
          <p className="mt-5 text-gray-200 leading-relaxed">{t.layers[layer].description}</p>
          <h4 className="mt-6 text-base font-semibold text-white">{t.connection}</h4>
          <p className="mt-3 text-gray-300 leading-relaxed">{t.layers[layer].connection}</p>
        </div>)}
        <button onClick={() => onRequestDemo({ source: 'architecture', product: selected })} className="mt-7 min-h-12 rounded-full bg-[#4ee48b] px-5 py-3 font-bold text-[#05160b] inline-flex items-center gap-2">
          {t.action}<ArrowRight aria-hidden="true" className="w-4 h-4 shrink-0" />
        </button>
      </div>
    </div>
    <div className="mt-7 rounded-2xl border border-[#4ee48b]/25 bg-[#061c0e]/70 p-5 sm:p-6 flex items-start gap-4">
      <ShieldCheck aria-hidden="true" className="mt-1 w-6 h-6 shrink-0 text-[#80f2b0]" />
      <div className="min-w-0">
        <h3 className="text-lg font-semibold text-white">{t.team}</h3>
        <p className="mt-3 text-sm text-gray-300 leading-relaxed">{t.teamDescription}</p>
        <a href={`${routePath({ lang, page: 'products' })}${search}#covarteam`} className="mt-3 min-h-11 inline-flex items-center gap-2 text-sm font-semibold text-[#80f2b0] hover:text-white">
          {t.teamLink}<ArrowRight aria-hidden="true" className="w-4 h-4" />
        </a>
      </div>
    </div>
  </section>;
}

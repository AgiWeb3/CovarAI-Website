import React from 'react';
import type { IndustryScenarioId, Language } from '../types';
import { routeContent } from '../utils/routes';
import { industryCopy } from '../utils/industries';

interface Props {
  lang: Language;
  industry: IndustryScenarioId;
  onRequestDemo: (scenario: string) => void;
}

export function IndustryLanding({ lang, industry, onRequestDemo }: Props) {
  const { title, description } = routeContent({ lang, page: `solutions/${industry}` });
  const details = industryCopy[industry][lang];
  const label = lang === 'en' ? 'Request an evaluation' : lang === 'zh-TW' ? '預約方案評估' : '预约方案评估';
  const notice = lang === 'en'
    ? 'Capabilities, deployment requirements and applicable compliance obligations depend on the specific use case. Contact us to discuss your requirements.'
    : lang === 'zh-TW'
    ? '實際功能、部署要求及適用合規義務取決於具體場景，歡迎聯繫我們討論您的需求。'
    : '实际功能、部署要求及适用合规义务取决于具体场景，欢迎联系我们讨论您的需求。';

  return (
    <section className="max-w-5xl mx-auto px-6 pt-36 pb-24 min-h-[70vh]">
      <p className="text-[#4ee48b] text-sm font-mono mb-5">COVARAI / {industry.toUpperCase()}</p>
      <h1 className="text-4xl sm:text-6xl font-bold text-white mb-6">{title.split(' | ')[0]}</h1>
      <p className="text-lg text-gray-200 max-w-3xl leading-relaxed mb-6">{description}</p>
      <p className="text-sm text-gray-400 max-w-3xl leading-relaxed mb-10">{notice}</p>
      <h2 className="text-2xl font-bold text-white mb-4">{details.heading}</h2>
      <ul className="grid gap-3 sm:grid-cols-3 mb-10">
        {details.examples.map((example) => <li key={example} className="rounded-xl border border-[#1f794d]/50 bg-[#061c0e] p-5 text-gray-200">{example}</li>)}
      </ul>
      <h2 className="text-2xl font-bold text-white mb-4">{details.reviewHeading}</h2>
      <p className="text-gray-300 leading-relaxed mb-10 max-w-3xl">{details.review}</p>
      <button onClick={() => onRequestDemo(`Industry: ${industry}`)} className="px-6 py-3 rounded-xl bg-[#4ee48b] text-[#05160b] font-bold hover:bg-[#80f2b0]">
        {label}
      </button>
    </section>
  );
}

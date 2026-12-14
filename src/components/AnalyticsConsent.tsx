import React, { useState } from 'react';
import type { Language } from '../types';
import { ANALYTICS_CONSENT_KEY } from '../utils/analytics';

export function AnalyticsConsent({ lang }: { lang: Language }) {
  const [choice, setChoice] = useState(() => {
    try { return localStorage.getItem(ANALYTICS_CONSENT_KEY); } catch { return null; }
  });
  const [error, setError] = useState(false);
  const save = (value: 'yes' | 'no') => {
    try {
      localStorage.setItem(ANALYTICS_CONSENT_KEY, value);
      setChoice(value);
      setError(false);
    } catch {
      setError(true);
    }
  };
  const copy = lang === 'en'
    ? { message: 'Allow anonymous usage events to help us improve this site? No form contents are collected.', yes: 'Allow', no: 'Decline', reset: 'Analytics preferences', error: 'Could not save your preference in this browser.' }
    : lang === 'zh-TW'
    ? { message: '是否允許匿名使用事件，協助我們改善網站？不會收集表單內容。', yes: '允許', no: '拒絕', reset: '分析偏好設定', error: '無法在此瀏覽器儲存偏好。' }
    : { message: '是否允许匿名使用事件，帮助我们改进网站？不会收集表单内容。', yes: '允许', no: '拒绝', reset: '分析偏好设置', error: '无法在此浏览器保存偏好。' };
  if (choice) return <button type="button" className="text-sm text-gray-400 underline px-6 pb-6" onClick={() => setChoice(null)}>{copy.reset}</button>;
  return (
    <aside className="fixed bottom-[calc(6rem+env(safe-area-inset-bottom))] left-4 right-4 z-[45] max-h-[calc(100dvh-12rem)] overflow-y-auto max-w-xl rounded-xl bg-[#061c0e] border border-[#1f794d] p-4 text-sm text-gray-200 shadow-xl">
      <p>{copy.message} <a href="/privacy.html" className="underline">{lang === 'en' ? 'Privacy notice' : lang === 'zh-TW' ? '隱私說明' : '隐私说明'}</a></p>
      {error && <p role="alert" className="text-rose-300">{copy.error}</p>}
      <div className="flex gap-3 mt-3">
        <button type="button" className="min-h-11 px-4 py-2 bg-[#4ee48b] text-black rounded-lg" onClick={() => save('yes')}>{copy.yes}</button>
        <button type="button" className="min-h-11 px-4 py-2 border border-gray-500 rounded-lg" onClick={() => save('no')}>{copy.no}</button>
      </div>
    </aside>
  );
}

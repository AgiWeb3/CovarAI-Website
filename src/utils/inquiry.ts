import type { IndustryScenarioId, Language } from '../types';
import type { ProductName } from './products';
import type { Audience } from './site';
import { deploymentCopy, type DeploymentMode } from './deployment';

export type InquiryContext =
  | { source: 'product'; product: ProductName }
  | { source: 'industry'; industry: IndustryScenarioId }
  | { source: 'audience'; audience: Audience }
  | { source: 'architecture'; product: ProductName }
  | { source: 'deployment'; mode: DeploymentMode }
  | { source: 'hero' | 'navigation' | 'home-products' | 'comparison' | 'home-contact' | 'product-overview' | 'mobile-bar' | 'floating-nav' | 'tco' };
export type InquiryNeed = 'privacy' | 'execution' | 'agent' | 'assessment' | 'workflow';

interface InquiryCopy {
  title: string; description: string; name: string; company: string; email: string; need: string;
  needs: Record<InquiryNeed, string>; submit: string; submitting: string; success: string; next: string;
  reference: string; copy: string; copied: string; copyError: string; close: string; error: string;
  sources: Record<InquiryContext['source'], string>;
}
export const inquiryCopy: Record<Language, InquiryCopy> = {
  'zh-CN': {
    title: '讨论您的 AI 接入方案', description: '先告诉我们您最想推进的业务方向。CovarAI 团队将通过工作邮箱与您联系。',
    name: '姓名 / 职位', company: '所属机构', email: '工作邮箱', need: '您希望解决什么问题？',
    needs: { privacy: '保护推理中的敏感数据', execution: '建立可信推理执行环境', agent: '管控 Agent 的调用与动作', assessment: '评测模型与 Agent 上线风险', workflow: '讨论业务场景与产品组合' },
    submit: '提交咨询', submitting: '正在提交…', success: '您的咨询已收到。', next: '请保留申请编号。我们的团队将通过您填写的工作邮箱联系您，一起确认业务需求与下一步。',
    reference: '申请编号', copy: '复制编号', copied: '已复制', copyError: '未能复制，请手动选择申请编号。', close: '关闭', error: '提交失败，请稍后重试。已填写的信息会保留。',
    sources: { product: '产品详情', industry: '行业方案', audience: '专业视角', hero: '首页首屏', navigation: '顶部导航', 'home-products': '首页产品', comparison: '差异化介绍', 'home-contact': '首页联系', 'product-overview': '产品总览', 'mobile-bar': '移动端咨询', 'floating-nav': '底部浮动导航', tco: 'TCO 成本测算', architecture: '洋葱安全架构', deployment: '部署方案' },
  },
  'zh-TW': {
    title: '討論您的 AI 整合方案', description: '先告訴我們您最想推進的業務方向。CovarAI 團隊將透過工作郵箱與您聯絡。',
    name: '姓名 / 職位', company: '所屬機構', email: '工作郵箱', need: '您希望解決什麼問題？',
    needs: { privacy: '保護推理中的敏感資料', execution: '建立可信推理執行環境', agent: '管控 Agent 的呼叫與動作', assessment: '評測模型與 Agent 上線風險', workflow: '討論業務場景與產品組合' },
    submit: '提交諮詢', submitting: '正在提交…', success: '您的諮詢已收到。', next: '請保留申請編號。我們的團隊將透過您填寫的工作郵箱聯絡您，一起確認業務需求與下一步。',
    reference: '申請編號', copy: '複製編號', copied: '已複製', copyError: '未能複製，請手動選取申請編號。', close: '關閉', error: '提交失敗，請稍後重試。已填寫的資訊會保留。',
    sources: { product: '產品詳情', industry: '行業方案', audience: '專業視角', hero: '首頁首屏', navigation: '頂部導覽', 'home-products': '首頁產品', comparison: '差異化介紹', 'home-contact': '首頁聯絡', 'product-overview': '產品總覽', 'mobile-bar': '行動版諮詢', 'floating-nav': '底部浮動導覽', tco: 'TCO 成本測算', architecture: '洋蔥安全架構', deployment: '部署方案' },
  },
  en: {
    title: 'Discuss your AI integration', description: 'Start with the workflow you want to advance. The CovarAI team will contact you at your work email.',
    name: 'Name / role', company: 'Organization', email: 'Work email', need: 'What would you like to solve?',
    needs: { privacy: 'Protect sensitive data during inference', execution: 'Establish trusted inference execution', agent: 'Govern agent requests and actions', assessment: 'Evaluate model and agent release risks', workflow: 'Discuss workflows and product combinations' },
    submit: 'Send inquiry', submitting: 'Submitting…', success: 'Your inquiry has been received.', next: 'Keep your request reference. Our team will contact you at the work email you provided to discuss your workflow and next steps.',
    reference: 'Request reference', copy: 'Copy reference', copied: 'Copied', copyError: 'Could not copy. Please select the request reference manually.', close: 'Close', error: 'Submission failed. Please try again. Your information has been retained.',
    sources: { product: 'Product detail', industry: 'Industry solution', audience: 'Professional perspective', hero: 'Homepage hero', navigation: 'Top navigation', 'home-products': 'Homepage products', comparison: 'Differentiation', 'home-contact': 'Homepage contact', 'product-overview': 'Product overview', 'mobile-bar': 'Mobile inquiry', 'floating-nav': 'Floating navigation', tco: 'TCO cost calculation', architecture: 'Onion security architecture', deployment: 'Deployment planning' },
  },
};

export function initialInquiryNeed(context: InquiryContext): InquiryNeed {
  if (context.source !== 'product' && context.source !== 'architecture') return 'workflow';
  const needs: Record<ProductName, InquiryNeed> = { CovarPri: 'privacy', EnclaveX: 'execution', CovarGate: 'agent', CovarTeam: 'assessment' };
  return needs[context.product];
}

export function inquiryRequestType(lang: Language, need: InquiryNeed, context: InquiryContext): string {
  const interest = context.source === 'product' || context.source === 'architecture' ? context.product
    : context.source === 'deployment' ? deploymentCopy[lang].modes[context.mode].name
    : context.source === 'industry' ? { legal: ['法律与法务', '法律與法務', 'Legal'], healthcare: ['医疗与生命科学', '醫療與生命科學', 'Healthcare'], finance: ['金融与资产管理', '金融與資產管理', 'Finance'] }[context.industry][lang === 'zh-CN' ? 0 : lang === 'zh-TW' ? 1 : 2]
    : context.source === 'audience' ? { executive: ['业务与管理', '業務與管理', 'Business'], security: ['安全与治理', '安全與治理', 'Security'], developer: ['技术与接入', '技術與整合', 'Technology'] }[context.audience][lang === 'zh-CN' ? 0 : lang === 'zh-TW' ? 1 : 2] : null;
  return [inquiryCopy[lang].needs[need], interest, inquiryCopy[lang].sources[context.source]].filter(Boolean).join(' / ');
}

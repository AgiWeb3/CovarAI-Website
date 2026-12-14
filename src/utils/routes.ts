import type { ActivePageView, IndustryScenarioId, Language } from '../types';

export type PageId = ActivePageView | `solutions/${IndustryScenarioId}`;
export interface SiteRoute { lang: Language; page: PageId }
export const languages: Language[] = ['zh-CN', 'zh-TW', 'en'];
export const pages: PageId[] = ['home', 'executive', 'security', 'developer', 'products', 'solutions/legal', 'solutions/healthcare', 'solutions/finance'];
const prefixes: Record<Language, string> = { 'zh-CN': 'zh-cn', 'zh-TW': 'zh-tw', en: 'en' };
export const canonicalOrigin = 'https://www.covarai.com';

export function routePath(route: SiteRoute): string {
  return `/${prefixes[route.lang]}${route.page === 'home' ? '' : `/${route.page}`}/`;
}

export function parseRoute(pathname: string): SiteRoute | null {
  const parts = pathname.split('/').filter(Boolean);
  const lang = languages.find((item) => prefixes[item] === parts[0]?.toLowerCase());
  if (!lang) return null;
  const page = parts.slice(1).join('/') || 'home';
  return pages.includes(page as PageId) ? { lang, page: page as PageId } : null;
}

export function languageFromQuery(value: string | null): Language | null {
  if (!value) return null;
  const key = value.toLowerCase();
  if (key === 'en') return 'en';
  if (key === 'zh' || key === 'zh-cn') return 'zh-CN';
  if (key === 'zh-tw') return 'zh-TW';
  return null;
}

const content: Record<PageId, Record<Language, { title: string; description: string }>> = {
  home: {
    'zh-CN': { title: 'CovarAI — 企业 AI 安全基础设施', description: '探索面向企业 AI 应用的数据保护、部署方案和架构评估。' },
    'zh-TW': { title: 'CovarAI — 企業 AI 安全基礎設施', description: '探索面向企業 AI 應用的資料保護、部署方案和架構評估。' },
    en: { title: 'CovarAI — Enterprise AI Security Infrastructure', description: 'Explore data protection, deployment options and architecture evaluations for enterprise AI.' },
  },
  executive: {
    'zh-CN': { title: '商业决策 | CovarAI', description: '了解企业 AI 安全部署的业务考量与方案评估。' },
    'zh-TW': { title: '商業決策 | CovarAI', description: '了解企業 AI 安全部署的業務考量與方案評估。' },
    en: { title: 'Business Decisions | CovarAI', description: 'Explore business considerations and evaluations for enterprise AI deployment.' },
  },
  security: {
    'zh-CN': { title: '安全与合规 | CovarAI', description: '了解企业 AI 的安全架构、风险评估和部署边界。' },
    'zh-TW': { title: '安全與合規 | CovarAI', description: '了解企業 AI 的安全架構、風險評估和部署邊界。' },
    en: { title: 'Security and Compliance | CovarAI', description: 'Explore AI security architecture, risk assessment and deployment boundaries.' },
  },
  developer: {
    'zh-CN': { title: '开发者与架构 | CovarAI', description: '了解 CovarAI 架构、集成路径和企业部署方案。' },
    'zh-TW': { title: '開發者與架構 | CovarAI', description: '了解 CovarAI 架構、整合方式和企業部署方案。' },
    en: { title: 'Developers and Architecture | CovarAI', description: 'Explore CovarAI architecture, integration and enterprise deployment options.' },
  },
  products: {
    'zh-CN': { title: '产品与技术 | CovarAI', description: '了解 CovarAI 的产品与企业 AI 安全技术方案。' },
    'zh-TW': { title: '產品與技術 | CovarAI', description: '了解 CovarAI 的產品與企業 AI 安全技術方案。' },
    en: { title: 'Products and Technology | CovarAI', description: 'Explore CovarAI products and enterprise AI security technology.' },
  },
  'solutions/legal': {
    'zh-CN': { title: '法律行业 AI 方案 | CovarAI', description: '探索律所合同审阅和尽职调查中的 AI 数据保护与评估方案。' },
    'zh-TW': { title: '法律行業 AI 方案 | CovarAI', description: '探索律所合約審閱和盡職調查中的 AI 資料保護與評估方案。' },
    en: { title: 'Legal AI Solutions | CovarAI', description: 'Explore AI data protection and evaluation for contract review and due diligence.' },
  },
  'solutions/healthcare': {
    'zh-CN': { title: '医疗健康 AI 方案 | CovarAI', description: '探索医疗和生命科学场景中的 AI 数据保护与部署评估。' },
    'zh-TW': { title: '醫療健康 AI 方案 | CovarAI', description: '探索醫療和生命科學場景中的 AI 資料保護與部署評估。' },
    en: { title: 'Healthcare AI Solutions | CovarAI', description: 'Explore data protection and deployment assessments for healthcare and life sciences AI.' },
  },
  'solutions/finance': {
    'zh-CN': { title: '金融行业 AI 方案 | CovarAI', description: '探索金融研究和资产管理场景中的 AI 数据保护与部署评估。' },
    'zh-TW': { title: '金融行業 AI 方案 | CovarAI', description: '探索金融研究和資產管理場景中的 AI 資料保護與部署評估。' },
    en: { title: 'Financial Services AI Solutions | CovarAI', description: 'Explore AI data protection and deployment assessments for financial research and asset management.' },
  },
};

export function routeContent(route: SiteRoute) {
  return content[route.page][route.lang];
}

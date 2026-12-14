import type { IndustryScenarioId, Language } from '../types';

type IndustryCopy = { heading: string; examples: string[]; reviewHeading: string; review: string };

export const industryCopy: Record<IndustryScenarioId, Record<Language, IndustryCopy>> = {
  legal: {
    'zh-CN': { heading: '可讨论的应用场景', examples: ['合同审阅与条款检索', '并购尽职调查资料分析', '争议解决与文档检索'], reviewHeading: '评估重点', review: '与您的法律和安全团队共同界定数据范围、访问权限、部署位置与律师保密义务；具体合规结论需结合实际情况判断。' },
    'zh-TW': { heading: '可討論的應用場景', examples: ['合約審閱與條款檢索', '併購盡職調查資料分析', '爭議解決與文件檢索'], reviewHeading: '評估重點', review: '與您的法律和安全團隊共同界定資料範圍、存取權限、部署位置與律師保密義務；具體合規結論需結合實際情況判斷。' },
    en: { heading: 'Use cases to discuss', examples: ['Contract review and clause search', 'M&A due diligence document analysis', 'Dispute resolution and document search'], reviewHeading: 'Evaluation focus', review: 'Define data scope, access controls, deployment location and professional confidentiality obligations with your legal and security teams. Compliance depends on the circumstances.' },
  },
  healthcare: {
    'zh-CN': { heading: '可讨论的应用场景', examples: ['临床文献检索与总结', '医疗机构内部知识检索', '生命科学研究资料分析'], reviewHeading: '评估重点', review: '与您的医疗、安全及合规团队确认数据类型、脱敏要求、访问权限和部署边界；请勿在官网表单中提交患者资料。' },
    'zh-TW': { heading: '可討論的應用場景', examples: ['臨床文獻檢索與摘要', '醫療機構內部知識檢索', '生命科學研究資料分析'], reviewHeading: '評估重點', review: '與您的醫療、安全及合規團隊確認資料類型、去識別化要求、存取權限和部署邊界；請勿在官網表單中提交患者資料。' },
    en: { heading: 'Use cases to discuss', examples: ['Clinical literature search and summaries', 'Internal healthcare knowledge search', 'Life sciences research document analysis'], reviewHeading: 'Evaluation focus', review: 'Review data categories, de-identification requirements, access controls and deployment boundaries with your clinical, security and compliance teams. Do not submit patient data in the website form.' },
  },
  finance: {
    'zh-CN': { heading: '可讨论的应用场景', examples: ['投资研究资料检索与总结', '内部政策和报告查询', '金融业务文档分析'], reviewHeading: '评估重点', review: '与您的金融、安全及合规团队确认数据分类、访问控制、审计要求和部署边界；不要在官网表单中提交交易或客户数据。' },
    'zh-TW': { heading: '可討論的應用場景', examples: ['投資研究資料檢索與摘要', '內部政策和報告查詢', '金融業務文件分析'], reviewHeading: '評估重點', review: '與您的金融、安全及合規團隊確認資料分類、存取控制、稽核要求和部署邊界；不要在官網表單中提交交易或客戶資料。' },
    en: { heading: 'Use cases to discuss', examples: ['Investment research search and summaries', 'Internal policy and report lookup', 'Financial business document analysis'], reviewHeading: 'Evaluation focus', review: 'Review data classification, access controls, audit requirements and deployment boundaries with your finance, security and compliance teams. Do not submit transaction or customer data in the website form.' },
  },
};

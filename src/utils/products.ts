import type { Language } from '../types';

export const productNames = ['CovarPri', 'EnclaveX', 'CovarGate', 'CovarTeam'] as const;
export type ProductName = (typeof productNames)[number];

interface ProductDetail {
  need: string;
  features: [string, string, string];
  output: string;
}

export const productDetails: Record<Language, Record<ProductName, ProductDetail>> = {
  'zh-CN': {
    CovarPri: {
      need: '希望在使用可控模型时，保护推理中的敏感业务数据。',
      features: ['面向推理数据与张量建立保护流程', '明确模型可见范围与密钥控制边界', '结合业务任务验证推理质量与接入效果'],
      output: '将推理数据保护接入现有知识检索、文档分析和业务应用。',
    },
    EnclaveX: {
      need: '需要明确模型在哪里执行，以及执行环境为什么值得信任。',
      features: ['以可信执行环境承载机密推理', '连接运行环境验证与密钥管理', '围绕企业基础设施规划执行与部署边界'],
      output: '为机密推理建立可验证的执行信任边界。',
    },
    CovarGate: {
      need: '准备让 Agent 连接知识库和工具，但不能给予无限权限。',
      features: ['连接身份校验与模型、知识库和工具权限', '为高风险动作设置人工审批', '保留请求、授权与执行的审计线索'],
      output: '让每次调用和业务动作都有清晰的授权路径。',
    },
    CovarTeam: {
      need: '准备上线模型或 Agent，需要先发现风险并验证修复效果。',
      features: ['通过红队评测发现模型与 Agent 风险', '使用 AI-BOM 检查模型供应链', '形成 CT-2 签名准入证据并支持修复回归'],
      output: '用可追溯的评测与准入证据支持上线决策。',
    },
  },
  'zh-TW': {
    CovarPri: {
      need: '希望在使用可控模型時，保護推理中的敏感業務資料。',
      features: ['面向推理資料與張量建立保護流程', '明確模型可見範圍與金鑰控制邊界', '結合業務任務驗證推理品質與整合效果'],
      output: '將推理資料保護整合到既有知識檢索、文件分析和業務應用。',
    },
    EnclaveX: {
      need: '需要明確模型在哪裡執行，以及執行環境為什麼值得信任。',
      features: ['以可信執行環境承載機密推理', '連結執行環境驗證與金鑰管理', '圍繞企業基礎設施規劃執行與部署邊界'],
      output: '為機密推理建立可驗證的執行信任邊界。',
    },
    CovarGate: {
      need: '準備讓 Agent 連結知識庫和工具，但不能給予無限權限。',
      features: ['連結身分校驗與模型、知識庫和工具權限', '為高風險動作設定人工審批', '保留請求、授權與執行的稽核線索'],
      output: '讓每次呼叫和業務動作都有清晰的授權方式。',
    },
    CovarTeam: {
      need: '準備上線模型或 Agent，需要先發現風險並驗證修復效果。',
      features: ['透過紅隊評測發現模型與 Agent 風險', '使用 AI-BOM 檢查模型供應鏈', '形成 CT-2 簽章準入證據並支援修復回歸'],
      output: '用可追溯的評測與準入證據支援上線決策。',
    },
  },
  en: {
    CovarPri: {
      need: 'Use controllable models while protecting sensitive business data during inference.',
      features: ['Build protection around inference data and tensors', 'Define model visibility and key-control boundaries', 'Validate inference quality and integration against business tasks'],
      output: 'Integrate inference data protection with existing knowledge search, document analysis and business applications.',
    },
    EnclaveX: {
      need: 'Understand where models run and establish trust in the execution environment.',
      features: ['Run confidential inference in trusted execution environments', 'Connect environment verification and key management', 'Plan execution and deployment around enterprise infrastructure'],
      output: 'Establish a verifiable execution trust boundary for confidential inference.',
    },
    CovarGate: {
      need: 'Connect agents to knowledge and tools without granting unlimited authority.',
      features: ['Connect identity checks with model, knowledge and tool permissions', 'Require human approval for high-risk actions', 'Preserve audit trails for requests, authorization and execution'],
      output: 'Give every request and business action a clear authorization path.',
    },
    CovarTeam: {
      need: 'Find risks and validate fixes before releasing models or agents.',
      features: ['Use red teaming to uncover model and agent risks', 'Check the model supply chain with AI-BOM', 'Produce CT-2 signed admission evidence and support regression testing'],
      output: 'Support release decisions with traceable evaluation and admission evidence.',
    },
  },
};

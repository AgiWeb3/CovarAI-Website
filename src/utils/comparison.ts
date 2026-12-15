import type { Language } from '../types';

export const comparisonCategories = ['assessment', 'runtime', 'privacy', 'execution'] as const;

interface ComparisonCopy {
  tag: string;
  title: string;
  description: string;
  focusLabel: string;
  approachLabel: string;
  items: Record<(typeof comparisonCategories)[number], { category: string; strength: string; connection: string }>;
  valueTitle: string;
  value: string;
  action: string;
  detailsLabel: string;
}

export const comparisonCopy: Record<Language, ComparisonCopy> = {
  'zh-CN': {
    tag: 'CovarAI 的差异化价值',
    title: '合法调用，也需要保护推理中的数据。',
    description: '内容防护、数据脱敏与可信执行各有侧重。CovarAI 以机密推理为核心，把上线评测、权限治理与推理保护连接到企业应用。',
    focusLabel: '常见技术路径',
    approachLabel: 'CovarAI 的做法',
    items: {
      assessment: {
        category: '上线前风险评测',
        strength: '通过红队测试与模型供应链检查，识别模型和 Agent 的风险。',
        connection: 'CovarTeam 将评测结果组织为准入证据，支持上线决策与修复回归。',
      },
      runtime: {
        category: '模型与 Agent 调用防护',
        strength: '识别提示攻击、敏感信息泄漏与异常工具调用，控制请求与动作边界。',
        connection: 'CovarGate 将请求防护与身份、权限、人工审批及审计连接，让 Agent 按授权范围行动。',
      },
      privacy: {
        category: '敏感信息识别与脱敏',
        strength: '通过识别、去标识化与替换，减少敏感内容在模型输入中的暴露。',
        connection: 'CovarPri 面向可控模型，进一步关注推理数据与张量的保护，兼顾模型可见范围与业务任务效果。',
      },
      execution: {
        category: '可信执行与机密计算',
        strength: '借助隔离环境与证明机制，保护推理执行过程中的数据、模型与密钥。',
        connection: 'EnclaveX 为机密推理建立执行信任边界，并与数据保护、上线评测与调用治理组合。',
      },
    },
    valueTitle: 'CovarAI 的差异化重点：把推理保护与 Agent 治理连接起来。',
    value: '以 CovarPri 在可控模型上的推理数据与张量保护、EnclaveX 的可信执行为技术主线，连接 CovarTeam 的上线评测与 CovarGate 的权限治理。从合法的高敏感请求出发，既考虑 AI 能执行什么，也关注推理中的数据由谁看见。',
    action: '讨论适合您的产品组合',
    detailsLabel: '展开四类技术路径对比',
  },
  'zh-TW': {
    tag: 'CovarAI 的差異化價值',
    title: '合法呼叫，也需要保護推理中的資料。',
    description: '內容防護、資料脫敏與可信執行各有側重。CovarAI 以機密推理為核心，把上線評測、權限治理與推理保護連結到企業應用。',
    focusLabel: '常見技術路徑',
    approachLabel: 'CovarAI 的做法',
    items: {
      assessment: {
        category: '上線前風險評測',
        strength: '透過紅隊測試與模型供應鏈檢查，識別模型和 Agent 的風險。',
        connection: 'CovarTeam 將評測結果組織為準入證據，支援上線決策與修復回歸。',
      },
      runtime: {
        category: '模型與 Agent 呼叫防護',
        strength: '識別提示攻擊、敏感資訊洩漏與異常工具呼叫，控制請求與動作邊界。',
        connection: 'CovarGate 將請求防護與身分、權限、人工審批及稽核連結，讓 Agent 按授權範圍行動。',
      },
      privacy: {
        category: '敏感資訊識別與脫敏',
        strength: '透過識別、去識別化與替換，減少敏感內容在模型輸入中的暴露。',
        connection: 'CovarPri 面向可控模型，進一步關注推理資料與張量的保護，兼顧模型可見範圍與業務任務效果。',
      },
      execution: {
        category: '可信執行與機密計算',
        strength: '藉助隔離環境與證明機制，保護推理執行過程中的資料、模型與金鑰。',
        connection: 'EnclaveX 為機密推理建立執行信任邊界，並與資料保護、上線評測與呼叫治理組合。',
      },
    },
    valueTitle: 'CovarAI 的差異化重點：把推理保護與 Agent 治理連結起來。',
    value: '以 CovarPri 在可控模型上的推理資料與張量保護、EnclaveX 的可信執行為技術主線，連結 CovarTeam 的上線評測與 CovarGate 的權限治理。從合法的高敏感請求出發，既考慮 AI 能執行什麼，也關注推理中的資料由誰看見。',
    action: '討論適合您的產品組合',
    detailsLabel: '展開四類技術方式比較',
  },
  en: {
    tag: 'The CovarAI difference',
    title: 'Authorized requests still need data protection during inference.',
    description: 'Content protection, data de-identification and trusted execution address different layers. With confidential inference at its core, CovarAI connects pre-release evaluation, access governance and inference protection to enterprise applications.',
    focusLabel: 'Common technical approach',
    approachLabel: 'The CovarAI approach',
    items: {
      assessment: {
        category: 'Pre-release risk evaluation',
        strength: 'Use red teaming and model supply-chain checks to identify model and agent risks.',
        connection: 'CovarTeam turns evaluation results into admission evidence to support release decisions and regression testing.',
      },
      runtime: {
        category: 'Model and agent request protection',
        strength: 'Detect prompt attacks, sensitive information leakage and abnormal tool calls to control request and action boundaries.',
        connection: 'CovarGate connects request protection with identity, permissions, human approval and audit so agents act within their authority.',
      },
      privacy: {
        category: 'Sensitive data detection and de-identification',
        strength: 'Detect, de-identify and replace sensitive content to reduce its exposure in model inputs.',
        connection: 'For controllable models, CovarPri also focuses on inference data and tensor protection, considering model visibility and business task quality.',
      },
      execution: {
        category: 'Trusted execution and confidential computing',
        strength: 'Use isolated environments and attestation to protect data, models and keys during inference execution.',
        connection: 'EnclaveX establishes execution trust boundaries for confidential inference, combined with data protection, pre-release evaluation and access governance.',
      },
    },
    valueTitle: 'The CovarAI focus: connect inference protection with agent governance.',
    value: 'CovarPri inference data and tensor protection for controllable models and EnclaveX trusted execution form our technical core, connected with CovarTeam evaluation and CovarGate access governance. Start with legitimate, highly sensitive requests: consider both what AI may do and who can see data during inference.',
    action: 'Discuss your product combination',
    detailsLabel: 'Compare four technical approaches',
  },
};

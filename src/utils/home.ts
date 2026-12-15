import type { Language } from '../types';
import type { ProductName } from './products';

export const governanceSources = [
  {
    id: 'safr',
    publisher: 'MAS',
    title: 'Safeguards for Agentic Finance at Runtime (SAFR)',
    href: 'https://www.mas.gov.sg/publications/monographs-or-information-paper/2026/safeguards-for-agentic-finance-at-runtime',
  },
  {
    id: 'risk',
    publisher: 'MAS',
    title: 'Guidelines on Artificial Intelligence Risk Management for Financial Institutions',
    href: 'https://www.mas.gov.sg/regulation/guidelines/guidelines-on-artificial-intelligence-risk-management-for-financial-institutions',
  },
  {
    id: 'imda',
    publisher: 'IMDA',
    title: 'Model AI Governance Framework for Agentic AI',
    href: 'https://www.imda.gov.sg/resources/press-releases-factsheets-and-speeches/press-releases/2026/new-model-ai-governance-framework-for-agentic-ai',
  },
] as const;

interface HomeCopy {
  hero: {
    badge: string;
    title: string;
    emphasis: string;
    description: string;
    primary: string;
    secondary: string;
    flow: {
      title: string;
      dataDomain: string;
      executionDomain: string;
      dataBoundary: string;
      executionBoundary: string;
      steps: { title: string; description: string }[];
      pause: string;
      resume: string;
      explore: string;
    };
  };
  scope: {
    tag: string;
    title: string;
    description: string;
    items: { title: string; description: string }[];
    action: string;
  };
  governance: {
    tag: string;
    title: string;
    description: string;
    items: { product: ProductName; title: string; direction: string }[];
    summary: string;
    sourcesTitle: string;
    sources: Record<(typeof governanceSources)[number]['id'], string>;
    action: string;
  };
  industries: {
    tag: string;
    title: string;
    description: string;
    names: [string, string, string];
    action: string;
  };
  evaluation: {
    tag: string;
    title: string;
    description: string;
    outputLabel: string;
    steps: { title: string; description: string; deliverable: string }[];
  };
  faq: { title: string; items: { question: string; answer: string }[] };
  contact: { title: string; description: string; note: string; privacy: string };
}

export const homeCopy: Record<Language, HomeCopy> = {
  'zh-CN': {
    hero: {
      badge: 'CovarAI · 机密推理基础设施',
      title: '以机密推理为核心，',
      emphasis: '让敏感业务用上 AI。',
      description: 'CovarAI 为企业提供敏感数据保护、可信执行与 AI / Agent 调用治理能力，让知识检索、文档分析和业务协作在可控的数据与权限边界内开展。',
      primary: '预约方案评估',
      secondary: '了解产品与技术',
      flow: {
        title: '机密推理如何保护一次 AI 调用',
        dataDomain: '企业数据',
        executionDomain: '机密推理环境',
        dataBoundary: '数据与密钥受控',
        executionBoundary: '可信执行与推理保护',
        steps: [
          { title: '数据保护', description: '敏感业务数据进入保护流程，明确模型可见范围与密钥控制边界。' },
          { title: '机密推理', description: 'CovarPri 的推理数据保护与 EnclaveX 的可信执行，协同保护计算过程。' },
          { title: '结果返回', description: '推理结果返回业务应用，在企业定义的数据与权限边界内使用。' },
        ],
        pause: '暂停自动播放',
        resume: '继续自动播放',
        explore: '了解产品与技术',
      },
    },
    scope: {
      tag: '什么时候应该找我们',
      title: '当您想用 AI，却不能放松数据与权限要求。',
      description: '从知识检索到 Agent 协作，把数据保护、模型效果与接入成本一起考虑。',
      items: [
        { title: '业务需要 AI，数据不能裸露', description: '保护合同、研究资料与内部知识中的敏感信息。' },
        { title: 'Agent 要行动，权限不能失控', description: '让知识库访问、工具调用与高风险动作按授权执行。' },
        { title: '从试验走向业务，需要可靠接入', description: '连接现有模型与系统，统筹部署、性能与运维。' },
      ],
      action: '找到适合您的产品',
    },
    governance: {
      tag: 'CovarAI 产品体系',
      title: '保护数据，约束行动，支撑可信执行。',
      description: '从上线前评测到运行时执行，CovarTeam、CovarGate、CovarPri 与 EnclaveX 分工协作，将机密推理与安全治理连接到企业应用。',
      items: [
        {
          product: 'CovarTeam',
          title: '上线前，发现并验证风险',
          direction: '通过红队评测和 AI-BOM 模型供应链检查发现潜在风险，形成 CT-2 签名准入证据，帮助团队判断模型与 Agent 是否适合上线。',
        },
        {
          product: 'CovarGate',
          title: '运行时，让每次调用有边界',
          direction: '围绕模型、知识库与工具调用，连接身份校验、权限控制、人工审批与审计，让 Agent 按授权范围行动。',
        },
        {
          product: 'CovarPri',
          title: '使用模型，同时保护敏感数据',
          direction: '围绕可控模型的推理过程保护敏感数据，在模型可见范围与业务任务效果之间建立清晰边界。',
        },
        {
          product: 'EnclaveX',
          title: '可信环境，承载机密推理',
          direction: '以可信执行环境承载机密推理，结合运行环境验证、密钥管理与部署设计，保护推理执行过程。',
        },
      ],
      summary: '以机密推理为核心，连接上线前风险评测、运行时权限治理与可信执行，让企业 AI 从安全验证走向业务应用。',
      sourcesTitle: '行业框架参考',
      sources: {
        safr: '2026-07-03 发布。',
        risk: '2026-10-07 发布，2027-10-07 生效。',
        imda: '2026-01-22 发布。',
      },
      action: '讨论您的接入方案',
    },
    industries: {
      tag: '从一个场景开始',
      title: '从高价值、敏感数据密集的业务开始。',
      description: '围绕法律、医疗与金融的敏感业务，连接机密推理与 AI 调用治理。',
      names: ['法律与法务', '医疗与生命科学', '金融与资产管理'],
      action: '查看场景与评估重点',
    },
    evaluation: {
      tag: '如何开始',
      title: '从一个业务问题，到一条可落地的接入路径。',
      description: '从业务场景出发，梳理数据与权限边界，明确验证目标与接入路径。',
      outputLabel: '阶段输出',
      steps: [
        { title: '界定需求', description: '确认业务任务、数据敏感级别与目标模型。', deliverable: '业务需求与验收目标清单' },
        { title: '明确边界', description: '梳理数据流、权限与部署位置。', deliverable: '产品组合、数据流与部署草案' },
        { title: '设计验证', description: '对照质量、安全、性能与成本目标开展验证。', deliverable: '联调与评测计划、结果记录' },
        { title: '决定下一步', description: '根据验证结果，明确试点范围与责任分工。', deliverable: '试点范围、预算与实施方案' },
      ],
    },
    faq: {
      title: '关于接入的几个问题',
      items: [
        { question: '如何开始企业接入？', answer: '从一个业务场景开始，提交联系信息与关注的产品方向。CovarAI 团队将与您沟通需求，一起确定产品组合、接入路径和验证目标。' },
        { question: '评估时需要上传合同、病历或客户数据吗？', answer: '不需要，也请勿通过官网提交这些内容。先说明业务方向和联系人信息；如后续需要样本，应先确认授权、保密及处理要求，优先使用合成或脱敏数据。' },
        { question: '有哪些部署方式？', answer: '可根据数据边界与基础设施选择本地、私有化或混合部署，结合模型、网关与可信执行环境规划接入路径。' },
        { question: '如何评估性能、效果和成本？', answer: '围绕目标业务任务，对比推理质量、延迟、吞吐与算力成本，形成适合您团队的接入方案。' },
      ],
    },
    contact: {
      title: '从您最想推进的一个 AI 场景开始。',
      description: '告诉我们您希望解决的业务问题、正在使用的模型或系统，一起确定适合您团队的产品与接入路径。',
      note: '仅提交必要的联系信息。请勿填写业务机密、患者信息、客户资料或生产凭据。',
      privacy: '隐私政策',
    },
  },
  'zh-TW': {
    hero: {
      badge: 'CovarAI · 機密推理基礎設施',
      title: '以機密推理為核心，',
      emphasis: '讓敏感業務用上 AI。',
      description: 'CovarAI 為企業提供敏感資料保護、可信執行與 AI / Agent 呼叫治理能力，讓知識檢索、文件分析和業務協作在可控的資料與權限邊界內開展。',
      primary: '預約方案評估',
      secondary: '了解產品與技術',
      flow: {
        title: '機密推理如何保護一次 AI 呼叫',
        dataDomain: '企業資料',
        executionDomain: '機密推理環境',
        dataBoundary: '資料與金鑰受控',
        executionBoundary: '可信執行與推理保護',
        steps: [
          { title: '資料保護', description: '敏感業務資料進入保護流程，明確模型可見範圍與金鑰控制邊界。' },
          { title: '機密推理', description: 'CovarPri 的推理資料保護與 EnclaveX 的可信執行，協同保護計算過程。' },
          { title: '結果返回', description: '推理結果返回業務應用，在企業定義的資料與權限邊界內使用。' },
        ],
        pause: '暫停自動播放',
        resume: '繼續自動播放',
        explore: '了解產品與技術',
      },
    },
    scope: {
      tag: '什麼時候應該找我們',
      title: '當您想用 AI，卻不能放鬆資料與權限要求。',
      description: '從知識檢索到 Agent 協作，把資料保護、模型效果與整合成本一起考慮。',
      items: [
        { title: '業務需要 AI，資料不能裸露', description: '保護合約、研究資料與內部知識中的敏感資訊。' },
        { title: 'Agent 要行動，權限不能失控', description: '讓知識庫存取、工具呼叫與高風險動作按授權執行。' },
        { title: '從試驗走向業務，需要可靠整合', description: '連結既有模型與系統，統籌部署、效能與維運。' },
      ],
      action: '找到適合您的產品',
    },
    governance: {
      tag: 'CovarAI 產品體系',
      title: '保護資料，約束行動，支撐可信執行。',
      description: '從上線前評測到執行階段，CovarTeam、CovarGate、CovarPri 與 EnclaveX 分工協作，將機密推理與安全治理連結到企業應用。',
      items: [
        {
          product: 'CovarTeam',
          title: '上線前，發現並驗證風險',
          direction: '透過紅隊評測和 AI-BOM 模型供應鏈檢查發現潛在風險，形成 CT-2 簽章準入證據，協助團隊判斷模型與 Agent 是否適合上線。',
        },
        {
          product: 'CovarGate',
          title: '執行時，讓每次呼叫有邊界',
          direction: '圍繞模型、知識庫與工具呼叫，連結身分校驗、權限控制、人工審批與稽核，讓 Agent 按授權範圍行動。',
        },
        {
          product: 'CovarPri',
          title: '使用模型，同時保護敏感資料',
          direction: '圍繞可控模型的推理過程保護敏感資料，在模型可見範圍與業務任務效果之間建立清晰邊界。',
        },
        {
          product: 'EnclaveX',
          title: '可信環境，承載機密推理',
          direction: '以可信執行環境承載機密推理，結合執行環境驗證、金鑰管理與部署設計，保護推理執行過程。',
        },
      ],
      summary: '以機密推理為核心，連結上線前風險評測、執行階段權限治理與可信執行，讓企業 AI 從安全驗證走向業務應用。',
      sourcesTitle: '行業框架參考',
      sources: {
        safr: '2026-07-03 發布。',
        risk: '2026-10-07 發布，2027-10-07 生效。',
        imda: '2026-01-22 發布。',
      },
      action: '討論您的整合方案',
    },
    industries: {
      tag: '從一個場景開始',
      title: '從高價值、敏感資料密集的業務開始。',
      description: '圍繞法律、醫療與金融的敏感業務，連結機密推理與 AI 呼叫治理。',
      names: ['法律與法務', '醫療與生命科學', '金融與資產管理'],
      action: '查看場景與評估重點',
    },
    evaluation: {
      tag: '如何開始',
      title: '從一個業務問題，到一條可落地的整合方式。',
      description: '從業務場景出發，梳理資料與權限邊界，明確驗證目標與整合方式。',
      outputLabel: '階段輸出',
      steps: [
        { title: '界定需求', description: '確認業務任務、資料敏感級別與目標模型。', deliverable: '業務需求與驗收目標清單' },
        { title: '明確邊界', description: '梳理資料流、權限與部署位置。', deliverable: '產品組合、資料流與部署草案' },
        { title: '設計驗證', description: '對照品質、安全、效能與成本目標開展驗證。', deliverable: '聯調與評測計畫、結果紀錄' },
        { title: '決定下一步', description: '根據驗證結果，明確試點範圍與責任分工。', deliverable: '試點範圍、預算與實施方案' },
      ],
    },
    faq: {
      title: '關於整合的幾個問題',
      items: [
        { question: '如何開始企業整合？', answer: '從一個業務場景開始，提交聯絡資訊與關注的產品方向。CovarAI 團隊將與您溝通需求，一起確定產品組合、整合方式和驗證目標。' },
        { question: '評估時需要上傳合約、病歷或客戶資料嗎？', answer: '不需要，也請勿透過官網提交這些內容。先說明業務方向和聯絡人資訊；如後續需要樣本，應先確認授權、保密及處理要求，優先使用合成或去識別化資料。' },
        { question: '有哪些部署方式？', answer: '可根據資料邊界與基礎設施選擇本地、私有化或混合部署，結合模型、網關與可信執行環境規劃整合方式。' },
        { question: '如何評估效能、效果和成本？', answer: '圍繞目標業務任務，比較推理品質、延遲、吞吐與算力成本，形成適合您團隊的整合方案。' },
      ],
    },
    contact: {
      title: '從您最想推進的一個 AI 場景開始。',
      description: '告訴我們您希望解決的業務問題、正在使用的模型或系統，一起確定適合您團隊的產品與整合方式。',
      note: '僅提交必要的聯絡資訊。請勿填寫業務機密、患者資訊、客戶資料或正式環境憑證。',
      privacy: '隱私政策',
    },
  },
  en: {
    hero: {
      badge: 'CovarAI · Confidential Inference Infrastructure',
      title: 'Confidential inference at the core.',
      emphasis: 'AI for your sensitive workflows.',
      description: 'CovarAI brings sensitive data protection, trusted execution and AI / agent access governance to enterprises, helping teams use AI for knowledge search, document analysis and collaboration within controlled data and access boundaries.',
      primary: 'Request an evaluation',
      secondary: 'Explore products & technology',
      flow: {
        title: 'How confidential inference protects an AI request',
        dataDomain: 'Enterprise data',
        executionDomain: 'Protected inference',
        dataBoundary: 'Controlled data & keys',
        executionBoundary: 'Trusted execution',
        steps: [
          { title: 'Protect data', description: 'Sensitive business data enters a protection flow with defined model visibility and key-control boundaries.' },
          { title: 'Run inference', description: 'CovarPri inference data protection and EnclaveX trusted execution work together to protect computation.' },
          { title: 'Return results', description: 'Results return to business applications for use within enterprise-defined data and access boundaries.' },
        ],
        pause: 'Pause autoplay',
        resume: 'Resume autoplay',
        explore: 'Explore products & technology',
      },
    },
    scope: {
      tag: 'When to talk to us',
      title: 'When you need AI without relaxing data and access controls.',
      description: 'From knowledge search to agent collaboration, consider data protection, model quality and integration costs together.',
      items: [
        { title: 'Use AI without exposing sensitive data', description: 'Protect sensitive information in contracts, research and internal knowledge.' },
        { title: 'Give agents tools, not unlimited authority', description: 'Authorize knowledge access, tool calls and high-risk actions.' },
        { title: 'Move from experiments to business integration', description: 'Connect existing models and systems with deployment, performance and operations in mind.' },
      ],
      action: 'Find the right products',
    },
    governance: {
      tag: 'The CovarAI product suite',
      title: 'Protect data. Govern actions. Enable trusted execution.',
      description: 'From pre-release evaluation to runtime execution, CovarTeam, CovarGate, CovarPri and EnclaveX connect confidential inference and security governance to enterprise applications.',
      items: [
        {
          product: 'CovarTeam',
          title: 'Find and evaluate risks before release',
          direction: 'Red teaming and AI-BOM model supply-chain checks uncover potential risks. CT-2 signed admission evidence helps teams decide whether models and agents are ready for release.',
        },
        {
          product: 'CovarGate',
          title: 'Keep every runtime request within bounds',
          direction: 'Connect identity checks, permissions, human approval and audit to model, knowledge-base and tool requests so agents act within their authority.',
        },
        {
          product: 'CovarPri',
          title: 'Use models while protecting sensitive data',
          direction: 'Protect sensitive data during inference with controllable models, defining clear model visibility boundaries while considering business task quality.',
        },
        {
          product: 'EnclaveX',
          title: 'Run confidential inference in a trusted environment',
          direction: 'Bring confidential inference into trusted execution environments, combining environment verification, key management and deployment design to protect inference execution.',
        },
      ],
      summary: 'With confidential inference at its core, CovarAI connects pre-release risk evaluation, runtime access governance and trusted execution to help enterprises bring AI and agents into real workflows.',
      sourcesTitle: 'Industry framework references',
      sources: {
        safr: 'Published 2026-07-03.',
        risk: 'Published 2026-10-07; effective 2027-10-07.',
        imda: 'Published 2026-01-22.',
      },
      action: 'Discuss your integration',
    },
    industries: {
      tag: 'Start with one workflow',
      title: 'Start with high-value workflows rich in sensitive data.',
      description: 'Connect confidential inference and AI access governance for sensitive legal, healthcare and financial workflows.',
      names: ['Legal & professional services', 'Healthcare & life sciences', 'Finance & asset management'],
      action: 'Explore use cases & evaluation focus',
    },
    evaluation: {
      tag: 'Getting started',
      title: 'From a business problem to a practical integration path.',
      description: 'Start with your workflow, map data and access boundaries, and define validation goals and integration steps.',
      outputLabel: 'Stage output',
      steps: [
        { title: 'Define the need', description: 'Identify the task, data sensitivity and target models.', deliverable: 'Business requirements and acceptance goals' },
        { title: 'Map the boundaries', description: 'Map data flows, permissions and deployment locations.', deliverable: 'Product combination, data flow and deployment outline' },
        { title: 'Design the validation', description: 'Validate quality, security, performance and cost goals.', deliverable: 'Integration and evaluation plans with result records' },
        { title: 'Decide what follows', description: 'Use validation results to assign pilot scope and responsibilities.', deliverable: 'Pilot scope, budget and implementation plan' },
      ],
    },
    faq: {
      title: 'Before we start',
      items: [
        { question: 'How do we start an enterprise integration?', answer: 'Start with one workflow and share your contact details and product interests. The CovarAI team will discuss your needs and help define a product combination, integration path and validation goals.' },
        { question: 'Do I need to upload contracts, patient records or customer data?', answer: 'No. Please do not send them through this website. Start with your business context and contact details. If samples are needed later, agree on authorization, confidentiality and handling first; prefer synthetic or de-identified data.' },
        { question: 'What deployment options are available?', answer: 'Choose local, private or hybrid deployment around your data boundaries and infrastructure, integrating models, gateways and trusted execution environments.' },
        { question: 'How do we evaluate quality, performance and cost?', answer: 'Compare inference quality, latency, throughput and compute costs for your target workflow to shape an integration plan for your team.' },
      ],
    },
    contact: {
      title: 'Start with the AI workflow that matters most to your team.',
      description: 'Tell us the business problem you want to solve and the models or systems you use so we can identify the right products and integration path for your team.',
      note: 'Share only necessary contact information. Do not include business secrets, patient information, customer records or production credentials.',
      privacy: 'Privacy policy',
    },
  },
};

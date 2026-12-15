import type { Language } from '../types';

export type Audience = 'executive' | 'security' | 'developer';
interface AudienceCopy {
  tag: string;
  title: string;
  description: string;
  sections: { title: string; description: string; points: string[] }[];
}
interface SiteCopy {
  nav: { home: string; products: string; industries: string; technology: string; company: string; resources: string; menu: string; shortAction: string };
  products: { tag: string; title: string; description: string; need: string; features: string; output: string; explore: string; action: string };
  evidence: { title: string; description: string; items: { title: string; description: string }[] };
  integration: { title: string; description: string; governance: string; inference: string; governanceDescription: string; inferenceDescription: string };
  contact: { title: string; description: string; email: string };
  about: { title: string; description: string; resources: string; privacy: string };
  audiences: Record<Audience, AudienceCopy>;
}

export const siteCopy: Record<Language, SiteCopy> = {
  'zh-CN': {
    nav: { home: '首页', products: '产品', industries: '行业方案', technology: '技术与接入', company: '关于我们', resources: '专业视角', menu: '导航', shortAction: '咨询' },
    products: { tag: 'CovarAI 产品体系', title: '四款产品，连接机密推理与 Agent 治理。', description: '以 CovarPri 与 EnclaveX 构建机密推理核心，连接 CovarGate 的运行时权限治理和 CovarTeam 的上线前评测。从一个业务需求开始，选择适合您的产品组合。', need: '什么时候选择', features: '如何发挥作用', output: '为业务带来什么', explore: '了解产品', action: '讨论产品接入' },
    evidence: {
      title: '把信任建立在可验证的输出上。',
      description: '从评测到执行，让安全团队和业务团队能够沿着同一条证据链协作。',
      items: [
        { title: '上线评测与准入', description: '围绕红队评测、AI-BOM 检查、CT-2 签名证据与修复回归，形成上线决策依据。' },
        { title: '请求与动作审计', description: '连接身份、权限、人工审批和工具调用记录，追溯 Agent 为什么可以执行某个动作。' },
        { title: '推理执行信任', description: '结合运行环境验证、密钥控制和数据流，明确推理中的保护与执行边界。' },
      ],
    },
    integration: { title: '两条接入路径，服务不同的业务需求。', description: '接口接入与模型执行层保护分工协作，不把协议兼容等同于机密推理。', governance: '已有模型与 Agent 的调用治理', inference: '可控模型的机密推理', governanceDescription: '通过 CovarGate 连接现有模型接口、知识库与工具，建立身份、权限、审批和审计流程。', inferenceDescription: '结合 CovarPri 的推理数据保护与 EnclaveX 的可信执行，围绕模型、运行环境和密钥管理规划接入。' },
    contact: { title: '从一个敏感业务场景开始。', description: '告诉我们您想推进的业务任务，一起选择产品组合、接入路径和验证目标。', email: '联系 CovarAI 团队' },
    about: { title: '关于 CovarAI', description: 'CovarAI 专注机密推理，将敏感数据保护、可信执行与 AI / Agent 治理连接到企业应用。我们从真实的业务需求出发，让技术保护与业务价值形成同一条落地路径。', resources: '更多专业视角', privacy: '隐私说明' },
    audiences: {
      executive: {
        tag: '业务与管理视角', title: '在安全边界内，让 AI 投入产生业务价值。',
        description: '从敏感数据密集的业务出发，把机密推理、系统接入和团队协作连接起来，而不是先围绕算力采购做决定。',
        sections: [
          { title: '先选择值得推进的业务任务', description: '优先聚焦知识检索、文档分析和受控业务协作，让试点对应具体的团队需求。', points: ['明确业务用户与工作流程', '确定数据敏感级别和使用范围', '约定质量、效率与接入的验收目标'] },
          { title: '让产品组合服务现有系统', description: 'CovarPri 与 EnclaveX 保护推理，CovarGate 约束调用，CovarTeam 支持上线评测。', points: ['从一个场景选择所需产品', '连接已有模型、知识库与业务应用', '按企业基础设施规划本地、私有化或混合部署'] },
          { title: '用任务结果决定下一步投入', description: '围绕真实任务比较质量、延迟、吞吐、算力和运维成本，让预算与实施范围相匹配。', points: ['先定义基线和验收方式', '确定业务复核与责任分工', '依据验证结果推进试点与后续接入'] },
        ],
      },
      security: {
        tag: '安全与治理视角', title: '保护推理中的数据，管住 Agent 的每次行动。',
        description: '把数据保护、可信执行、权限控制与上线评测连接起来，帮助团队建立可追溯的 AI 安全流程。',
        sections: [
          { title: '上线前：先发现风险', description: 'CovarTeam 连接红队评测、AI-BOM 模型供应链检查和 CT-2 签名准入证据。', points: ['识别模型与 Agent 的潜在风险', '跟踪修复与回归结果', '用准入证据支持上线决策'] },
          { title: '运行时：让动作按授权执行', description: 'CovarGate 将请求防护与身份、权限、人工审批及审计连接。', points: ['明确模型、知识库与工具访问范围', '为高风险动作设置审批流程', '追溯请求、授权与工具执行'] },
          { title: '推理中：建立数据与执行边界', description: 'CovarPri 保护可控模型的推理数据，EnclaveX 建立可信执行环境。', points: ['梳理模型可见范围与推理数据流', '确认运行环境验证与密钥控制', '将执行证据纳入企业安全流程'] },
        ],
      },
      developer: {
        tag: '技术与接入', title: '把机密推理与调用治理接入现有 AI 工作流。',
        description: '从现有应用、模型和基础设施出发，区分接口层治理与模型执行层保护，选择清晰的集成路径。',
        sections: [
          { title: '接入调用治理', description: '通过 CovarGate 连接模型接口、知识库和工具调用，为 Agent 建立受控的运行路径。', points: ['配置请求入口、身份与访问策略', '定义工具权限和人工审批条件', '连接企业审计与业务日志'] },
          { title: '接入机密推理', description: '在可控模型上结合 CovarPri 与 EnclaveX，规划推理数据保护和可信执行。', points: ['确认模型、运行时和执行环境', '明确推理数据与张量的保护流程', '规划密钥管理、环境验证和结果返回'] },
          { title: '验证后接入业务', description: '将业务质量与安全要求放进同一套验收流程，结合 CovarTeam 评测和回归推进上线。', points: ['使用合成或经授权脱敏的样本', '对照基线验证质量、延迟与吞吐', '确认调用审计与运行维护方式'] },
        ],
      },
    },
  },
  'zh-TW': {
    nav: { home: '首頁', products: '產品', industries: '行業方案', technology: '技術與整合', company: '關於我們', resources: '專業視角', menu: '導覽', shortAction: '諮詢' },
    products: { tag: 'CovarAI 產品體系', title: '四款產品，連結機密推理與 Agent 治理。', description: '以 CovarPri 與 EnclaveX 建構機密推理核心，連結 CovarGate 的執行階段權限治理和 CovarTeam 的上線前評測。從一個業務需求開始，選擇適合您的產品組合。', need: '什麼時候選擇', features: '如何發揮作用', output: '為業務帶來什麼', explore: '了解產品', action: '討論產品整合' },
    evidence: {
      title: '把信任建立在可驗證的輸出上。', description: '從評測到執行，讓安全團隊和業務團隊能夠沿著同一條證據鏈協作。',
      items: [
        { title: '上線評測與準入', description: '圍繞紅隊評測、AI-BOM 檢查、CT-2 簽章證據與修復回歸，形成上線決策依據。' },
        { title: '請求與動作稽核', description: '連結身分、權限、人工審批和工具呼叫紀錄，追溯 Agent 為什麼可以執行某個動作。' },
        { title: '推理執行信任', description: '結合執行環境驗證、金鑰控制和資料流，明確推理中的保護與執行邊界。' },
      ],
    },
    integration: { title: '兩條整合方式，服務不同的業務需求。', description: '介面整合與模型執行層保護分工協作，不把協定相容等同於機密推理。', governance: '既有模型與 Agent 的呼叫治理', inference: '可控模型的機密推理', governanceDescription: '透過 CovarGate 連結既有模型介面、知識庫與工具，建立身分、權限、審批和稽核流程。', inferenceDescription: '結合 CovarPri 的推理資料保護與 EnclaveX 的可信執行，圍繞模型、執行環境和金鑰管理規劃整合。' },
    contact: { title: '從一個敏感業務場景開始。', description: '告訴我們您想推進的業務任務，一起選擇產品組合、整合方式和驗證目標。', email: '聯絡 CovarAI 團隊' },
    about: { title: '關於 CovarAI', description: 'CovarAI 專注機密推理，將敏感資料保護、可信執行與 AI / Agent 治理連結到企業應用。我們從真實的業務需求出發，讓技術保護與業務價值形成同一條落地方式。', resources: '更多專業視角', privacy: '隱私說明' },
    audiences: {
      executive: {
        tag: '業務與管理視角', title: '在安全邊界內，讓 AI 投入產生業務價值。', description: '從敏感資料密集的業務出發，把機密推理、系統整合和團隊協作連結起來，而不是先圍繞算力採購做決定。',
        sections: [
          { title: '先選擇值得推進的業務任務', description: '優先聚焦知識檢索、文件分析和受控業務協作，讓試點對應具體的團隊需求。', points: ['明確業務使用者與工作流程', '確定資料敏感級別和使用範圍', '約定品質、效率與整合的驗收目標'] },
          { title: '讓產品組合服務既有系統', description: 'CovarPri 與 EnclaveX 保護推理，CovarGate 約束呼叫，CovarTeam 支援上線評測。', points: ['從一個場景選擇所需產品', '連結既有模型、知識庫與業務應用', '按企業基礎設施規劃本地、私有化或混合部署'] },
          { title: '用任務結果決定下一步投入', description: '圍繞真實任務比較品質、延遲、吞吐、算力和維運成本，讓預算與實施範圍相匹配。', points: ['先定義基線和驗收方式', '確定業務複核與責任分工', '依據驗證結果推進試點與後續整合'] },
        ],
      },
      security: {
        tag: '安全與治理視角', title: '保護推理中的資料，管住 Agent 的每次行動。', description: '把資料保護、可信執行、權限控制與上線評測連結起來，協助團隊建立可追溯的 AI 安全流程。',
        sections: [
          { title: '上線前：先發現風險', description: 'CovarTeam 連結紅隊評測、AI-BOM 模型供應鏈檢查和 CT-2 簽章準入證據。', points: ['識別模型與 Agent 的潛在風險', '追蹤修復與回歸結果', '用準入證據支援上線決策'] },
          { title: '執行時：讓動作按授權執行', description: 'CovarGate 將請求防護與身分、權限、人工審批及稽核連結。', points: ['明確模型、知識庫與工具存取範圍', '為高風險動作設定審批流程', '追溯請求、授權與工具執行'] },
          { title: '推理中：建立資料與執行邊界', description: 'CovarPri 保護可控模型的推理資料，EnclaveX 建立可信執行環境。', points: ['梳理模型可見範圍與推理資料流', '確認執行環境驗證與金鑰控制', '將執行證據納入企業安全流程'] },
        ],
      },
      developer: {
        tag: '技術與整合', title: '把機密推理與呼叫治理整合到既有 AI 工作流。', description: '從既有應用、模型和基礎設施出發，區分介面層治理與模型執行層保護，選擇清晰的整合方式。',
        sections: [
          { title: '整合呼叫治理', description: '透過 CovarGate 連結模型介面、知識庫和工具呼叫，為 Agent 建立受控的執行方式。', points: ['設定請求入口、身分與存取策略', '定義工具權限和人工審批條件', '連結企業稽核與業務日誌'] },
          { title: '整合機密推理', description: '在可控模型上結合 CovarPri 與 EnclaveX，規劃推理資料保護和可信執行。', points: ['確認模型、執行階段和執行環境', '明確推理資料與張量的保護流程', '規劃金鑰管理、環境驗證和結果返回'] },
          { title: '驗證後整合到業務', description: '將業務品質與安全要求放進同一套驗收流程，結合 CovarTeam 評測和回歸推進上線。', points: ['使用合成或經授權去識別化的樣本', '對照基線驗證品質、延遲與吞吐', '確認呼叫稽核與執行維護方式'] },
        ],
      },
    },
  },
  en: {
    nav: { home: 'Home', products: 'Products', industries: 'Solutions', technology: 'Technology', company: 'Company', resources: 'Perspectives', menu: 'Navigation', shortAction: 'Talk to us' },
    products: { tag: 'The CovarAI product suite', title: 'Four products connecting confidential inference and agent governance.', description: 'Build the confidential inference core with CovarPri and EnclaveX. Connect CovarGate runtime access governance and CovarTeam pre-release evaluation. Start with one business need and choose the right combination.', need: 'When to choose it', features: 'How it works', output: 'What it brings to your workflow', explore: 'Explore product', action: 'Discuss product integration' },
    evidence: {
      title: 'Build trust through verifiable outputs.', description: 'Connect evaluation and execution so security and business teams can work with the same evidence chain.',
      items: [
        { title: 'Release evaluation and admission', description: 'Use red teaming, AI-BOM checks, CT-2 signed evidence and regression results to support release decisions.' },
        { title: 'Request and action audit', description: 'Connect identity, permissions, human approvals and tool-call records to trace why an agent may perform an action.' },
        { title: 'Inference execution trust', description: 'Combine environment verification, key control and data flows to define protection and execution boundaries.' },
      ],
    },
    integration: { title: 'Two integration paths for different business needs.', description: 'Interface integration and model execution protection work together. Protocol compatibility is not the same as confidential inference.', governance: 'Govern existing models and agents', inference: 'Confidential inference for controllable models', governanceDescription: 'Use CovarGate to connect existing model interfaces, knowledge and tools with identity, permissions, approvals and audit.', inferenceDescription: 'Combine CovarPri inference data protection and EnclaveX trusted execution, planning around models, environments and key management.' },
    contact: { title: 'Start with one sensitive workflow.', description: 'Tell us the task you want to move forward. Together, choose products, an integration path and validation goals.', email: 'Contact the CovarAI team' },
    about: { title: 'About CovarAI', description: 'CovarAI focuses on confidential inference, connecting sensitive data protection, trusted execution and AI / agent governance to enterprise applications. We start with real workflows to bring technical protection and business value into the same integration path.', resources: 'More perspectives', privacy: 'Privacy notice' },
    audiences: {
      executive: {
        tag: 'Business and leadership', title: 'Turn AI investment into business value within clear security boundaries.', description: 'Start with sensitive workflows. Connect confidential inference, system integration and team collaboration to create business value.',
        sections: [
          { title: 'Choose a workflow worth advancing', description: 'Focus on knowledge search, document analysis and controlled collaboration so pilots address a specific team need.', points: ['Identify users and business workflows', 'Define data sensitivity and usage scope', 'Agree on quality, efficiency and integration goals'] },
          { title: 'Fit products to existing systems', description: 'CovarPri and EnclaveX protect inference. CovarGate governs requests. CovarTeam supports release evaluation.', points: ['Choose products for one initial workflow', 'Connect existing models, knowledge and applications', 'Plan local, private or hybrid deployment around your infrastructure'] },
          { title: 'Use task results to guide investment', description: 'Compare quality, latency, throughput, compute and operating costs for actual tasks, matching budgets to implementation scope.', points: ['Define a baseline and acceptance measures', 'Assign business review and responsibilities', 'Use validation results to guide pilots and further integration'] },
        ],
      },
      security: {
        tag: 'Security and governance', title: 'Protect inference data. Govern every agent action.', description: 'Connect data protection, trusted execution, access control and pre-release evaluation into a traceable AI security process.',
        sections: [
          { title: 'Before release: uncover risks', description: 'CovarTeam connects red teaming, AI-BOM model supply-chain checks and CT-2 signed admission evidence.', points: ['Identify potential model and agent risks', 'Track fixes and regression results', 'Support release decisions with admission evidence'] },
          { title: 'At runtime: enforce authorization', description: 'CovarGate connects request protection with identity, permissions, human approvals and audit.', points: ['Define model, knowledge and tool access', 'Require approval for high-risk actions', 'Trace requests, authorization and tool execution'] },
          { title: 'During inference: establish trust boundaries', description: 'CovarPri protects inference data for controllable models. EnclaveX establishes trusted execution environments.', points: ['Map model visibility and inference data flows', 'Verify environments and key control', 'Connect execution evidence to enterprise security processes'] },
        ],
      },
      developer: {
        tag: 'Technology and integration', title: 'Bring confidential inference and access governance to existing AI workflows.', description: 'Start with your applications, models and infrastructure. Separate interface-level governance from model execution protection to choose a clear integration path.',
        sections: [
          { title: 'Integrate access governance', description: 'Use CovarGate to connect model interfaces, knowledge and tools into a controlled agent runtime.', points: ['Configure request entry, identity and access policies', 'Define tool permissions and human approval conditions', 'Connect enterprise audit and application logs'] },
          { title: 'Integrate confidential inference', description: 'Combine CovarPri and EnclaveX for controllable models to plan inference data protection and trusted execution.', points: ['Confirm models, runtimes and execution environments', 'Define inference data and tensor protection flows', 'Plan key management, environment verification and returning results'] },
          { title: 'Validate before business integration', description: 'Bring business quality and security into one acceptance process, connecting CovarTeam evaluation and regression to release planning.', points: ['Use synthetic or authorized de-identified samples', 'Compare quality, latency and throughput against a baseline', 'Confirm request audit and operational maintenance'] },
        ],
      },
    },
  },
};

import type { IndustryScenarioId, Language } from '../types';
import type { ProductName } from './products';

type IndustryCopy = { heading: string; examples: string[]; reviewHeading: string; review: string };

export const industryCopy: Record<IndustryScenarioId, Record<Language, IndustryCopy>> = {
  legal: {
    'zh-CN': { heading: '适合从这些业务开始', examples: ['合同审阅与条款检索', '并购尽职调查资料分析', '争议解决与文档检索'], reviewHeading: '业务团队获得什么', review: '在受控的数据与权限范围内使用 AI 辅助审阅，形成供法律团队复核的条款摘要、风险线索与检索依据。' },
    'zh-TW': { heading: '適合從這些業務開始', examples: ['合約審閱與條款檢索', '併購盡職調查資料分析', '爭議解決與文件檢索'], reviewHeading: '業務團隊獲得什麼', review: '在受控的資料與權限範圍內使用 AI 輔助審閱，形成供法律團隊複核的條款摘要、風險線索與檢索依據。' },
    en: { heading: 'Workflows to start with', examples: ['Contract review and clause search', 'M&A due diligence document analysis', 'Dispute resolution and document search'], reviewHeading: 'What your team gains', review: 'Use AI-assisted review within controlled data and access boundaries, producing clause summaries, risk leads and retrieval references for legal review.' },
  },
  healthcare: {
    'zh-CN': { heading: '适合从这些业务开始', examples: ['临床文献检索与总结', '医疗机构内部知识检索', '生命科学研究资料分析'], reviewHeading: '业务团队获得什么', review: '连接已授权的研究资料与内部知识，形成可追溯的文献摘要和研究线索，支持专业团队复核与协作。' },
    'zh-TW': { heading: '適合從這些業務開始', examples: ['臨床文獻檢索與摘要', '醫療機構內部知識檢索', '生命科學研究資料分析'], reviewHeading: '業務團隊獲得什麼', review: '連結已授權的研究資料與內部知識，形成可追溯的文獻摘要和研究線索，支援專業團隊複核與協作。' },
    en: { heading: 'Workflows to start with', examples: ['Clinical literature search and summaries', 'Internal healthcare knowledge search', 'Life sciences research document analysis'], reviewHeading: 'What your team gains', review: 'Connect authorized research and internal knowledge to produce traceable literature summaries and research leads for professional review and collaboration.' },
  },
  finance: {
    'zh-CN': { heading: '适合从这些业务开始', examples: ['投资研究资料检索与总结', '内部政策和报告查询', '金融业务文档分析'], reviewHeading: '业务团队获得什么', review: '在授权范围内连接研报、政策与业务文档，输出带检索依据的分析摘要，并保留知识访问与工具调用的审计线索。' },
    'zh-TW': { heading: '適合從這些業務開始', examples: ['投資研究資料檢索與摘要', '內部政策和報告查詢', '金融業務文件分析'], reviewHeading: '業務團隊獲得什麼', review: '在授權範圍內連結研究報告、政策與業務文件，輸出帶檢索依據的分析摘要，並保留知識存取與工具呼叫的稽核線索。' },
    en: { heading: 'Workflows to start with', examples: ['Investment research search and summaries', 'Internal policy and report lookup', 'Financial business document analysis'], reviewHeading: 'What your team gains', review: 'Connect research, policies and business documents within authorized boundaries. Produce summaries with retrieval references and preserve knowledge-access and tool-call audit trails.' },
  },
};

interface IndustryStory {
  title: string;
  challengeTitle: string;
  challenge: string;
  flowTitle: string;
  flow: { title: string; description: string }[];
  productsTitle: string;
  products: ProductName[];
}
export const industryStories: Record<IndustryScenarioId, Record<Language, IndustryStory>> = {
  legal: {
    'zh-CN': {
      title: '让合同审阅与尽调分析用上机密推理。', challengeTitle: '资料需要被分析，机密不能失去控制。',
      challenge: '合同、案卷与尽调资料往往包含客户信息和业务机密。法律团队既希望利用 AI 检索与整理资料，也需要控制谁能访问、模型能看见什么，以及结果如何复核。',
      flowTitle: '一份合同如何进入受控的 AI 工作流',
      flow: [
        { title: '连接授权资料', description: '从现有合同系统与知识库出发，通过 CovarGate 明确人员、资料和工具的访问权限。' },
        { title: '保护推理过程', description: '在可控模型上使用 CovarPri 保护推理数据，结合 EnclaveX 建立可信执行环境。' },
        { title: '返回业务应用', description: '把条款检索和分析摘要返回现有审阅流程，供法律团队核对出处与复核结果。' },
      ],
      productsTitle: '从数据保护到上线评测', products: ['CovarPri', 'EnclaveX', 'CovarGate', 'CovarTeam'],
    },
    'zh-TW': {
      title: '讓合約審閱與盡調分析用上機密推理。', challengeTitle: '資料需要被分析，機密不能失去控制。',
      challenge: '合約、案卷與盡調資料往往包含客戶資訊和業務機密。法律團隊既希望利用 AI 檢索與整理資料，也需要控制誰能存取、模型能看見什麼，以及結果如何複核。',
      flowTitle: '一份合約如何進入受控的 AI 工作流',
      flow: [
        { title: '連結授權資料', description: '從既有合約系統與知識庫出發，透過 CovarGate 明確人員、資料和工具的存取權限。' },
        { title: '保護推理過程', description: '在可控模型上使用 CovarPri 保護推理資料，結合 EnclaveX 建立可信執行環境。' },
        { title: '返回業務應用', description: '把條款檢索和分析摘要返回既有審閱流程，供法律團隊核對出處與複核結果。' },
      ],
      productsTitle: '從資料保護到上線評測', products: ['CovarPri', 'EnclaveX', 'CovarGate', 'CovarTeam'],
    },
    en: {
      title: 'Bring confidential inference to contract review and due diligence.', challengeTitle: 'Analyze documents without losing control of sensitive information.',
      challenge: 'Contracts and due diligence materials contain client information and business secrets. Legal teams need AI-assisted retrieval and analysis with clear access, model visibility and output review.',
      flowTitle: 'A contract in a controlled AI workflow',
      flow: [
        { title: 'Connect authorized documents', description: 'Start with existing contract systems and knowledge bases. Use CovarGate to define access for people, documents and tools.' },
        { title: 'Protect inference', description: 'Use CovarPri to protect inference data for controllable models, with EnclaveX establishing trusted execution.' },
        { title: 'Return to the business application', description: 'Bring clause retrieval and summaries into existing review workflows so legal teams can check references and review outputs.' },
      ],
      productsTitle: 'From data protection to release evaluation', products: ['CovarPri', 'EnclaveX', 'CovarGate', 'CovarTeam'],
    },
  },
  healthcare: {
    'zh-CN': {
      title: '让研究资料与内部知识，在保护下发挥价值。', challengeTitle: '推动研究协作，同时守住资料边界。',
      challenge: '医疗与生命科学团队需要连接分散的文献、研究资料和内部知识。不同团队的数据权限、资料敏感级别与使用目的，让简单接入一个模型远远不够。',
      flowTitle: '从研究问题到可复核的知识结果',
      flow: [
        { title: '连接授权知识', description: '围绕已授权的文献与内部知识库，通过 CovarGate 定义团队、知识范围和工具权限。' },
        { title: '保护资料与执行', description: '使用 CovarPri 保护可控模型推理中的敏感资料，以 EnclaveX 支撑可信执行。' },
        { title: '支撑专业协作', description: '将资料摘要和检索线索返回现有研究应用，保留出处并由专业团队复核。' },
      ],
      productsTitle: '连接研究应用与安全流程', products: ['CovarPri', 'EnclaveX', 'CovarGate', 'CovarTeam'],
    },
    'zh-TW': {
      title: '讓研究資料與內部知識，在保護下發揮價值。', challengeTitle: '推動研究協作，同時守住資料邊界。',
      challenge: '醫療與生命科學團隊需要連結分散的文獻、研究資料和內部知識。不同團隊的資料權限、資料敏感級別與使用目的，讓簡單整合一個模型遠遠不夠。',
      flowTitle: '從研究問題到可複核的知識結果',
      flow: [
        { title: '連結授權知識', description: '圍繞已授權的文獻與內部知識庫，透過 CovarGate 定義團隊、知識範圍和工具權限。' },
        { title: '保護資料與執行', description: '使用 CovarPri 保護可控模型推理中的敏感資料，以 EnclaveX 支撐可信執行。' },
        { title: '支援專業協作', description: '將資料摘要和檢索線索返回既有研究應用，保留出處並由專業團隊複核。' },
      ],
      productsTitle: '連結研究應用與安全流程', products: ['CovarPri', 'EnclaveX', 'CovarGate', 'CovarTeam'],
    },
    en: {
      title: 'Put research and internal knowledge to work with data protection.', challengeTitle: 'Advance research collaboration while maintaining data boundaries.',
      challenge: 'Healthcare and life sciences teams need to connect literature, research and internal knowledge. Different access rights, sensitivity levels and purposes require more than connecting a model.',
      flowTitle: 'From a research question to reviewable knowledge',
      flow: [
        { title: 'Connect authorized knowledge', description: 'Use authorized literature and internal knowledge bases. Define teams, knowledge scope and tool access through CovarGate.' },
        { title: 'Protect data and execution', description: 'Use CovarPri to protect sensitive inference data for controllable models and EnclaveX for trusted execution.' },
        { title: 'Support professional collaboration', description: 'Return summaries and retrieval leads to existing research applications, preserving references for professional review.' },
      ],
      productsTitle: 'Connect research applications and security processes', products: ['CovarPri', 'EnclaveX', 'CovarGate', 'CovarTeam'],
    },
  },
  finance: {
    'zh-CN': {
      title: '让投研与业务分析，在授权范围内使用 AI。', challengeTitle: '知识可以流动，权限与机密不能失控。',
      challenge: '研报、内部政策与业务文档分布在不同系统。金融团队希望使用 AI 提升检索与分析能力，同时需要控制数据范围、工具调用和业务动作。',
      flowTitle: '一项投研任务的受控接入路径',
      flow: [
        { title: '明确访问范围', description: '通过 CovarGate 连接已有知识与工具，定义身份、权限和高风险动作的审批条件。' },
        { title: '保护敏感推理', description: '以 CovarPri 保护可控模型推理中的敏感数据，以 EnclaveX 建立执行信任边界。' },
        { title: '返回分析与审计', description: '将摘要和检索依据返回业务应用，保留调用线索，并通过 CovarTeam 评测与回归支持上线。' },
      ],
      productsTitle: '机密推理与调用治理协同', products: ['CovarPri', 'EnclaveX', 'CovarGate', 'CovarTeam'],
    },
    'zh-TW': {
      title: '讓投研與業務分析，在授權範圍內使用 AI。', challengeTitle: '知識可以流動，權限與機密不能失控。',
      challenge: '研究報告、內部政策與業務文件分布在不同系統。金融團隊希望使用 AI 提升檢索與分析能力，同時需要控制資料範圍、工具呼叫和業務動作。',
      flowTitle: '一項投研任務的受控整合方式',
      flow: [
        { title: '明確存取範圍', description: '透過 CovarGate 連結既有知識與工具，定義身分、權限和高風險動作的審批條件。' },
        { title: '保護敏感推理', description: '以 CovarPri 保護可控模型推理中的敏感資料，以 EnclaveX 建立執行信任邊界。' },
        { title: '返回分析與稽核', description: '將摘要和檢索依據返回業務應用，保留呼叫線索，並透過 CovarTeam 評測與回歸支援上線。' },
      ],
      productsTitle: '機密推理與呼叫治理協同', products: ['CovarPri', 'EnclaveX', 'CovarGate', 'CovarTeam'],
    },
    en: {
      title: 'Bring AI to research and business analysis within authorized boundaries.', challengeTitle: 'Let knowledge flow without losing control of access and secrets.',
      challenge: 'Research, internal policies and business documents span multiple systems. Financial teams need AI-assisted retrieval and analysis with control over data, tool calls and business actions.',
      flowTitle: 'A controlled integration path for a research task',
      flow: [
        { title: 'Define access', description: 'Connect existing knowledge and tools through CovarGate. Define identity, permissions and approval conditions for high-risk actions.' },
        { title: 'Protect sensitive inference', description: 'Protect inference data for controllable models with CovarPri and establish execution trust boundaries with EnclaveX.' },
        { title: 'Return analysis and audit trails', description: 'Return summaries and references to applications, preserve request trails, and use CovarTeam evaluation and regression to support release.' },
      ],
      productsTitle: 'Connect confidential inference and access governance', products: ['CovarPri', 'EnclaveX', 'CovarGate', 'CovarTeam'],
    },
  },
};

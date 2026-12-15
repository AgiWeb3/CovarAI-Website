import type { Language } from '../types';

export const deploymentModes = ['local', 'private-cloud', 'hybrid'] as const;
export type DeploymentMode = (typeof deploymentModes)[number];
interface DeploymentModeCopy {
  name: string; fit: string; data: string; model: string; keys: string;
  nodes: { domain: string; title: string; detail: string }[];
}
interface DeploymentCopy {
  title: string; description: string; data: string; model: string; keys: string; action: string;
  modes: Record<DeploymentMode, DeploymentModeCopy>;
}
export const deploymentCopy: Record<Language, DeploymentCopy> = {
  'zh-CN': {
    title: '按您的数据与基础设施，选择接入方式。',
    description: '切换部署方式，看清业务系统、模型执行与密钥控制的关系。CovarGate 管理调用，CovarPri 与 EnclaveX 协作保护机密推理。',
    data: '数据路径', model: '模型执行', keys: '密钥控制', action: '讨论此部署方案',
    modes: {
      local: {
        name: '本地部署', fit: '面向已有本地算力、希望在企业环境内运行模型的团队。',
        data: '业务输入、推理与结果返回连接在企业环境内。', model: '可控模型在企业本地的可信执行环境运行。', keys: '由企业定义本地密钥管理、访问与释放策略。',
        nodes: [{ domain: '企业环境', title: '业务输入', detail: '知识库与业务应用' }, { domain: '企业环境', title: '调用治理', detail: 'CovarGate · 身份与权限' }, { domain: '企业环境', title: '机密推理', detail: 'CovarPri + EnclaveX' }, { domain: '企业环境', title: '结果返回', detail: '业务复核与调用审计' }],
      },
      'private-cloud': {
        name: '私有云部署', fit: '面向已有企业私有云、希望集中管理 AI 执行环境的团队。',
        data: '企业业务系统按授权数据流连接受控私有云。', model: '可控模型在企业管理的私有云可信环境运行。', keys: '将企业密钥管理与私有云运行环境验证连接。',
        nodes: [{ domain: '企业网络', title: '业务输入', detail: '授权的知识与应用' }, { domain: '受控私有云', title: '调用治理', detail: 'CovarGate · 策略与审批' }, { domain: '受控私有云', title: '机密推理', detail: 'CovarPri + EnclaveX' }, { domain: '企业网络', title: '结果返回', detail: '返回业务系统与审计流程' }],
      },
      hybrid: {
        name: '混合部署', fit: '面向企业侧保留数据与控制、同时连接机密执行环境的团队。',
        data: '敏感数据在企业侧进入保护流程，按定义的数据流连接机密执行环境。', model: '可控模型在配置的机密执行环境运行。', keys: '明确企业侧与机密执行环境的密钥控制及释放策略。',
        nodes: [{ domain: '企业环境', title: '业务输入', detail: '数据进入保护流程' }, { domain: '企业边界', title: '调用治理', detail: 'CovarGate · 授权与数据流' }, { domain: '机密执行环境', title: '机密推理', detail: 'CovarPri + EnclaveX' }, { domain: '企业环境', title: '结果返回', detail: '返回受控业务流程' }],
      },
    },
  },
  'zh-TW': {
    title: '按您的資料與基礎設施，選擇整合方式。',
    description: '切換部署方式，看清業務系統、模型執行與金鑰控制的關係。CovarGate 管理呼叫，CovarPri 與 EnclaveX 協作保護機密推理。',
    data: '資料路徑', model: '模型執行', keys: '金鑰控制', action: '討論此部署方案',
    modes: {
      local: {
        name: '本地部署', fit: '面向已有本地算力、希望在企業環境內執行模型的團隊。',
        data: '業務輸入、推理與結果返回連結在企業環境內。', model: '可控模型在企業本地的可信執行環境運行。', keys: '由企業定義本地金鑰管理、存取與釋放策略。',
        nodes: [{ domain: '企業環境', title: '業務輸入', detail: '知識庫與業務應用' }, { domain: '企業環境', title: '呼叫治理', detail: 'CovarGate · 身分與權限' }, { domain: '企業環境', title: '機密推理', detail: 'CovarPri + EnclaveX' }, { domain: '企業環境', title: '結果返回', detail: '業務複核與呼叫稽核' }],
      },
      'private-cloud': {
        name: '私有雲部署', fit: '面向已有企業私有雲、希望集中管理 AI 執行環境的團隊。',
        data: '企業業務系統按授權資料流連結受控私有雲。', model: '可控模型在企業管理的私有雲可信環境運行。', keys: '將企業金鑰管理與私有雲執行環境驗證連結。',
        nodes: [{ domain: '企業網路', title: '業務輸入', detail: '授權的知識與應用' }, { domain: '受控私有雲', title: '呼叫治理', detail: 'CovarGate · 策略與審批' }, { domain: '受控私有雲', title: '機密推理', detail: 'CovarPri + EnclaveX' }, { domain: '企業網路', title: '結果返回', detail: '返回業務系統與稽核流程' }],
      },
      hybrid: {
        name: '混合部署', fit: '面向企業側保留資料與控制、同時連結機密執行環境的團隊。',
        data: '敏感資料在企業側進入保護流程，按定義的資料流連結機密執行環境。', model: '可控模型在配置的機密執行環境運行。', keys: '明確企業側與機密執行環境的金鑰控制及釋放策略。',
        nodes: [{ domain: '企業環境', title: '業務輸入', detail: '資料進入保護流程' }, { domain: '企業邊界', title: '呼叫治理', detail: 'CovarGate · 授權與資料流' }, { domain: '機密執行環境', title: '機密推理', detail: 'CovarPri + EnclaveX' }, { domain: '企業環境', title: '結果返回', detail: '返回受控業務流程' }],
      },
    },
  },
  en: {
    title: 'Choose an integration around your data and infrastructure.',
    description: 'Switch deployments to explore applications, model execution and key control. CovarGate governs requests; CovarPri and EnclaveX work together to protect confidential inference.',
    data: 'Data path', model: 'Model execution', keys: 'Key control', action: 'Discuss this deployment',
    modes: {
      local: {
        name: 'Local deployment', fit: 'For teams with local compute that want to run models within enterprise infrastructure.',
        data: 'Connect business input, inference and returning results within enterprise infrastructure.', model: 'Run controllable models in a local trusted execution environment.', keys: 'Define enterprise policies for local key management, access and release.',
        nodes: [{ domain: 'Enterprise', title: 'Business input', detail: 'Knowledge and applications' }, { domain: 'Enterprise', title: 'Access governance', detail: 'CovarGate · Identity and permissions' }, { domain: 'Enterprise', title: 'Confidential inference', detail: 'CovarPri + EnclaveX' }, { domain: 'Enterprise', title: 'Return results', detail: 'Business review and request audit' }],
      },
      'private-cloud': {
        name: 'Private cloud', fit: 'For teams with enterprise private clouds and centralized AI execution management.',
        data: 'Connect business systems to a controlled private cloud through authorized data flows.', model: 'Run controllable models in enterprise-managed private cloud trusted environments.', keys: 'Connect enterprise key management to private cloud environment verification.',
        nodes: [{ domain: 'Enterprise network', title: 'Business input', detail: 'Authorized knowledge and applications' }, { domain: 'Private cloud', title: 'Access governance', detail: 'CovarGate · Policies and approvals' }, { domain: 'Private cloud', title: 'Confidential inference', detail: 'CovarPri + EnclaveX' }, { domain: 'Enterprise network', title: 'Return results', detail: 'Business systems and audit' }],
      },
      hybrid: {
        name: 'Hybrid deployment', fit: 'For teams retaining enterprise-side data and control while connecting confidential execution environments.',
        data: 'Protect sensitive data on the enterprise side and connect it through defined data flows to confidential execution.', model: 'Run controllable models in the configured confidential execution environment.', keys: 'Define key control and release policies across enterprise and confidential execution environments.',
        nodes: [{ domain: 'Enterprise', title: 'Business input', detail: 'Enter the data protection flow' }, { domain: 'Enterprise boundary', title: 'Access governance', detail: 'CovarGate · Authorization and data flow' }, { domain: 'Confidential execution', title: 'Confidential inference', detail: 'CovarPri + EnclaveX' }, { domain: 'Enterprise', title: 'Return results', detail: 'Controlled business workflows' }],
      },
    },
  },
};

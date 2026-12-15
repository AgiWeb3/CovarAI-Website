import type { Language } from '../types';

export const integrationLanguages = ['python', 'typescript', 'curl'] as const;
export type IntegrationLanguage = (typeof integrationLanguages)[number];
const message = 'Summarize this synthetic note: Project A completed its internal review.';
export const integrationExamples: Record<IntegrationLanguage, string> = {
  python: `import json
import os
from urllib.request import Request, HTTPRedirectHandler, build_opener

base_url = os.environ["COVARGATE_BASE_URL"]
token = os.environ["COVARGATE_API_TOKEN"]
model = os.environ["MODEL_ID"]
if not all(value.strip() for value in (base_url, token, model)):
    raise ValueError("Configure the gateway URL, API token and model ID.")

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        raise RuntimeError(f"Unexpected gateway redirect: HTTP {code}")

request = Request(
    base_url.rstrip("/") + "/chat/completions",
    method="POST",
    headers={"Authorization": "Bearer " + token, "Content-Type": "application/json"},
    data=json.dumps({
        "model": model,
        "messages": [{"role": "user", "content": "${message}"}]
    }).encode("utf-8")
)
with build_opener(NoRedirect()).open(request, timeout=30) as response:
    print(json.dumps(json.load(response), ensure_ascii=False, indent=2))`,
  typescript: `const baseUrl = process.env.COVARGATE_BASE_URL;
const token = process.env.COVARGATE_API_TOKEN;
const model = process.env.MODEL_ID;
if (!baseUrl?.trim() || !token?.trim() || !model?.trim()) {
  throw new Error("Configure the gateway URL, API token and model ID.");
}
const response = await fetch(baseUrl.replace(/\\/$/, "") + "/chat/completions", {
  method: "POST",
  redirect: "error",
  signal: AbortSignal.timeout(30000),
  headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
  body: JSON.stringify({
    model,
    messages: [{ role: "user", content: "${message}" }]
  })
});
if (!response.ok) throw new Error("Gateway HTTP " + response.status);
console.log(await response.json());`,
  curl: `set -eu
: "\${COVARGATE_BASE_URL:?Configure COVARGATE_BASE_URL}"
: "\${COVARGATE_API_TOKEN:?Configure COVARGATE_API_TOKEN}"
: "\${MODEL_ID:?Configure MODEL_ID}"
payload=$(python3 - <<'PY'
import json, os
model = os.environ["MODEL_ID"]
if not model.strip():
    raise ValueError("Configure MODEL_ID.")
print(json.dumps({
    "model": model,
    "messages": [{"role": "user", "content": "${message}"}]
}))
PY
)
response=$(curl --fail-with-body --silent --show-error --max-time 30 \\
  "\${COVARGATE_BASE_URL%/}/chat/completions" \\
  --header "Authorization: Bearer \${COVARGATE_API_TOKEN}" \\
  --header "Content-Type: application/json" \\
  --data "$payload" --write-out '\\n%{http_code}')
status=\${response##*$'\\n'}
if [[ "$status" != 2?? ]]; then
  printf 'Gateway HTTP %s\\n' "$status" >&2
  exit 1
fi
printf '%s\\n' "\${response%$'\\n'*}"`,
};

export const quickstartCopy: Record<Language, {
  title: string; description: string; setup: string; copy: string; copied: string; error: string;
  architecture: string; deployment: string; action: string; languages: Record<IntegrationLanguage, string>;
}> = {
  'zh-CN': {
    title: '用熟悉的语言，接入受控的 AI 调用。',
    description: '使用已部署的 CovarGate API 入口（含 API 路径前缀）、已配置的 Token 与模型 ID。请求权限由网关策略处理；模型执行层的机密推理由 CovarPri 与 EnclaveX 的接入方案承载。',
    setup: '配置 COVARGATE_BASE_URL、COVARGATE_API_TOKEN 和 MODEL_ID。Python 使用标准库；TypeScript 使用 Node.js 18+ 的 ESM 环境；cURL 示例使用 Bash 和 Python 3 生成 JSON。',
    copy: '复制代码', copied: '已复制', error: '复制失败，请手动选择代码。',
    architecture: '查看分层安全架构', deployment: '选择部署方式', action: '讨论工程接入',
    languages: { python: 'Python', typescript: 'TypeScript', curl: 'cURL' },
  },
  'zh-TW': {
    title: '用熟悉的語言，整合受控的 AI 呼叫。',
    description: '使用已部署的 CovarGate API 入口（含 API 路徑前綴）、已配置的 Token 與模型 ID。請求權限由網關策略處理；模型執行層的機密推理由 CovarPri 與 EnclaveX 的整合方案承載。',
    setup: '設定 COVARGATE_BASE_URL、COVARGATE_API_TOKEN 和 MODEL_ID。Python 使用標準函式庫；TypeScript 使用 Node.js 18+ 的 ESM 環境；cURL 範例使用 Bash 和 Python 3 產生 JSON。',
    copy: '複製程式碼', copied: '已複製', error: '複製失敗，請手動選取程式碼。',
    architecture: '查看分層安全架構', deployment: '選擇部署方式', action: '討論工程整合',
    languages: { python: 'Python', typescript: 'TypeScript', curl: 'cURL' },
  },
  en: {
    title: 'Integrate governed AI requests in a familiar language.',
    description: 'Use your deployed CovarGate API endpoint, including its API path prefix, configured token and model ID. Gateway policies govern requests; CovarPri and EnclaveX integration provides model execution-level confidential inference.',
    setup: 'Configure COVARGATE_BASE_URL, COVARGATE_API_TOKEN and MODEL_ID. Python uses the standard library; TypeScript requires Node.js 18+ in ESM mode; the cURL example uses Bash and Python 3 to generate JSON.',
    copy: 'Copy code', copied: 'Copied', error: 'Could not copy. Please select the code manually.',
    architecture: 'Explore layered security', deployment: 'Choose a deployment', action: 'Discuss engineering integration',
    languages: { python: 'Python', typescript: 'TypeScript', curl: 'cURL' },
  },
};

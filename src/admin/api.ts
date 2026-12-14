import { isMutationResult } from '../shared/admin-contracts';

export class AdminApiError extends Error {
  constructor(public readonly status: number, message: string) { super(message); }
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  try { return JSON.parse(text); } catch (error) {
    if (error instanceof SyntaxError) {
      throw new AdminApiError(response.ok ? 502 : response.status, '管理 API 返回了非 JSON 响应，请检查后端服务和同源代理配置。');
    }
    throw error;
  }
}
async function failed(response: Response, body: unknown): Promise<never> {
  const message = body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
    ? body.error : `管理请求失败（HTTP ${response.status}）。`;
  throw new AdminApiError(response.status, message);
}

export function basicAuthorization(username: string, password: string): string {
  if (username.includes(':')) throw new Error('管理员用户名不能包含冒号。');
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  return `Basic ${btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''))}`;
}

export class AdminApi {
  constructor(private readonly authorization: string) {}

  private request(path: string, options: RequestInit = {}): Promise<Response> {
    const headers = new Headers(options.headers);
    headers.set('Authorization', this.authorization);
    return fetch(`/api/admin${path}`, { ...options, headers, credentials: 'omit', cache: 'no-store', redirect: 'error' });
  }

  async get<T>(path: string, guard: (value: unknown) => value is T, signal?: AbortSignal): Promise<T> {
    const response = await this.request(path, { signal });
    const body = await readJson(response);
    if (!response.ok) return failed(response, body);
    if (!guard(body)) throw new AdminApiError(502, '管理 API 数据格式无效，请检查前后端版本是否一致。');
    return body;
  }

  async mutate(path: string, body: object, method = 'POST'): Promise<void> {
    const response = await this.request(path, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const result = await readJson(response);
    if (!response.ok) return failed(response, result);
    if (!isMutationResult(result)) throw new AdminApiError(502, '管理 API 未返回有效的保存确认。');
  }

  async exportCsv(query: string): Promise<Blob> {
    const response = await this.request(`/leads/export.csv?${query}`);
    if (!response.ok) return failed(response, await readJson(response));
    if (!response.headers.get('content-type')?.startsWith('text/csv')) {
      throw new AdminApiError(502, '导出响应格式无效，未下载文件。');
    }
    return response.blob();
  }
}

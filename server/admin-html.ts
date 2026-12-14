export function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    };
    return entities[character];
  });
}

export function adminPage(title: string, content: string): string {
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(title)} | CovarAI</title>
    <style>
      *{box-sizing:border-box}body{font:14px system-ui;margin:0;background:#0b1410;color:#e8f4ec}
      main{max-width:1440px;margin:auto;padding:24px}h1{font-size:24px}h2{font-size:18px}
      a{color:#7ee7a1}nav,.filters,.actions{display:flex;flex-wrap:wrap;gap:12px;align-items:end}
      nav{margin-bottom:24px}label{display:flex;flex-direction:column;gap:6px}
      input,select,textarea,button{font:inherit;min-height:44px;padding:10px;border:1px solid #42634e;
        border-radius:6px;background:#12271b;color:#e8f4ec;max-width:100%}
      button{cursor:pointer}textarea{width:100%;min-height:100px}form{margin:16px 0}
      .table-wrap{overflow-x:auto;margin:16px 0}table{border-collapse:collapse;width:100%}
      th,td{text-align:left;padding:10px;border-bottom:1px solid #294235;vertical-align:top}
      th{white-space:nowrap}.table-wrap td{min-width:100px;overflow-wrap:anywhere}
      .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:20px 0}
      .card,article{padding:16px;background:#12271b;border:1px solid #294235;border-radius:8px}
      .card strong{display:block;font-size:24px;margin-top:8px}article{margin:12px 0;overflow-wrap:anywhere}
      .note{white-space:pre-wrap}dl{display:grid;grid-template-columns:minmax(100px,150px) 1fr;gap:12px}
      dd{margin:0;overflow-wrap:anywhere}.muted{color:#b6c9bd}
      @media(max-width:640px){main{padding:16px}input,select,textarea{font-size:16px}.filters label{width:100%}}
    </style></head><body><main>
    <nav aria-label="后台导航"><a href="/admin/leads">线索管理</a><a href="/admin/sales">销售报表</a>
      <a href="/admin/analytics">匿名访问事件</a><a href="/admin/crm">CRM 同步</a>
      <a href="/console/">新版 React 后台</a></nav><h1>${escapeHtml(title)}</h1>${content}
    </main></body></html>`;
}

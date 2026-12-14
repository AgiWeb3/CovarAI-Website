import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { AdminApi, AdminApiError, basicAuthorization } from './api';
import {
  isAdminSession, isLeadList, isLeadDetail, isSalesReport, isAnalyticsReport, isCrmEventList,
  leadStatuses, statusLabels, syncStates, type LeadFilters, type LeadList, type LeadDetail,
  type SalesReport, type AnalyticsReport, type CrmEventList,
} from '../shared/admin-contracts';

type Route = { path: string; search: string };
type Navigate = (path: string) => void;
type Screen = { kind: 'leads'; data: LeadList } | { kind: 'detail'; data: LeadDetail } |
  { kind: 'sales'; data: SalesReport } | { kind: 'analytics'; data: AnalyticsReport } | { kind: 'crm'; data: CrmEventList };
const links = [['/console/leads', '线索管理'], ['/console/sales', '销售报表'], ['/console/analytics', '匿名访问事件'], ['/console/crm', 'CRM 同步']];
const locationRoute = (): Route => ({ path: window.location.pathname.replace(/\/+$/, ''), search: window.location.search });
const errorMessage = (error: unknown) => error instanceof Error ? error.message : '请求未能完成，请检查网络后重试。';
const formatTime = (value: string) => value.replace('T', ' ').replace(/\.\d{3}Z$/, ' UTC');

function Link({ href, navigate, children }: { href: string; navigate: Navigate; children: ReactNode }) {
  return <a href={href} onClick={event => {
    if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault(); navigate(href);
    }
  }}>{children}</a>;
}

export function AdminApp() {
  const [route, setRoute] = useState(locationRoute);
  const [session, setSession] = useState<{ api: AdminApi; username: string; crmEnabled: boolean } | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const update = () => setRoute(locationRoute());
    window.addEventListener('popstate', update);
    return () => window.removeEventListener('popstate', update);
  }, []);
  const navigate: Navigate = path => {
    window.history.pushState(null, '', path);
    setRoute(locationRoute());
  };
  function logout(message = '') {
    document.title = 'CovarAI 客户管理';
    setSession(null); setPassword(''); setError(message);
  }
  async function login(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const api = new AdminApi(basicAuthorization(username, password));
      const info = await api.get('/session', isAdminSession);
      setPassword(''); setSession({ api, ...info });
    } catch (error) { setError(errorMessage(error)); } finally { setBusy(false); }
  }
  if (!session) return <main className="admin-login">
    <section className="admin-panel"><p className="admin-brand">CovarAI / 客户管理</p><h1>管理员登录</h1>
      <p className="admin-muted">使用服务器环境变量配置的管理员账号。登录仅在当前页面有效，刷新后需重新输入。</p>
      <form onSubmit={login}>
        <label>用户名<input autoComplete="username" autoCapitalize="none" required value={username}
          onChange={event => setUsername(event.target.value)} /></label>
        <label>密码<input type="password" autoComplete="current-password" required value={password}
          onChange={event => setPassword(event.target.value)} /></label>
        {error && <p className="admin-error" role="alert">{error}</p>}
        <button disabled={busy} type="submit">{busy ? '正在验证…' : '登录'}</button>
      </form><p><a href="/">返回官网</a> · <a href="/admin/leads">旧版后台</a></p>
    </section>
  </main>;
  return <div className="admin-shell">
    <header className="admin-header"><div><p className="admin-brand">CovarAI / 客户管理</p>
      <p className="admin-muted">{session.username} · CRM {session.crmEnabled ? '已启用' : '未启用'}</p></div>
      <div className="admin-actions"><a href="/">官网</a><a href="/admin/leads">旧版后台</a>
        <button type="button" onClick={() => logout()}>退出登录</button></div></header>
    <nav aria-label="后台导航">{links.map(([path, label]) =>
      <span key={path} className={route.path === path || (path === '/console/leads' && (route.path === '/console' || route.path.startsWith(`${path}/`))) ? 'active' : ''}>
        <Link href={path} navigate={navigate}>{label}</Link></span>)}</nav>
    <Workspace api={session.api} route={route} navigate={navigate} logout={logout} />
  </div>;
}

function FilterForm({ filters, path, navigate }: { filters: LeadFilters; path: string; navigate: Navigate }) {
  return <form className="admin-filters" onSubmit={event => {
    event.preventDefault();
    const query = new URLSearchParams();
    for (const [key, value] of new FormData(event.currentTarget)) if (typeof value === 'string' && value.trim()) query.set(key, value.trim());
    navigate(`${path}?${query}`);
  }}>
    <label>状态<select name="status" defaultValue={filters.status}><option value="">全部状态</option>
      {leadStatuses.map(status => <option key={status} value={status}>{statusLabels[status]}</option>)}</select></label>
    <label>姓名 / 公司 / 邮箱<input name="q" maxLength={120} defaultValue={filters.q} /></label>
    <label>负责人<input name="owner" maxLength={120} defaultValue={filters.owner} /></label>
    <label>UTM 来源<input name="source" maxLength={255} defaultValue={filters.source} /></label>
    <label>创建日期从（UTC）<input type="date" name="from" defaultValue={filters.from} /></label>
    <label>创建日期至（UTC）<input type="date" name="to" defaultValue={filters.to} /></label>
    <label>跟进待办<select name="due" defaultValue={filters.due}><option value="">全部</option>
      <option value="overdue">已逾期</option><option value="today">今天到期</option></select></label>
    <div className="admin-actions"><button type="submit">筛选</button><button type="button" className="secondary"
      onClick={event => { event.currentTarget.form?.reset(); navigate(path); }}>重置</button></div>
  </form>;
}
function Pagination({ data, route, navigate }: { data: { total: number; page: number; lastPage: number; pageSize: number }; route: Route; navigate: Navigate }) {
  function page(value: number) {
    const query = new URLSearchParams(route.search); query.set('page', String(value)); navigate(`${route.path}?${query}`);
  }
  return <div className="admin-pagination"><p>共 {data.total} 条 · 第 {data.page} / {data.lastPage} 页 · 每页 {data.pageSize} 条</p>
    <div className="admin-actions"><button className="secondary" disabled={data.page <= 1} onClick={() => page(data.page - 1)}>上一页</button>
      <button className="secondary" disabled={data.page >= data.lastPage} onClick={() => page(data.page + 1)}>下一页</button></div></div>;
}
function Table({ headings, children }: { headings: string[]; children: ReactNode }) {
  return <div className="admin-table" role="region" aria-label={headings.join(' / ')} tabIndex={0}>
    <table><thead><tr>{headings.map(heading => <th scope="col" key={heading}>{heading}</th>)}</tr></thead><tbody>{children}</tbody></table></div>;
}
function EmptyRow({ columns, children = '暂无符合条件的数据。' }: { columns: number; children?: ReactNode }) {
  return <tr><td colSpan={columns}>{children}</td></tr>;
}

function Workspace({ api, route, navigate, logout }: { api: AdminApi; route: Route; navigate: Navigate; logout: (message?: string) => void }) {
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const [screen, setScreen] = useState<Screen | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [exporting, setExporting] = useState(false);
  const detailId = /^\/console\/leads\/([^/]+)$/.exec(route.path)?.[1];
  const kind = detailId ? 'detail' : route.path === '/console' || route.path === '/console/leads' ? 'leads'
    : route.path === '/console/sales' ? 'sales' : route.path === '/console/analytics' ? 'analytics' : route.path === '/console/crm' ? 'crm' : 'missing';
  const title = kind === 'detail' ? `线索 #${detailId}` : kind === 'missing' ? '后台页面不存在' :
    links.find(([path]) => path === `/console/${kind}`)?.[1] || '线索管理';
  function failed(error: unknown) {
    if (!mounted.current) return;
    if (error instanceof AdminApiError && error.status === 401) { logout('认证失效，请重新登录。'); return; }
    setError(errorMessage(error));
  }
  useEffect(() => {
    document.title = `${title} | CovarAI 客户管理`;
    const controller = new AbortController();
    setLoading(true); setError(''); setScreen(null);
    async function load() {
      const suffix = route.search;
      if (kind === 'leads') return { kind, data: await api.get(`/leads${suffix}`, isLeadList, controller.signal) } as const;
      if (kind === 'detail') return { kind, data: await api.get(`/leads/${encodeURIComponent(detailId || '')}`, isLeadDetail, controller.signal) } as const;
      if (kind === 'sales') return { kind, data: await api.get(`/sales${suffix}`, isSalesReport, controller.signal) } as const;
      if (kind === 'analytics') return { kind, data: await api.get('/analytics', isAnalyticsReport, controller.signal) } as const;
      if (kind === 'crm') return { kind, data: await api.get(`/crm${suffix}`, isCrmEventList, controller.signal) } as const;
      throw new AdminApiError(404, '后台页面不存在，请使用导航返回线索管理。');
    }
    void load().then(data => { if (!controller.signal.aborted) setScreen(data); }).catch(error => {
      if (!controller.signal.aborted) failed(error);
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [api, route.path, route.search, refresh]);
  async function exportCsv(query: string) {
    setExporting(true); setError('');
    try {
      const blob = await api.exportCsv(query);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'covarai-leads.csv';
      document.body.append(anchor); anchor.click(); anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) { failed(error); } finally { setExporting(false); }
  }
  const reload = () => setRefresh(value => value + 1);
  return <main><div className="admin-heading"><h1>{title}</h1><button className="secondary" onClick={reload} disabled={loading}>重新加载</button></div>
    {notice && <p className="admin-success" role="status">{notice}</p>}
    {error && <p className="admin-error" role="alert">{error}</p>}
    {loading && <p role="status">正在加载数据…</p>}
    {!loading && screen?.kind === 'leads' && <>
      <FilterForm key={route.search} filters={screen.data.filters} path="/console/leads" navigate={navigate} />
      <Pagination data={screen.data} route={{ ...route, path: '/console/leads' }} navigate={navigate} />
      <p className="admin-muted">CSV 最多 5000 条，包含客户联系信息，不包含跟进备注。请妥善保管。</p>
      <button onClick={() => void exportCsv(route.search.slice(1))} disabled={exporting}>{exporting ? '正在导出…' : '导出当前筛选 CSV'}</button>
      <div className="admin-desktop-leads"><Table headings={['线索 / 客户', '需求 / 语言', '状态', '负责人', '下次跟进', 'UTM 来源', '创建时间（UTC）']}>
        {screen.data.items.map(lead => <tr key={lead.id}><td><Link href={`/console/leads/${lead.id}`} navigate={navigate}>#{lead.id} {lead.name}</Link>
          <br />{lead.company}<br />{lead.email}</td><td>{lead.request_type}<br />{lead.language}</td><td>{statusLabels[lead.status]}</td>
          <td>{lead.owner || '未分配'}</td><td>{lead.next_follow_up || '未安排'}</td>
          <td>{lead.utm_source || '未标记'}<br />{lead.utm_medium} / {lead.utm_campaign}</td><td>{formatTime(lead.created_at)}</td></tr>)}
        {!screen.data.items.length && <EmptyRow columns={7} />}</Table></div>
      <div className="admin-mobile-leads">{screen.data.items.map(lead => <article className="admin-panel" key={lead.id}>
        <h2><Link href={`/console/leads/${lead.id}`} navigate={navigate}>#{lead.id} {lead.name}</Link></h2>
        <p>{lead.company}<br />{lead.email}</p><dl><dt>状态</dt><dd>{statusLabels[lead.status]}</dd>
          <dt>负责人</dt><dd>{lead.owner || '未分配'}</dd><dt>下次跟进</dt><dd>{lead.next_follow_up || '未安排'}</dd>
          <dt>需求 / 语言</dt><dd>{lead.request_type} / {lead.language}</dd><dt>UTM 来源</dt>
          <dd>{lead.utm_source || '未标记'} / {lead.utm_medium} / {lead.utm_campaign}</dd><dt>创建时间</dt><dd>{formatTime(lead.created_at)}</dd></dl></article>)}
        {!screen.data.items.length && <p>暂无符合条件的线索。</p>}</div>
    </>}
    {!loading && screen?.kind === 'detail' && <Detail key={screen.data.lead.id + ':' + screen.data.lead.revision}
      data={screen.data} api={api} navigate={navigate} saved={() => { setNotice('跟进已保存到数据库。'); reload(); }} failed={failed}
      synced={() => { setNotice('当前版本已加入队列或已有同步记录，请查看状态。'); navigate(`/console/crm?lead=${screen.data.lead.id}`); }} />}
    {!loading && screen?.kind === 'sales' && <>
      <FilterForm key={route.search} filters={screen.data.filters} path="/console/sales" navigate={navigate} />
      <p className="admin-muted">默认最近 30 个 UTC 日历日，按线索创建日期筛选。以下是当前状态，不是历史漏斗、期间收入或全站转化率。
        成交率 = 已成交 ÷（已成交 + 已流失）；旧版“已关闭”不推断为成交。</p>
      <div className="admin-cards">{[
        ['线索总数', screen.data.summary.total], ['已成交', screen.data.summary.won], ['已流失', screen.data.summary.lost],
        ['已关闭（未分类）', screen.data.summary.closed], ['已分类结案成交率', screen.data.winRate === null ? '暂无已分类结果' : `${screen.data.winRate.toFixed(1)}%`],
        ['逾期跟进', screen.data.summary.overdue], ['今天需跟进', screen.data.summary.today],
      ].map(([label, value]) => <article className="admin-panel" key={label}><p>{label}</p><strong>{value}</strong></article>)}</div>
      <div className="admin-actions"><Link href={`/console/leads?${new URLSearchParams(Object.entries(screen.data.filters).filter(([key]) => key !== 'page').map(([key, value]) => [key, String(value)]))}`} navigate={navigate}>查看对应线索</Link>
        <button disabled={exporting} onClick={() => void exportCsv(new URLSearchParams(Object.entries(screen.data.filters).map(([key, value]) => [key, String(value)])).toString())}>{exporting ? '正在导出…' : '导出对应线索 CSV'}</button></div>
      <h2>当前状态分布</h2><Table headings={['状态', '线索数']}>{leadStatuses.map(status =>
        <tr key={status}><td>{statusLabels[status]}</td><td>{screen.data.stages.find(row => row.status === status)?.total ?? 0}</td></tr>)}</Table>
      <h2>UTM 来源获客</h2><Table headings={['来源', '线索数', '成交', '流失']}>
        {screen.data.sources.map(row => <tr key={row.source === null ? 'null' : `source:${row.source}`}><td>{row.source || '未标记 UTM'}</td><td>{row.total}</td><td>{row.won}</td><td>{row.lost}</td></tr>)}
        {!screen.data.sources.length && <EmptyRow columns={4} />}</Table>
      <h2>提交页面</h2><Table headings={['页面', '线索数']}>{screen.data.pages.map(row => <tr key={row.page_path}><td>{row.page_path}</td><td>{row.total}</td></tr>)}
        {!screen.data.pages.length && <EmptyRow columns={2} />}</Table>
    </>}
    {!loading && screen?.kind === 'analytics' && <>
      <p className="admin-muted">最近 {screen.data.periodDays} 天，仅包含同意匿名统计的访问者事件，不代表全站访客数或转化率。</p>
      <Table headings={['事件', '页面', '次数']}>{screen.data.items.map(row => <tr key={row.event_name + ':' + row.page_path}>
        <td>{row.event_name}</td><td>{row.page_path}</td><td>{row.total}</td></tr>)}
        {!screen.data.items.length && <EmptyRow columns={3}>暂无已授权的匿名事件。</EmptyRow>}</Table>
    </>}
    {!loading && screen?.kind === 'crm' && <>
      <p className="admin-muted">{screen.data.enabled ? '同步已启用，接收端与签名密钥仅在服务器配置。' : '同步未启用：不会发送客户数据，也不会为新线索自动创建同步事件。'}
        送达仅表示接收端返回 HTTP 2xx，并不证明第三方 CRM 已完成入库。较早失败版本会阻塞同一线索的后续版本。</p>
      <form key={route.search} className="admin-filters" onSubmit={event => {
        event.preventDefault(); const form = new FormData(event.currentTarget);
        navigate(`/console/crm?${new URLSearchParams({ status: String(form.get('status') || ''), lead: String(form.get('lead') || '') })}`);
      }}><label>同步状态<select name="status" defaultValue={screen.data.filters.status}><option value="">全部</option>
          {Object.entries(syncStates).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
        <label>线索编号<input name="lead" inputMode="numeric" defaultValue={screen.data.filters.lead} /></label>
        <div className="admin-actions"><button type="submit">筛选</button><button type="button" className="secondary"
          onClick={event => { event.currentTarget.form?.reset(); navigate('/console/crm'); }}>重置</button></div></form>
      <Pagination data={screen.data} route={route} navigate={navigate} />
      <Table headings={['事件', '线索 / 版本', '状态 / 最近错误', '尝试次数', '送达 / 下次尝试（UTC）', '操作']}>
        {screen.data.items.map(event => <tr key={event.id}><td>{event.id}<br />{event.event_type}</td>
          <td><Link href={`/console/leads/${event.lead_id}`} navigate={navigate}>#{event.lead_id}</Link> · v{event.revision}</td>
          <td>{syncStates[event.status]}<br />{event.last_error}</td><td>{event.cycle_attempts} / 5（本轮）<br />{event.attempts}（累计）</td>
          <td>{formatTime(event.delivered_at || event.available_at)}</td><td>{event.status === 'failed' ?
            <Retry api={api} id={event.id} enabled={screen.data.enabled} saved={() => { setNotice('已安排重试，请查看最新队列状态。'); reload(); }} failed={failed} /> : '—'}</td></tr>)}
        {!screen.data.items.length && <EmptyRow columns={6}>暂无同步记录。</EmptyRow>}</Table>
    </>}
  </main>;
}

function Detail({ data, api, navigate, saved, synced, failed }: {
  data: LeadDetail; api: AdminApi; navigate: Navigate; saved: () => void; synced: () => void; failed: (error: unknown) => void;
}) {
  const { lead } = data;
  const [busy, setBusy] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = new FormData(event.currentTarget); setBusy(true);
    try {
      await api.mutate(`/leads/${lead.id}`, { status: form.get('status'), owner: form.get('owner'),
        next_follow_up: form.get('next_follow_up'), note: form.get('note'), revision: lead.revision }, 'PUT');
      saved();
    } catch (error) { failed(error); } finally { setBusy(false); }
  }
  async function sync(event: FormEvent) {
    event.preventDefault(); setSyncing(true);
    try { await api.mutate(`/leads/${lead.id}/crm-sync`, { confirm: confirmed }); synced(); }
    catch (error) { failed(error); } finally { setSyncing(false); }
  }
  return <>
    <p><Link href="/console/leads" navigate={navigate}>返回列表</Link></p><section className="admin-panel">
      <h2>{lead.name}</h2><dl><dt>公司</dt><dd>{lead.company}</dd><dt>邮箱</dt><dd>{lead.email}</dd><dt>需求 / 语言</dt><dd>{lead.request_type} / {lead.language}</dd>
        <dt>页面 / 引荐来源</dt><dd>{lead.page_path} / {lead.referrer || '未记录'}</dd><dt>UTM</dt><dd>{lead.utm_source} / {lead.utm_medium} / {lead.utm_campaign}</dd>
        <dt>创建时间</dt><dd>{formatTime(lead.created_at)}</dd><dt>更新时间</dt><dd>{formatTime(lead.updated_at)} · 版本 {lead.revision}</dd></dl></section>
    <h2>更新跟进</h2><p className="admin-muted">记录会追加到历史，不覆盖旧记录。成交、流失或关闭前，请清空下次跟进日期。日期按 UTC 日历判断到期。</p>
    <form onSubmit={save}><fieldset disabled={busy}><div className="admin-filters">
      <label>状态<select name="status" defaultValue={lead.status}>{leadStatuses.map(status => <option key={status} value={status}>{statusLabels[status]}</option>)}</select></label>
      <label>负责人<input name="owner" maxLength={120} defaultValue={lead.owner} /></label>
      <label>下次跟进日期<input type="date" name="next_follow_up" defaultValue={lead.next_follow_up || ''} /></label></div>
      <label>本次跟进记录<textarea name="note" maxLength={2000} /></label>
      <button type="submit">{busy ? '正在保存…' : '保存跟进'}</button></fieldset></form>
    <h2>CRM 同步</h2><p><Link href={`/console/crm?lead=${lead.id}`} navigate={navigate}>查看此线索同步状态</Link></p>
    {data.syncEnabled ? <form onSubmit={sync}><label className="admin-confirm"><input type="checkbox" required checked={confirmed}
      onChange={event => setConfirmed(event.target.checked)} disabled={syncing} />
      <span>确认将此线索的联系方式、需求、来源和状态发送给已配置的 CRM 接收端（不包含跟进备注和负责人）。</span></label>
      <button disabled={!confirmed || syncing} type="submit">{syncing ? '正在提交…' : '同步当前版本'}</button></form>
      : <p className="admin-muted">同步未启用，未向外部 CRM 发送此线索。</p>}
    <h2>跟进历史（最新 100 条）</h2>
    {data.activities.map((activity, index) => <article className="admin-panel" key={activity.created_at + ':' + index}>
      <p>{formatTime(activity.created_at)} · {activity.actor}</p><p>{statusLabels[activity.previous_status]} → {statusLabels[activity.status]} ·
        负责人：{activity.owner || '未分配'} · 下次跟进：{activity.next_follow_up || '未安排'}</p>
      <p className="admin-note">{activity.note || '未填写备注'}</p></article>)}
    {!data.activities.length && <p>暂无跟进记录。旧版状态没有历史快照，不补造历史。</p>}
  </>;
}
function Retry({ api, id, enabled, saved, failed }: { api: AdminApi; id: string; enabled: boolean; saved: () => void; failed: (error: unknown) => void }) {
  const [busy, setBusy] = useState(false);
  return <button disabled={!enabled || busy} onClick={async () => {
    setBusy(true);
    try { await api.mutate(`/crm/${id}/retry`, {}); saved(); } catch (error) { failed(error); } finally { setBusy(false); }
  }}>{busy ? '正在提交…' : '重试此事件'}</button>;
}

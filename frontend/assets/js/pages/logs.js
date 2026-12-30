import { api } from '../api.js';
import { store } from '../store.js';
import {
  esc, statusBadge, emptyState, loadingState, toast, showError, icon,
  formatDate, formatRelative, formatNumber, paginationHtml, bindPagination, debounce,
} from '../ui.js';

const TABS = [
  { key: 'activity', label: 'Activity Logs', icon: 'bi-clock-history' },
  { key: 'tools', label: 'Tool Executions', icon: 'bi-terminal' },
  { key: 'notifications', label: 'Notifications', icon: 'bi-bell' },
  { key: 'health', label: 'Service Health', icon: 'bi-heart-pulse' },
];

const state = {
  tab: 'activity',
  activity: { search: '', page: 1, meta: {} },
  tools: { search: '', status: '', page: 1, meta: {} },
  notifications: { page: 1, meta: {} },
};
let unsub = null;

export async function renderLogs(mount, params = {}) {
  unsub?.();
  if (TABS.some((t) => t.key === params?.tab)) state.tab = params.tab;
  mount.innerHTML = `<div class="page-container">
    <div class="d-flex align-items-center justify-content-between mb-3">
      <div><h4 class="fw-bold mb-0">Execution Logs &amp; Health</h4>
        <div class="text-muted small">Audit trail of CEO actions, agent tool runs, notifications and service status</div></div>
      <button class="btn btn-sm btn-outline-primary" id="logs-refresh">${icon('arrow-repeat')} Refresh</button>
    </div>
    <ul class="nav nav-tabs mb-3" id="logs-tabs">
      ${TABS.map((t) => `<li class="nav-item"><button class="nav-link ${state.tab === t.key ? 'active' : ''}" data-tab="${t.key}">
        <i class="bi ${t.icon} me-1"></i>${t.label}</button></li>`).join('')}
    </ul>
    <div id="logs-panel">${loadingState('Loading…')}</div>
  </div>`;

  mount.querySelector('#logs-refresh').addEventListener('click', () => loadTab(true));
  mount.querySelector('#logs-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tab]');
    if (!btn) return;
    state.tab = btn.dataset.tab;
    mount.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('active', b === btn));
    loadTab();
  });
  mount.querySelector('#logs-panel').addEventListener('click', handlePanelClick);
  mount.querySelector('#logs-panel').addEventListener('input', debounce(handlePanelInput, 280));
  mount.querySelector('#logs-panel').addEventListener('change', handlePanelInput);

  unsub = store.on('realtime:event', (e) => {
    if (['approval.required', 'agent.task_completed', 'agent.task_failed', '_poll:dashboard'].includes(e.detail.name)) {
      if (state.tab === 'notifications') loadNotifications();
    }
  });
  await loadTab();
  return { cleanup: () => { unsub?.(); unsub = null; } };
}

async function loadTab(notify = false) {
  if (state.tab === 'activity') await loadActivity();
  else if (state.tab === 'tools') await loadTools();
  else if (state.tab === 'notifications') await loadNotifications();
  else await loadHealth();
  if (notify) toast('Logs refreshed', 'success');
}

function handlePanelInput(e) {
  const search = e.target.closest('[data-search]');
  if (search) {
    state[search.dataset.search].search = search.value;
    state[search.dataset.search].page = 1;
    if (search.dataset.search === 'activity') loadActivity();
    if (search.dataset.search === 'tools') loadTools();
    return;
  }
  if (e.target.matches('[data-tool-status]')) {
    state.tools.status = e.target.value;
    state.tools.page = 1;
    loadTools();
  }
}

async function handlePanelClick(e) {
  const pageBtn = e.target.closest('[data-page]');
  if (pageBtn) {
    const p = Number(pageBtn.dataset.page);
    if (p <= 0) return;
    if (state.tab === 'activity') { state.activity.page = p; loadActivity(); }
    else if (state.tab === 'tools') { state.tools.page = p; loadTools(); }
    else if (state.tab === 'notifications') { state.notifications.page = p; loadNotifications(); }
    return;
  }
  const readBtn = e.target.closest('[data-read-id]');
  if (readBtn) {
    const btn = readBtn;
    try { await api.post(`/notifications/${btn.dataset.readId}/read`, {}); await loadNotifications(); await refreshNotificationBadge(); }
    catch (err) { showError(err, 'Mark notification read'); }
    return;
  }
  if (e.target.closest('#notif-read-all')) {
    try { await api.post('/notifications/read-all', {}); toast('All notifications marked read', 'success'); await loadNotifications(); await refreshNotificationBadge(); }
    catch (err) { showError(err, 'Mark all read'); }
    return;
  }
  if (e.target.closest('#health-refresh')) {
    const btn = e.target.closest('#health-refresh');
    btn.disabled = true;
    try { await loadHealth(); toast('Service health checked', 'success'); }
    catch (err) { showError(err, 'Health check'); }
    finally { btn.disabled = false; }
  }
}

async function loadActivity() {
  const box = document.querySelector('#logs-panel');
  if (!box) return;
  box.innerHTML = loadingState('Loading activity logs…');
  const s = state.activity;
  try {
    const res = await api.list('/activity-logs', { page: s.page, search: s.search || undefined });
    s.meta = res.pagination;
    const rows = res.items;
    box.innerHTML = `<div class="card border-0 shadow-sm"><div class="card-body p-3">
      <div class="d-flex justify-content-between align-items-center gap-2 mb-3">
        <div class="input-group input-group-sm" style="max-width:320px"><span class="input-group-text">${icon('search')}</span>
          <input class="form-control" data-search="activity" placeholder="Filter logs…" value="${esc(s.search)}"></div>
        <span class="small text-muted">${formatNumber(s.meta.total)} records</span>
      </div>
      ${rows.length ? `<div class="table-responsive"><table class="table table-hover align-middle small mb-0">
        <thead class="table-light"><tr><th>When</th><th>Actor</th><th>Action</th><th>Subject</th><th>Details</th><th>Status</th></tr></thead>
        <tbody>${rows.map((r) => `<tr>
          <td class="text-nowrap" title="${esc(formatDate(r.created_at))}">${formatRelative(r.created_at)}</td>
          <td>${esc(r.user?.name || r.actor?.name || r.user_name || r.actor || 'System')}</td>
          <td><span class="badge bg-light text-dark border font-monospace">${esc(r.action || r.event || '—')}</span></td>
          <td>${esc(r.subject_type || r.entity_type || '')} ${r.subject_id || r.entity_id ? `#${esc(r.subject_id || r.entity_id)}` : ''}</td>
          <td class="text-muted" style="max-width:340px">${esc(typeof r.details === 'object' ? JSON.stringify(r.details) : (r.details || r.description || r.message || '—'))}</td>
          <td>${r.status ? statusBadge(r.status) : '—'}</td></tr>`).join('')}</tbody></table></div>`
        : emptyState('No activity logs', 'Actions taken in the office appear here.', 'bi-clock-history')}
      ${paginationHtml(s.meta)}
    </div></div>`;
    bindPagination(box, (p) => { s.page = p; loadActivity(); });
  } catch (err) { box.innerHTML = `<div class="alert alert-danger">${esc(err.message)}</div>`; showError(err, 'Activity logs'); }
}

async function loadTools() {
  const box = document.querySelector('#logs-panel');
  if (!box) return;
  box.innerHTML = loadingState('Loading tool executions…');
  const s = state.tools;
  try {
    const res = await api.list('/tool-executions', { page: s.page, search: s.search || undefined, status: s.status || undefined });
    s.meta = res.pagination;
    const rows = res.items;
    box.innerHTML = `<div class="card border-0 shadow-sm"><div class="card-body p-3">
      <div class="d-flex flex-wrap gap-2 align-items-center mb-3">
        <div class="input-group input-group-sm" style="max-width:280px"><span class="input-group-text">${icon('search')}</span>
          <input class="form-control" data-search="tools" placeholder="Filter tool/agent…" value="${esc(s.search)}"></div>
        <select class="form-select form-select-sm" data-tool-status style="max-width:170px">
          <option value="">All statuses</option>
          ${['SUCCESS', 'FAILED', 'RUNNING', 'TIMEOUT', 'DENIED', 'PENDING'].map((v) =>
            `<option value="${v}" ${s.status === v ? 'selected' : ''}>${v}</option>`).join('')}
        </select>
        <span class="small text-muted ms-auto">${formatNumber(s.meta.total)} executions</span>
      </div>
      ${rows.length ? `<div class="table-responsive"><table class="table table-hover align-middle small mb-0">
        <thead class="table-light"><tr><th>When</th><th>Tool</th><th>Agent</th><th>Status</th><th class="text-end">Duration</th><th>Arguments (redacted)</th><th>Result / Error</th></tr></thead>
        <tbody>${rows.map((r) => `<tr>
          <td class="text-nowrap" title="${esc(formatDate(r.created_at || r.started_at))}">${formatRelative(r.created_at || r.started_at)}</td>
          <td class="font-monospace fw-semibold">${esc(r.tool_name || r.tool || '—')}</td>
          <td>${esc(r.agent?.name || r.employee?.name || (r.agent_id ? `Employee #${r.agent_id}` : '—'))}</td>
          <td>${statusBadge(r.status || 'SUCCESS')}</td>
          <td class="text-end">${r.duration_ms != null ? `${formatNumber(Number(r.duration_ms).toFixed(0))} ms` : '—'}</td>
          <td style="max-width:260px"><pre class="aio-json-pre mb-0">${esc(typeof r.arguments === 'object' ? JSON.stringify(r.arguments, null, 2) : (r.arguments || r.input || '—'))}</pre></td>
          <td style="max-width:260px"><pre class="aio-json-pre mb-0">${esc(typeof r.result === 'object' ? JSON.stringify(r.result) : (r.result || r.error || r.output || '—'))}</pre></td></tr>`).join('')}</tbody></table></div>`
        : emptyState('No tool executions yet', 'Agent tool activity is audited here.', 'bi-terminal')}
      ${paginationHtml(s.meta)}
    </div></div>`;
    bindPagination(box, (p) => { s.page = p; loadTools(); });
  } catch (err) { box.innerHTML = `<div class="alert alert-danger">${esc(err.message)}</div>`; showError(err, 'Tool executions'); }
}

async function loadNotifications() {
  const box = document.querySelector('#logs-panel');
  if (!box) return;
  try {
    const res = await api.list('/notifications', { page: state.notifications.page });
    state.notifications.meta = res.pagination;
    const rows = res.items;
    box.innerHTML = `<div class="card border-0 shadow-sm"><div class="card-body p-3">
      <div class="d-flex align-items-center justify-content-between mb-3">
        <span class="small text-muted">${formatNumber(res.pagination.total)} notifications</span>
        <button class="btn btn-sm btn-outline-primary" id="notif-read-all">${icon('check2-all')} Mark all read</button>
      </div>
      ${rows.length ? `<div class="list-group list-group-flush">${rows.map((n) => `<div class="list-group-item d-flex align-items-start gap-3 ${n.is_read ? '' : 'aio-unread'}">
        <span class="aio-notif-icon ${n.is_read ? 'bg-light text-muted' : 'bg-primary-subtle text-primary'}"><i class="bi ${notificationIcon(n.type)}"></i></span>
        <div class="flex-grow-1 min-w-0"><div class="fw-semibold small">${esc(n.title || n.type || 'Notification')}</div>
          <div class="small text-muted">${esc(n.message || n.body || '')}</div>
          <div class="small text-muted mt-1">${formatRelative(n.created_at)}</div></div>
        ${n.is_read ? '<span class="badge bg-light text-muted">Read</span>'
          : `<button class="btn btn-sm btn-outline-secondary" data-read-id="${esc(n.id)}">Mark read</button>`}
      </div>`).join('')}</div>` : emptyState('No notifications', 'You are all caught up.', 'bi-bell-slash')}
      ${paginationHtml(state.notifications.meta)}
    </div></div>`;
    bindPagination(box, (p) => { state.notifications.page = p; loadNotifications(); });
    await refreshNotificationBadge();
  } catch (err) { box.innerHTML = `<div class="alert alert-danger">${esc(err.message)}</div>`; showError(err, 'Notifications'); }
}

export function notificationIcon(type) {
  const t = String(type || '').toLowerCase();
  if (t.includes('approval')) return 'bi-patch-check';
  if (t.includes('error') || t.includes('fail')) return 'bi-exclamation-triangle';
  if (t.includes('meeting')) return 'bi-camera-video';
  if (t.includes('message')) return 'bi-chat-dots';
  if (t.includes('task') || t.includes('complete')) return 'bi-check2-circle';
  return 'bi-bell';
}

export async function refreshNotificationBadge() {
  try {
    const res = await api.list('/notifications');
    const unread = res.items.filter((n) => !n.is_read).length;
    store.set('unreadNotifications', unread);
    store.set('notifications', res.items);
    return res.items;
  } catch { return []; }
}

async function loadHealth() {
  const box = document.querySelector('#logs-panel');
  if (!box) return;
  box.innerHTML = loadingState('Checking services…');
  try {
    const res = await api.get('/health/services');
    const services = normalizeServices(res);
    box.innerHTML = `<div class="card border-0 shadow-sm"><div class="card-header bg-white border-0 fw-semibold pt-3 d-flex justify-content-between align-items-center">
      <span>Service Health</span><button class="btn btn-sm btn-outline-primary" id="health-refresh">${icon('arrow-repeat')} Re-check</button></div>
      <div class="card-body"><div class="row g-3">
        ${services.map((s) => {
          const ok = s.ok;
          return `<div class="col-md-6 col-lg-4"><div class="border rounded p-3 h-100 d-flex align-items-start gap-3">
            <span class="aio-health-icon ${ok ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}"><i class="bi ${ok ? 'bi-check-circle' : 'bi-x-circle'}"></i></span>
            <div class="min-w-0 flex-grow-1"><div class="fw-semibold">${esc(s.label)}</div>
              <div class="small text-muted">${esc(s.statusText || (ok ? 'Healthy' : 'Unavailable'))}</div>
              ${s.latency != null ? `<div class="small text-muted mt-1">${formatNumber(s.latency)} ms</div>` : ''}
            </div>${statusBadge(ok ? 'AVAILABLE' : 'OFFLINE')}</div></div>`;
        }).join('')}
      </div>
      <div class="small text-muted mt-3">Checks database, Redis, Reverb WebSocket TCP, Python engine health and Ollama model server.</div>
    </div></div>`;
  } catch (err) { box.innerHTML = `<div class="alert alert-danger">${esc(err.message)}</div>`; showError(err, 'Service health'); }
}

function normalizeServices(res) {
  const source = Array.isArray(res) ? res : (res?.services || res?.checks || res || {});
  const entries = Array.isArray(source)
    ? source.map((s, i) => [s.name || s.service || s.label || `Service ${i + 1}`, s])
    : Object.entries(source);
  return entries.map(([key, v]) => {
    const value = v && typeof v === 'object' ? v : { status: v };
    const ok = value.ok === true || value.healthy === true || ['ok', 'healthy', 'up', 'available', 'true', true].includes(String(value.status || '').toLowerCase());
    const statusText = value.message || value.error || value.status || (ok ? 'OK' : 'Down');
    return {
      label: value.name || value.label || key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      ok,
      statusText: String(statusText),
      latency: value.latency_ms ?? value.latency ?? value.response_ms ?? null,
    };
  });
}

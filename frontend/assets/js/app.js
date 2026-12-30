import { api, getToken, getStoredUser, clearSession, setUnauthorizedHandler } from './api.js';
import { store } from './store.js';
import { esc, toast, showError, icon, avatarBubble, formatRelative, titleCase, modal } from './ui.js';
import { NAV_ITEMS, startRouter, navigate } from './router.js';
import { renderLogin, logout } from './auth.js';
import { connectRealtime, disconnectRealtime, setRefreshCallbacks, emitEvent } from './realtime.js';

import { renderDashboard, cleanupDashboard } from './pages/dashboard.js';
import { renderOffice, cleanupOffice, syncPositions } from './pages/office.js';
import { renderEmployees, load as loadEmployees, openEmployeeDetail } from './pages/employees.js';
import { renderProjects, load as loadProjects } from './pages/projects.js';
import { renderProjectDetail, cleanupProjectDetail } from './pages/projectDetail.js';
import { renderTasks, load as loadTasks } from './pages/tasks.js';
import { renderApprovals, load as loadApprovals } from './pages/approvals.js';
import { renderCommunication, refreshAll as refreshCommunication, cleanupCommunication } from './pages/communication.js';
import { renderMeetings, load as loadMeetings, cleanupMeetings } from './pages/meetings.js';
import { renderProviders, load as loadProviders } from './pages/providers.js';
import { renderAnalytics, load as loadAnalytics } from './pages/analytics.js';
import { renderLogs, refreshNotificationBadge, notificationIcon } from './pages/logs.js';
import { renderSettings } from './pages/settings.js';

const PAGES = {
  dashboard: { render: renderDashboard, cleanup: cleanupDashboard },
  office: { render: renderOffice, cleanup: cleanupOffice },
  employees: { render: renderEmployees },
  projects: { render: renderProjects },
  projectDetail: { render: renderProjectDetail, cleanup: cleanupProjectDetail },
  tasks: { render: renderTasks },
  approvals: { render: renderApprovals },
  communication: { render: renderCommunication, cleanup: cleanupCommunication },
  meetings: { render: renderMeetings, cleanup: cleanupMeetings },
  providers: { render: renderProviders },
  analytics: { render: renderAnalytics },
  logs: { render: renderLogs },
  settings: { render: renderSettings },
};

const REFRESHERS = {
  employees: loadEmployees,
  projects: loadProjects,
  tasks: loadTasks,
  approvals: loadApprovals,
  communication: refreshCommunication,
  meetings: loadMeetings,
  providers: loadProviders,
  analytics: loadAnalytics,
  office: syncPositions,
};

let cleanups = [];
let routeToken = 0;
let drawerOpen = false;
let drawerItems = [];

function runCleanups() {
  cleanups.forEach((fn) => { try { fn?.(); } catch (e) { console.warn('cleanup', e); } });
  cleanups = [];
}

function showLogin() {
  disconnectRealtime();
  runCleanups();
  const app = document.getElementById('app');
  renderLogin(app, () => enterApp());
}

async function enterApp() {
  disconnectRealtime();
  renderShell();
  setRefreshCallbacks([loadGlobalState, refreshActivePage]);
  store.on('change:wsStatus', updateWsIndicator);
  connectRealtime();
  startRouter(dispatch);
  loadGlobalState();
}

function renderShell() {
  const app = document.getElementById('app');
  const user = store.get('user') || {};
  app.innerHTML = `
    <div class="aio-shell">
      <div class="aio-backdrop d-lg-none" id="aio-backdrop"></div>
      <aside class="aio-sidebar" id="aio-sidebar">
        <div class="aio-brand d-flex align-items-center gap-2 px-3 py-3">
          <img src="/assets/office/images/logo.svg" alt="Logo" width="32" height="32">
          <div class="min-w-0"><div class="fw-bold text-white small">AI Virtual Office</div>
            <div class="text-white-50" style="font-size:10px">Executive Command Center</div></div>
          <button class="btn btn-sm btn-link text-white ms-auto d-lg-none" id="sidebar-close" aria-label="Close menu">${icon('x-lg')}</button>
        </div>
        <nav class="aio-nav flex-grow-1 px-2 py-2" id="aio-nav">
          ${NAV_ITEMS.map((item) => `<a href="#${item.href}" class="aio-nav-link d-flex align-items-center gap-2 px-3 py-2 rounded text-decoration-none" data-nav="${item.name}">
            <i class="bi ${item.icon}"></i><span class="flex-grow-1">${esc(item.title)}</span>
            ${item.name === 'approvals' ? '<span class="badge rounded-pill text-bg-warning d-none" id="nav-badge-approvals">0</span>' : ''}
            ${item.name === 'communication' ? '<span class="badge rounded-pill text-bg-danger d-none" id="nav-badge-messages">0</span>' : ''}
          </a>`).join('')}
        </nav>
        <div class="aio-sidebar-footer p-3 border-top border-secondary border-opacity-25">
          <a href="#/settings" class="d-flex align-items-center gap-2 text-decoration-none mb-3" id="sidebar-profile">
            ${avatarBubble(user.name || user.email || 'CEO', '#6366f1', 36)}
            <div class="min-w-0 text-white"><div class="small fw-semibold text-truncate">${esc(user.name || user.email || 'Administrator')}</div>
              <div class="aio-role-badge">${esc(titleCase(user.role || 'CEO'))}</div></div>
          </a>
          <button class="btn btn-sm btn-outline-light w-100" id="sidebar-logout">${icon('box-arrow-right')} Sign out</button>
        </div>
      </aside>

      <div class="aio-content d-flex flex-column min-vh-100">
        <header class="aio-topbar bg-white border-bottom px-3 py-2 d-flex align-items-center gap-3 sticky-top">
          <button class="btn btn-sm btn-outline-secondary d-lg-none" id="sidebar-toggle" aria-label="Toggle menu">${icon('list')}</button>
          <div class="min-w-0 me-auto"><div class="fw-bold mb-0 text-truncate" id="topbar-title">Dashboard</div>
            <div class="text-muted small d-none d-sm-block" id="topbar-subtitle">AI Virtual Office</div></div>
          <button class="btn btn-sm btn-light border d-none d-sm-inline-flex align-items-center gap-2 text-muted" id="cmd-palette-trigger" title="Quick Search (Ctrl+K)">
            ${icon('search')} <span class="small">Quick jump…</span> <kbd class="bg-white text-muted border px-1 rounded" style="font-size:10px">Ctrl+K</kbd>
          </button>
          <span class="aio-ws-pill" id="ws-indicator" title="Realtime connection"><span class="aio-ws-dot"></span><span class="aio-ws-label">Connecting…</span></span>
          <button class="btn btn-sm btn-light position-relative" id="notif-toggle" title="Notifications" aria-label="Notifications">
            <i class="bi bi-bell"></i><span class="position-absolute top-0 start-100 translate-middle badge rounded-pill text-bg-danger d-none" id="notif-badge">0</span>
          </button>
          <div class="d-none d-md-flex align-items-center gap-2 ms-1">${avatarBubble(user.name || user.email || 'CEO', '#6366f1', 30)}
            <span class="small fw-semibold">${esc(user.name || user.email || 'CEO')}</span>
            <span class="badge bg-primary-subtle text-primary">${esc(titleCase(user.role || 'CEO'))}</span></div>
          <button class="btn btn-sm btn-outline-secondary ms-1" id="topbar-logout" title="Sign out">${icon('box-arrow-right')}<span class="d-none d-xl-inline ms-1">Sign out</span></button>
        </header>
        <main id="page-root" class="flex-grow-1"></main>
      </div>

      <div class="aio-drawer-backdrop" id="drawer-backdrop"></div>
      <aside class="aio-notif-drawer bg-white shadow" id="aio-notif-drawer" aria-label="Notifications">
        <div class="d-flex align-items-center justify-content-between px-3 py-3 border-bottom">
          <h6 class="mb-0 fw-bold">${icon('bell', 'me-1')}Notifications</h6>
          <div class="d-flex gap-2"><button class="btn btn-sm btn-link" id="drawer-read-all">Mark all read</button>
            <button class="btn btn-sm btn-link text-dark" id="drawer-close" aria-label="Close">${icon('x-lg')}</button></div>
        </div>
        <div id="drawer-list" class="p-2 flex-grow-1 overflow-auto"></div>
        <div class="p-2 border-top text-center"><a href="#/logs?tab=notifications" class="small text-decoration-none" id="drawer-all-link">View all logs &amp; notifications</a></div>
      </aside>
    </div>`;

  const toggleSidebar = (open) => {
    app.querySelector('#aio-sidebar').classList.toggle('show', open);
    app.querySelector('#aio-backdrop').classList.toggle('show', open);
  };
  app.querySelector('#sidebar-toggle').addEventListener('click', () => toggleSidebar(true));
  app.querySelector('#sidebar-close').addEventListener('click', () => toggleSidebar(false));
  app.querySelector('#aio-backdrop').addEventListener('click', () => toggleSidebar(false));
  app.querySelector('#sidebar-profile').addEventListener('click', () => toggleSidebar(false));
  app.querySelector('#aio-nav').addEventListener('click', (e) => {
    if (e.target.closest('[data-nav]')) toggleSidebar(false);
  });

  const doLogout = async (btn) => {
    btn.disabled = true;
    await logout();
    showLogin();
  };
  app.querySelector('#sidebar-logout').addEventListener('click', (e) => doLogout(e.currentTarget));
  app.querySelector('#topbar-logout').addEventListener('click', (e) => doLogout(e.currentTarget));
  app.querySelector('#cmd-palette-trigger')?.addEventListener('click', openCommandPalette);

  app.querySelector('#notif-toggle').addEventListener('click', () => setDrawerOpen(!drawerOpen));
  app.querySelector('#drawer-close').addEventListener('click', () => setDrawerOpen(false));
  app.querySelector('#drawer-backdrop').addEventListener('click', () => setDrawerOpen(false));
  app.querySelector('#drawer-all-link').addEventListener('click', () => setDrawerOpen(false));
  app.querySelector('#drawer-read-all').addEventListener('click', async () => {
    try { await api.post('/notifications/read-all', {}); toast('All notifications marked read', 'success'); await loadNotifications(); }
    catch (err) { showError(err, 'Mark all read'); }
  });
  app.querySelector('#drawer-list').addEventListener('click', async (e) => {
    const mark = e.target.closest('[data-notif-read]');
    if (mark) {
      try { await api.post(`/notifications/${mark.dataset.notifRead}/read`, {}); await loadNotifications(); }
      catch (err) { showError(err, 'Mark read'); }
      return;
    }
    const item = e.target.closest('[data-notif-route]');
    if (item) { setDrawerOpen(false); navigate(item.dataset.notifRoute); }
  });

  updateWsIndicator();
}

function setDrawerOpen(open) {
  drawerOpen = open;
  document.getElementById('aio-notif-drawer')?.classList.toggle('show', open);
  document.getElementById('drawer-backdrop')?.classList.toggle('show', open);
  if (open) loadNotifications();
}

function updateWsIndicator() {
  const pill = document.getElementById('ws-indicator');
  if (!pill) return;
  const status = store.get('wsStatus') || 'offline';
  pill.className = `aio-ws-pill aio-ws-${status}`;
  pill.querySelector('.aio-ws-label').textContent = status === 'online' ? 'Live' : status === 'connecting' ? 'Connecting…' : 'Offline · polling';
  pill.title = status === 'online' ? 'Realtime WebSocket connected'
    : status === 'connecting' ? 'Connecting to Reverb…' : 'WebSocket unavailable — safety polling active';
}

function notificationRoute(n) {
  const t = String(n.type || '').toLowerCase();
  if (t.includes('approval')) return '/approvals';
  if (t.includes('meeting')) return '/meetings';
  if (t.includes('message')) return '/communication';
  if (t.includes('task')) return '/tasks';
  if (t.includes('employee') || t.includes('agent')) return '/employees';
  return '/logs?tab=notifications';
}

async function loadNotifications() {
  try {
    drawerItems = await refreshNotificationBadge();
    renderDrawer();
  } catch { /* handled by badge */ }
}

function renderDrawer() {
  const list = document.getElementById('drawer-list');
  if (!list) return;
  list.innerHTML = drawerItems.length ? drawerItems.map((n) => `
    <div class="aio-notif-row p-2 rounded mb-1 ${n.is_read ? '' : 'aio-unread'}">
      <div class="d-flex align-items-start gap-2">
        <span class="aio-notif-icon ${n.is_read ? 'bg-light text-muted' : 'bg-primary-subtle text-primary'}"><i class="bi ${notificationIcon(n.type)}"></i></span>
        <div class="flex-grow-1 min-w-0" role="button" data-notif-route="${esc(notificationRoute(n))}">
          <div class="small fw-semibold">${esc(n.title || n.type || 'Notification')}</div>
          <div class="small text-muted">${esc(n.message || n.body || '')}</div>
          <div class="small text-muted">${formatRelative(n.created_at)}</div>
        </div>
        ${n.is_read ? '' : `<button class="btn btn-sm btn-link p-0" data-notif-read="${esc(n.id)}" title="Mark read">${icon('check2')}</button>`}
      </div>
    </div>`).join('')
    : '<div class="text-center text-muted small py-5"><i class="bi bi-bell-slash d-block fs-3 mb-2"></i>No notifications</div>';
}

async function loadGlobalState() {
  const [dash, conv, appr, notif] = await Promise.allSettled([
    api.get('/dashboard'),
    api.list('/conversations'),
    api.list('/approvals', { status: 'PENDING' }),
    api.list('/notifications'),
  ]);
  const metrics = dash.status === 'fulfilled' ? (dash.value?.metrics || {}) : {};
  const approvalsPending = appr.status === 'fulfilled' ? appr.value.items.length : (Number(metrics.pending_approvals) || 0);
  const notes = notif.status === 'fulfilled' ? notif.value.items : [];
  const unreadNotes = notes.filter((n) => !n.is_read).length;
  const unreadMsgs = conv.status === 'fulfilled'
    ? conv.value.items.reduce((s, c) => s + (Number(c.unread_count) || 0), 0)
    : 0;
  store.patch({
    pendingApprovals: approvalsPending,
    unreadNotifications: unreadNotes,
    notifications: notes,
    unreadMessages: unreadMsgs,
    activeMeeting: dash.status === 'fulfilled' ? (dash.value?.active_meeting || null) : store.get('activeMeeting'),
  });
  if (drawerOpen) { drawerItems = notes; renderDrawer(); }
  updateBadges();
}

function updateBadges() {
  const setBadge = (id, value) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = String(value);
    el.classList.toggle('d-none', !value);
  };
  setBadge('nav-badge-approvals', store.get('pendingApprovals'));
  setBadge('nav-badge-messages', store.get('unreadMessages'));
  setBadge('notif-badge', store.get('unreadNotifications'));
}

async function refreshActivePage() {
  const name = store.get('route')?.name;
  const fn = REFRESHERS[name];
  if (!fn) return;
  try { await fn(); } catch (e) { console.warn('page refresh', e); }
}

async function dispatch(route) {
  const token = ++routeToken;
  runCleanups();
  document.getElementById('topbar-title').textContent = route.title;
  document.querySelectorAll('#aio-nav [data-nav]').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === route.name);
  });
  const root = document.getElementById('page-root');
  window.scrollTo({ top: 0, behavior: 'instant' });
  const entry = PAGES[route.name] || PAGES.dashboard;
  try {
    const result = await entry.render(root, route.params);
    if (token !== routeToken) { try { result?.cleanup?.(); entry.cleanup?.(); } catch { /* ignore */ } return; }
    cleanups = [() => entry.cleanup?.(), () => result?.cleanup?.()];
  } catch (err) {
    if (token !== routeToken) return;
    console.error('Page render failed', err);
    root.innerHTML = `<div class="page-container"><div class="alert alert-danger d-flex align-items-center justify-content-between">
      <div><i class="bi bi-exclamation-triangle me-2"></i>${esc(err.message || 'Failed to load page')}</div>
      <button class="btn btn-sm btn-outline-danger" id="page-retry">Retry</button></div></div>`;
    root.querySelector('#page-retry')?.addEventListener('click', () => dispatch(route));
    showError(err, route.title);
  }
}

function wireGlobalEvents() {
  store.on('realtime:event', (e) => {
    const name = e.detail?.name;
    if (['approval.required', 'agent.message_received', 'agent.task_completed', 'agent.task_failed', '_poll:dashboard', 'meeting.started', 'meeting.ended'].includes(name)) {
      loadGlobalState();
    }
  });

  window.addEventListener('aio:open-chat', (e) => {
    const id = e.detail?.agentId;
    if (id) navigate(`/communication?agentId=${encodeURIComponent(id)}`);
  });
  window.addEventListener('aio:open-employee', (e) => {
    const id = e.detail?.id;
    if (id) openEmployeeDetail(id);
  });
  window.addEventListener('aio:refresh-notifications', () => {
    loadGlobalState();
    if (drawerOpen) loadNotifications();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && getToken()) loadGlobalState();
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && getToken()) {
      e.preventDefault();
      openCommandPalette();
    }
  });
}

async function openCommandPalette() {
  if (document.getElementById('cmd-palette-input')) {
    document.getElementById('cmd-palette-input').focus();
    return;
  }
  const [empRes, projRes, taskRes] = await Promise.all([
    store.get('employees')?.length ? Promise.resolve({ items: store.get('employees') }) : api.list('/employees').catch(() => ({ items: [] })),
    store.get('projects')?.length ? Promise.resolve({ items: store.get('projects') }) : api.list('/projects').catch(() => ({ items: [] })),
    api.list('/tasks').catch(() => ({ items: [] })),
  ]);
  const entries = [
    ...NAV_ITEMS.map((n) => ({ kind: 'Page', label: n.title, sub: `#${n.href}`, icon: `bi ${n.icon}`, run: () => navigate(n.href) })),
    ...(projRes.items || []).map((p) => ({ kind: 'Project', label: p.name, sub: `${p.project_code || ''} · ${p.status}`, icon: 'bi bi-folder2-open', run: () => navigate(`/projects/${p.id}`) })),
    ...(taskRes.items || []).slice(0, 60).map((t) => ({ kind: 'Task', label: `#${t.id} ${t.title}`, sub: t.status, icon: 'bi bi-list-check', run: () => navigate(`/tasks?focus=${t.id}`) })),
    ...(empRes.items || []).map((e) => ({ kind: 'Employee', label: e.name, sub: `${e.designation || ''} · ${e.status}`, icon: 'bi bi-person', run: () => openEmployeeDetail(e.id) })),
  ];

  modal({
    title: 'Quick Jump (Ctrl+K)',
    size: 'md',
    backdrop: true,
    centered: false,
    body: `<input id="cmd-palette-input" class="form-control mb-2" placeholder="Type a page, project, task, or employee name…">
      <div id="cmd-palette-results" class="list-group list-group-flush" style="max-height:360px;overflow:auto"></div>`,
    onMount(el, { close }) {
      const input = el.querySelector('#cmd-palette-input');
      const box = el.querySelector('#cmd-palette-results');
      let current = [];
      const render = (q = '') => {
        const s = q.trim().toLowerCase();
        current = (s ? entries.filter((x) => `${x.kind} ${x.label} ${x.sub}`.toLowerCase().includes(s)) : entries).slice(0, 14);
        box.innerHTML = current.length
          ? current.map((x, idx) => `<button type="button" class="list-group-item list-group-item-action d-flex align-items-center gap-2 py-2" data-cmd-idx="${idx}">
              <i class="${esc(x.icon)} text-primary"></i>
              <div class="min-w-0 flex-grow-1 text-start"><div class="small fw-semibold text-truncate">${esc(x.label)}</div>
                <div class="text-muted" style="font-size:11px">${esc(x.sub)}</div></div>
              <span class="badge bg-light text-dark border">${esc(x.kind)}</span></button>`).join('')
          : '<div class="text-center text-muted small py-4">No matching items</div>';
      };
      render();
      setTimeout(() => input.focus(), 120);
      input.addEventListener('input', () => render(input.value));
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && current.length) { e.preventDefault(); close(); current[0].run(); }
      });
      box.addEventListener('click', (e) => {
        const row = e.target.closest('[data-cmd-idx]');
        if (!row) return;
        const picked = current[Number(row.dataset.cmdIdx)];
        if (picked) { close(); picked.run(); }
      });
    },
  });
}

setUnauthorizedHandler(showLogin);
wireGlobalEvents();

(async function boot() {
  if (getToken()) {
    try {
      const res = await api.get('/auth/me');
      const user = res?.user || res || getStoredUser();
      if (user) {
        store.patch({ user, token: getToken() });
        enterApp();
        return;
      }
    } catch (err) {
      if (err?.status !== 0) clearSession();
      else toast('Cannot reach the server — check your connection', 'warning');
    }
  }
  showLogin();
  // Keep realtime status consistent on login screen.
  store.on('change:wsStatus', (e) => { if (!document.getElementById('ws-indicator')) updateWsIndicator(); });
})();

// Expose a tiny diagnostic hook (no secrets) for support/debugging.
window.AIO_APP = { store, emitEvent, navigate };

import { api } from '../api.js';
import { store } from '../store.js';
import { esc, formatNumber, formatRelative, statusBadge, progressBar, toast, showError, icon, emptyState, avatarBubble } from '../ui.js';

const METRIC_DEFS = [
  { key: 'total_employees', label: 'Employees', icon: 'bi-people', tone: 'primary' },
  { key: 'online_employees', label: 'Online', icon: 'bi-person-check', tone: 'success' },
  { key: 'active_employees', label: 'Active', icon: 'bi-lightning-charge', tone: 'info' },
  { key: 'idle_employees', label: 'Idle', icon: 'bi-hourglass-split', tone: 'secondary' },
  { key: 'active_projects', label: 'Active Projects', icon: 'bi-folder2-open', tone: 'primary' },
  { key: 'running_tasks', label: 'Running Tasks', icon: 'bi-arrow-repeat', tone: 'warning' },
  { key: 'completed_tasks', label: 'Completed Tasks', icon: 'bi-check2-circle', tone: 'success' },
  { key: 'failed_tasks', label: 'Failed Tasks', icon: 'bi-x-circle', tone: 'danger' },
  { key: 'pending_approvals', label: 'Pending Approvals', icon: 'bi-patch-check', tone: 'warning' },
  { key: 'local_requests', label: 'Local Requests', icon: 'bi-hdd', tone: 'success' },
  { key: 'cloud_requests', label: 'Cloud Requests', icon: 'bi-cloud', tone: 'info' },
  { key: 'total_tokens', label: 'Total Tokens', icon: 'bi-cpu', tone: 'purple' },
  { key: 'estimated_cost', label: 'Est. Cost ($)', icon: 'bi-currency-dollar', tone: 'dark' },
];

let timer = null;
let unsub = null;

export async function renderDashboard(mount) {
  cleanupDashboard();
  mount.innerHTML = `<div class="page-container">
    <div class="d-flex align-items-center justify-content-between mb-3">
      <div><h4 class="fw-bold mb-0">Executive Dashboard</h4>
        <div class="text-muted small">Live overview of your AI workforce, projects, approvals and model usage</div></div>
      <button class="btn btn-sm btn-outline-primary" id="dash-refresh">${icon('arrow-repeat')} Refresh</button>
    </div>
    <div id="dash-content">${'<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>'}</div>
  </div>`;

  mount.querySelector('#dash-refresh').addEventListener('click', () => load(true));
  unsub = store.on('realtime:event', (e) => {
    if (e.detail.name === '_poll:dashboard' || e.detail.name === 'approval.required' || e.detail.name === 'agent.task_completed' || e.detail.name === 'agent.task_failed') load();
  });
  timer = setInterval(() => { if (document.visibilityState === 'visible') load(); }, 15000);
  await load();
  return { cleanup: cleanupDashboard };
}

export function cleanupDashboard() {
  clearInterval(timer); timer = null;
  if (unsub) { unsub(); unsub = null; }
}

async function load(notify = false) {
  const box = document.querySelector('#dash-content');
  if (!box) return;
  try {
    const [d, a] = await Promise.all([api.get('/dashboard'), api.get('/analytics').catch(() => null)]);
    const m = d?.metrics || {};
    const local = Number(m.local_requests || 0);
    const cloud = Number(m.cloud_requests || 0);
    const totalReq = local + cloud;
    const localPct = totalReq ? Math.round((local / totalReq) * 100) : 100;
    const statusCounts = a?.task_status_counts || d?.task_status_counts || {};
    const statusTotal = Object.values(statusCounts).reduce((s, n) => s + (Number(n) || 0), 0) || 1;
    const donutColors = { COMPLETED: '#22c55e', IN_PROGRESS: '#3b82f6', REVIEW: '#f59e0b', BLOCKED: '#ef4444', FAILED: '#dc2626', CREATED: '#94a3b8', ASSIGNED: '#0ea5e9', CANCELLED: '#64748b' };
    let acc = 0;
    const segments = Object.entries(statusCounts).filter(([, n]) => Number(n) > 0).map(([k, n]) => {
      const pct = (Number(n) / statusTotal) * 100;
      const seg = `${donutColors[k.toUpperCase()] || '#8b5cf6'} ${acc}% ${acc + pct}%`;
      acc += pct;
      return seg;
    }).join(', ') || '#e2e8f0 0% 100%';

    box.innerHTML = `<div class="row g-3 mb-4">
      ${METRIC_DEFS.map((def) => `<div class="col-6 col-md-4 col-xl-2">
        <div class="card border-0 shadow-sm h-100 aio-metric">
          <div class="card-body p-3">
            <div class="d-flex align-items-center justify-content-between mb-2">
              <span class="aio-metric-icon bg-${def.tone}-subtle text-${def.tone}"><i class="bi ${def.icon}"></i></span>
            </div>
            <div class="fw-bold fs-4 mb-0">${def.key === 'estimated_cost' ? '$' + formatNumber(m[def.key] || 0, 2) : formatNumber(m[def.key] || 0)}</div>
            <div class="small text-muted">${def.label}</div>
          </div>
        </div></div>`).join('')}
    </div>

    <div class="row g-3">
      <div class="col-lg-4">
        <div class="card border-0 shadow-sm h-100"><div class="card-header bg-white fw-semibold border-0 pb-0">Model Routing Mix</div>
          <div class="card-body">
            <div class="d-flex align-items-center gap-4">
              <div class="aio-donut" style="--segments:${esc(segments)}"><div class="aio-donut-hole"><strong>${localPct}%</strong><span>local</span></div></div>
              <div class="flex-grow-1 small">
                <div class="d-flex justify-content-between mb-1"><span><i class="bi bi-hdd text-success me-1"></i>Local requests</span><strong>${formatNumber(local)}</strong></div>
                ${progressBar(localPct, 'success')}
                <div class="d-flex justify-content-between mt-3 mb-1"><span><i class="bi bi-cloud text-info me-1"></i>Cloud requests</span><strong>${formatNumber(cloud)}</strong></div>
                ${progressBar(100 - localPct, 'info')}
                <div class="mt-3 text-muted">${formatNumber(m.total_tokens || 0)} tokens · $${formatNumber(m.estimated_cost || 0, 4)} estimated</div>
              </div>
            </div>
          </div></div>
      </div>
      <div class="col-lg-4">
        <div class="card border-0 shadow-sm h-100"><div class="card-header bg-white fw-semibold border-0 pb-0">Task Outcomes</div>
          <div class="card-body">
            ${Object.keys(statusCounts).length ? Object.entries(statusCounts).map(([k, v]) =>
              `<div class="d-flex align-items-center gap-2 mb-2 small"><span style="width:10px;height:10px;border-radius:50%;background:${donutColors[k.toUpperCase()] || '#8b5cf6'}"></span>
              <span class="flex-grow-1">${esc(k.replace(/_/g, ' '))}</span><strong>${formatNumber(v)}</strong></div>`).join('')
              : emptyState('No task data yet', 'Tasks appear here as projects are planned and executed.', 'bi-clipboard-data')}
          </div></div>
      </div>
      <div class="col-lg-4">
        <div class="card border-0 shadow-sm h-100"><div class="card-header bg-white fw-semibold border-0 pb-0 d-flex justify-content-between align-items-center">
          <span>Pending Approvals</span><a href="#/approvals" class="small">View all →</a></div>
          <div class="card-body">
            ${(d.pending_approvals || []).length ? d.pending_approvals.slice(0, 5).map((ap) =>
              `<div class="d-flex justify-content-between align-items-center gap-2 mb-3 pb-2 border-bottom">
                <div class="min-w-0"><div class="small fw-semibold text-truncate">${esc(ap.title || `Approval #${ap.id}`)}</div>
                  <div class="text-muted small">${esc(ap.type || '')} · ${formatRelative(ap.created_at)}</div></div>
                <div class="btn-group btn-group-sm flex-shrink-0">
                  <button class="btn btn-outline-success" data-approve="${ap.id}">${icon('check-lg')}</button>
                  <button class="btn btn-outline-danger" data-reject="${ap.id}">${icon('x-lg')}</button>
                </div></div>`).join('')
              : emptyState('All caught up', 'No approvals waiting for CEO decision.', 'bi-patch-check')}
          </div></div>
      </div>
    </div>

    <div class="row g-3 mt-1">
      <div class="col-lg-6">
        <div class="card border-0 shadow-sm h-100"><div class="card-header bg-white fw-semibold border-0 pb-0">Running Tasks</div>
          <div class="card-body">
            ${(d.running_tasks || []).length ? d.running_tasks.slice(0, 8).map((t) =>
              `<div class="mb-3"><div class="d-flex justify-content-between small mb-1">
                <a href="#/tasks?focus=${t.id}" class="fw-semibold text-truncate">${esc(t.title || `Task #${t.id}`)}</a>
                <span class="text-muted ms-2">${esc(t.assigned_agent?.name || 'Unassigned')}</span></div>
                ${progressBar(t.progress || 0, 'primary', 6)}</div>`).join('')
              : emptyState('No running tasks', 'Start a project to see live task progress here.', 'bi-list-check')}
          </div></div>
      </div>
      <div class="col-lg-6">
        <div class="card border-0 shadow-sm h-100"><div class="card-header bg-white fw-semibold border-0 pb-0">Live Activity</div>
          <div class="card-body aio-feed">
            ${(d.recent_activity || []).length ? d.recent_activity.slice(0, 10).map((act) =>
              `<div class="d-flex gap-2 mb-3"><span class="aio-metric-icon bg-light text-primary"><i class="bi ${act.event?.includes('task') ? 'bi-list-task' : 'bi-activity'}"></i></span>
                <div class="small"><div>${esc(act.description || act.event || 'Activity')}</div>
                <div class="text-muted">${act.agent?.name ? esc(act.agent.name) + ' · ' : ''}${formatRelative(act.created_at)}</div></div></div>`).join('')
              : emptyState('No recent activity', 'Employee actions and task events will stream here.', 'bi-clock-history')}
          </div></div>
      </div>
    </div>
    ${d.project_progress?.length ? `<div class="card border-0 shadow-sm mt-3"><div class="card-header bg-white fw-semibold border-0 pb-0">Project Progress</div>
      <div class="card-body"><div class="row g-3">${d.project_progress.map((p) =>
        `<div class="col-md-4"><div class="d-flex justify-content-between small mb-1"><a href="#/projects/${p.id}">${esc(p.name)}</a>${statusBadge(p.status)}</div>${progressBar(p.progress || 0)}</div>`).join('')}</div></div></div>` : ''}
  </div>`;

    box.querySelectorAll('[data-approve]').forEach((btn) => btn.addEventListener('click', async () => {
      btn.disabled = true;
      try { await api.post(`/approvals/${btn.dataset.approve}/approve`, {}); toast('Approval granted', 'success'); load(); }
      catch (err) { showError(err, 'Approve'); btn.disabled = false; }
    }));
    box.querySelectorAll('[data-reject]').forEach((btn) => btn.addEventListener('click', async () => {
      btn.disabled = true;
      try { await api.post(`/approvals/${btn.dataset.reject}/reject`, { decision_notes: 'Rejected from dashboard' }); toast('Approval rejected', 'warning'); load(); }
      catch (err) { showError(err, 'Reject'); btn.disabled = false; }
    }));
    store.set('pendingApprovals', Number(m.pending_approvals || 0));
    if (notify) toast('Dashboard refreshed', 'success');
  } catch (err) {
    box.innerHTML = `<div class="alert alert-danger">${icon('exclamation-triangle')} ${esc(err.message)} <button class="btn btn-sm btn-outline-danger ms-2" id="dash-retry">Retry</button></div>`;
    box.querySelector('#dash-retry')?.addEventListener('click', () => load());
  }
}

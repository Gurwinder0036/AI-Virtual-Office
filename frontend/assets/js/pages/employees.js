import { api } from '../api.js';
import { store } from '../store.js';
import { esc, statusBadge, avatarBubble, emptyState, loadingState, toast, showError, icon, confirmDialog, formatNumber, formatRelative, titleCase, debounce } from '../ui.js';
import { modal } from '../ui.js';
import { openEmployeeModal } from '../modals/employeeModal.js';

let state = { search: '', department_id: '', status: '', page: 1, view: 'grid' };
let unsub = null;

export async function renderEmployees(mount) {
  unsub?.();
  mount.innerHTML = `<div class="page-container">
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
      <div><h4 class="fw-bold mb-0">Employees</h4><div class="text-muted small">Your AI workforce · roles, skills, tools and runtime controls</div></div>
      <div class="d-flex flex-wrap gap-2">
        <button class="btn btn-outline-success btn-sm" id="emp-bulk-start">${icon('play-circle')} Start All</button>
        <button class="btn btn-outline-warning btn-sm" id="emp-bulk-pause">${icon('pause-circle')} Pause All</button>
        <button class="btn btn-primary btn-sm" id="emp-create">${icon('person-plus')} Create Employee</button>
      </div>
    </div>
    <div class="card border-0 shadow-sm mb-3"><div class="card-body p-3 d-flex flex-wrap gap-2 align-items-center">
      <div class="input-group input-group-sm" style="max-width:260px"><span class="input-group-text">${icon('search')}</span>
        <input class="form-control" id="emp-search" placeholder="Search name, designation, skill…" value="${esc(state.search)}"></div>
      <select class="form-select form-select-sm" id="emp-dept" style="max-width:200px"><option value="">All departments</option></select>
      <select class="form-select form-select-sm" id="emp-status" style="max-width:160px"><option value="">All statuses</option>
        ${['IDLE', 'WORKING', 'RESEARCHING', 'COMMUNICATING', 'MEETING', 'WAITING', 'ERROR', 'PAUSED', 'OFFLINE'].map((s) => `<option value="${s}">${s}</option>`).join('')}
      </select>
      <div class="btn-group btn-group-sm ms-auto">
        <button class="btn btn-outline-secondary" data-view="grid">${icon('grid')}</button>
        <button class="btn btn-outline-secondary" data-view="table">${icon('table')}</button>
      </div>
    </div></div>
    <div id="emp-content">${loadingState('Loading employees…')}</div>
  </div>`;

  mount.querySelector('#emp-search').addEventListener('input', debounce((e) => { state.search = e.target.value; state.page = 1; load(); }, 280));
  mount.querySelector('#emp-dept').addEventListener('change', (e) => { state.department_id = e.target.value; state.page = 1; load(); });
  mount.querySelector('#emp-status').addEventListener('change', (e) => { state.status = e.target.value; state.page = 1; load(); });
  mount.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => { state.view = b.dataset.view; load(); }));
  mount.querySelector('#emp-create').addEventListener('click', () => openEmployeeModal(null, load));
  mount.querySelector('#emp-bulk-start').addEventListener('click', () => bulkControl('start', mount.querySelector('#emp-bulk-start')));
  mount.querySelector('#emp-bulk-pause').addEventListener('click', () => bulkControl('pause', mount.querySelector('#emp-bulk-pause')));
  mount.querySelector('#emp-content').addEventListener('click', handleAction);

  unsub = store.on('realtime:event', (e) => {
    if (['agent.status_changed', 'agent.online', 'agent.offline', '_poll:dashboard'].includes(e.detail.name)) load();
  });

  await Promise.all([loadDepartments(), load()]);
  return { cleanup: () => unsub?.() };
}

async function bulkControl(action, btn) {
  if (action === 'pause') {
    const ok = await confirmDialog({ title: 'Pause all employees?', message: 'Pause runtime execution for the filtered employees?', confirmText: 'Pause All', danger: false });
    if (!ok) return;
  }
  btn.disabled = true;
  try {
    const payload = { action };
    if (state.department_id) payload.department_id = Number(state.department_id);
    const res = await api.post('/employees/bulk-control', payload);
    toast(`${titleCase(action)} applied to ${res?.updated ?? 0} employee(s)`, 'success');
    load();
  } catch (err) {
    showError(err, `Bulk ${action}`);
  } finally {
    btn.disabled = false;
  }
}

async function loadDepartments() {
  const deps = await api.get('/departments').catch(() => []);
  const list = Array.isArray(deps) ? deps : (deps?.data || []);
  store.set('departments', list);
  const sel = document.querySelector('#emp-dept');
  if (sel) {
    sel.innerHTML = '<option value="">All departments</option>' + list.map((d) =>
      `<option value="${d.id}" ${String(state.department_id) === String(d.id) ? 'selected' : ''}>${esc(d.name)}</option>`).join('');
  }
}

export async function load() {
  const box = document.querySelector('#emp-content');
  if (!box) return;
  box.innerHTML = loadingState('Loading employees…');
  try {
    const res = await api.list('/employees', { search: state.search, department_id: state.department_id, status: state.status, page: state.page });
    const employees = res.items;
    store.set('employees', employees);
    box.innerHTML = employees.length ? (state.view === 'table' ? tableHtml(employees) : gridHtml(employees)) : emptyState('No employees found', 'Adjust filters or create a new employee.', 'bi-people');
  } catch (err) {
    box.innerHTML = `<div class="alert alert-danger mb-0">${esc(err.message)}</div>`;
  }
}

function skillChips(emp) {
  const skills = Array.isArray(emp.skills) ? emp.skills.map((s) => typeof s === 'string' ? s : (s.skill || s.name)) : (emp.skill_names || []);
  return (skills || []).slice(0, 5).map((s) => `<span class="badge bg-light text-dark border">${esc(s)}</span>`).join('') || '<span class="text-muted small">No skills</span>';
}

function cardHtml(emp) {
  const dept = emp.department || {};
  const color = dept.color || emp.color || '#6366f1';
  const metrics = emp.performance_metrics || {};
  const runtime = emp.runtime_state || 'running';
  return `<div class="col-md-6 col-xl-4">
    <div class="card border-0 shadow-sm h-100 aio-employee-card">
      <div class="card-body p-3">
        <div class="d-flex align-items-start gap-3">
          ${avatarBubble(emp.name, color, 44)}
          <div class="flex-grow-1 min-w-0">
            <div class="fw-bold text-truncate">${esc(emp.name)}</div>
            <div class="small text-muted text-truncate">${esc(emp.designation || '')}</div>
            <div class="mt-1 d-flex flex-wrap gap-1">${statusBadge(emp.status)} ${statusBadge(runtime, '')}
              <span class="badge" style="background:${esc(color)}22;color:${esc(color)}"><i class="bi ${esc(dept.icon || 'bi-diagram-3')} me-1"></i>${esc(dept.name || 'Unassigned')}</span></div>
          </div>
          <button class="btn btn-sm btn-light" data-detail="${emp.id}" title="Details">${icon('three-dots-vertical')}</button>
        </div>
        <div class="mt-3 small text-muted text-truncate">${esc(emp.description || emp.current_activity || '—')}</div>
        <div class="d-flex flex-wrap gap-1 mt-2">${skillChips(emp)}</div>
        <div class="d-flex justify-content-between small text-muted mt-3 pt-2 border-top">
          <span>${icon('cpu')} ${esc(emp.preferred_model || 'default')}</span>
          <span>${esc(emp.routing_policy || 'local_first').replace(/_/g, ' ')}</span>
        </div>
        <div class="d-flex justify-content-between small text-muted mt-1">
          <span>${icon('check2-circle')} ${formatNumber(metrics.tasks_completed || 0)} tasks</span>
          <span>${icon('clock')} ${esc(formatRelative(emp.last_seen_at || emp.updated_at))}</span>
        </div>
        <div class="d-flex flex-wrap gap-1 mt-3">
          <button class="btn btn-sm btn-outline-primary" data-detail="${emp.id}">View</button>
          <button class="btn btn-sm btn-outline-secondary" data-edit="${emp.id}">Edit</button>
          <button class="btn btn-sm btn-outline-success" data-runtime="start" data-id="${emp.id}" ${runtime === 'running' ? 'disabled' : ''}>Start</button>
          <button class="btn btn-sm btn-outline-warning" data-runtime="pause" data-id="${emp.id}" ${runtime !== 'running' ? 'disabled' : ''}>Pause</button>
          <button class="btn btn-sm btn-outline-danger" data-runtime="stop" data-id="${emp.id}" ${runtime === 'stopped' ? 'disabled' : ''}>Stop</button>
          <button class="btn btn-sm btn-link text-decoration-none" data-chat="${emp.id}">${icon('chat-dots')}</button>
        </div>
      </div>
    </div></div>`;
}

function gridHtml(list) {
  return `<div class="row g-3">${list.map(cardHtml).join('')}</div>`;
}

function tableHtml(list) {
  return `<div class="card border-0 shadow-sm"><div class="table-responsive"><table class="table table-hover align-middle mb-0 small">
    <thead class="table-light"><tr><th>Employee</th><th>Department</th><th>Status</th><th>Skills</th><th>Model / Policy</th><th>Tasks</th><th>Actions</th></tr></thead>
    <tbody>${list.map((e) => `<tr>
      <td><div class="d-flex align-items-center gap-2">${avatarBubble(e.name, e.department?.color || '#6366f1', 32)}
        <div><div class="fw-semibold">${esc(e.name)}</div><div class="text-muted">${esc(e.designation || '')}</div></div></div></td>
      <td>${esc(e.department?.name || '—')}</td>
      <td>${statusBadge(e.status)} ${statusBadge(e.runtime_state || 'running')}</td>
      <td>${skillChips(e)}</td>
      <td>${esc(e.preferred_model || 'default')}<div class="text-muted">${esc(e.routing_policy || '')}</div></td>
      <td>${formatNumber(e.performance_metrics?.tasks_completed || 0)}</td>
      <td class="text-nowrap">
        <button class="btn btn-sm btn-outline-primary" data-detail="${e.id}">View</button>
        <button class="btn btn-sm btn-outline-secondary" data-edit="${e.id}">Edit</button>
        <button class="btn btn-sm btn-outline-success" data-runtime="start" data-id="${e.id}" ${e.runtime_state === 'running' ? 'disabled' : ''}>▶</button>
        <button class="btn btn-sm btn-outline-warning" data-runtime="pause" data-id="${e.id}" ${e.runtime_state !== 'running' ? 'disabled' : ''}>Ⅱ</button>
        <button class="btn btn-sm btn-outline-danger" data-runtime="stop" data-id="${e.id}" ${e.runtime_state === 'stopped' ? 'disabled' : ''}>■</button>
      </td></tr>`).join('')}</tbody></table></div></div>`;
}

async function handleAction(e) {
  const btn = e.target.closest('[data-detail],[data-edit],[data-runtime],[data-chat],[data-delete],[data-status]');
  if (!btn) return;
  const id = btn.dataset.id || btn.dataset.detail || btn.dataset.edit || btn.dataset.chat || btn.dataset.delete;
  const emp = (store.get('employees') || []).find((x) => String(x.id) === String(id));
  if (btn.dataset.detail) openEmployeeDetail(Number(id));
  else if (btn.dataset.edit) openEmployeeModal(emp, load);
  else if (btn.dataset.chat) window.dispatchEvent(new CustomEvent('aio:open-chat', { detail: { agentId: Number(id) } }));
  else if (btn.dataset.runtime) {
    btn.disabled = true;
    try { await api.post(`/employees/${id}/${btn.dataset.runtime}`, {}); toast(`Runtime ${btn.dataset.runtime} applied`, 'success'); load(); }
    catch (err) { showError(err, `Runtime ${btn.dataset.runtime}`); btn.disabled = false; }
  } else if (btn.dataset.status) {
    try { await api.patch(`/employees/${id}/status`, { status: btn.dataset.status }); toast('Status updated', 'success'); load(); }
    catch (err) { showError(err, 'Status update'); }
  } else if (btn.dataset.delete) {
    const ok = await confirmDialog({ title: `Delete ${emp?.name || 'employee'}?`, message: 'This removes the employee record and associated skills/tools. This cannot be undone.', confirmText: 'Delete employee' });
    if (!ok) return;
    try { await api.delete(`/employees/${id}`); toast('Employee deleted', 'success'); load(); }
    catch (err) { showError(err, 'Delete employee'); }
  }
}

export async function openEmployeeDetail(id) {
  try {
    const [emp, activity] = await Promise.all([
      api.get(`/employees/${id}`),
      api.get(`/employees/${id}/activity`).catch(() => []),
    ]);
    const metrics = emp.performance_metrics || {};
    const acts = Array.isArray(activity) ? activity : (activity?.data || activity?.activities || []);
    modal({
      title: `${emp.name} · ${emp.designation || ''}`,
      size: 'xl',
      body: `<div class="row g-3">
        <div class="col-md-5">
          <div class="d-flex align-items-center gap-3 mb-3">${avatarBubble(emp.name, emp.department?.color || '#6366f1', 56)}
            <div>${statusBadge(emp.status)} ${statusBadge(emp.runtime_state)}<div class="small text-muted mt-1">${esc(emp.employee_code || '')}</div></div></div>
          <div class="small mb-2"><strong>Department:</strong> ${esc(emp.department?.name || '—')}</div>
          <div class="small mb-2"><strong>Model:</strong> ${esc(emp.preferred_model || 'default')} (${esc(emp.routing_policy || 'local_first')})</div>
          <div class="small mb-2"><strong>Skills:</strong> ${skillChips(emp)}</div>
          <div class="small mb-2"><strong>Tools:</strong> ${(emp.tools || emp.allowed_tools || []).map((t) => `<span class="badge bg-light text-dark border">${esc(typeof t === 'string' ? t : t.tool_name)}</span>`).join(' ')}</div>
          <div class="small mb-2"><strong>Description:</strong> ${esc(emp.description || '—')}</div>
          <div class="small"><strong>System prompt:</strong><pre class="bg-light p-2 rounded small" style="white-space:pre-wrap">${esc(emp.system_prompt || '—')}</pre></div>
        </div>
        <div class="col-md-7">
          <div class="row g-2 mb-3">
            ${[['Tasks completed', metrics.tasks_completed], ['Tasks failed', metrics.tasks_failed], ['Reviews passed', metrics.reviews_passed], ['Avg duration (s)', metrics.avg_duration_seconds], ['Total tokens', metrics.total_tokens]].map(([k, v]) =>
              `<div class="col-4"><div class="border rounded p-2 text-center"><div class="fw-bold">${formatNumber(v || 0)}</div><div class="small text-muted">${k}</div></div></div>`).join('')}
          </div>
          <h6 class="fw-semibold">Recent activity</h6>
          ${acts.length ? `<div class="aio-feed" style="max-height:280px;overflow:auto">${acts.slice(0, 20).map((a) =>
            `<div class="small mb-2 pb-2 border-bottom">${esc(a.description || a.event || JSON.stringify(a))}
              <div class="text-muted">${formatRelative(a.created_at)}</div></div>`).join('')}</div>`
            : emptyState('No activity yet', 'This employee has not logged activity.', 'bi-clock-history')}
        </div>
      </div>`,
      footer: `<button class="btn btn-danger me-auto" data-modal-delete>${icon('trash')} Delete</button>
        <button class="btn btn-light" data-bs-dismiss="modal">Close</button>
        <button class="btn btn-outline-primary" data-modal-chat>${icon('chat-dots')} Message</button>
        <button class="btn btn-primary" data-modal-edit>${icon('pencil')} Edit</button>`,
      onMount(el, { close }) {
        el.querySelector('[data-modal-edit]')?.addEventListener('click', () => { close(); openEmployeeModal(emp, load); });
        el.querySelector('[data-modal-chat]')?.addEventListener('click', () => { close(); window.dispatchEvent(new CustomEvent('aio:open-chat', { detail: { agentId: Number(id) } })); });
        el.querySelector('[data-modal-delete]')?.addEventListener('click', async () => {
          const ok = await confirmDialog({ title: `Delete ${emp.name}?`, message: 'Permanent action. Continue?', confirmText: 'Delete' });
          if (!ok) return;
          try { await api.delete(`/employees/${id}`); toast('Employee deleted', 'success'); close(); load(); }
          catch (err) { showError(err, 'Delete'); }
        });
      },
    });
  } catch (err) { showError(err, 'Employee detail'); }
}

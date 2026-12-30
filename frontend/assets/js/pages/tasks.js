import { api } from '../api.js';
import { esc, statusBadge, progressBar, emptyState, loadingState, toast, showError, icon, formatDate, formatRelative, avatarBubble } from '../ui.js';
import { openTaskDetail, openTaskCreateModal } from '../modals/taskModal.js';

const COLUMNS = [
  { label: 'Backlog', statuses: ['CREATED', 'ASSIGNED', 'ACCEPTED'], tone: 'secondary' },
  { label: 'In Progress', statuses: ['IN_PROGRESS'], tone: 'primary' },
  { label: 'Blocked / Rework', statuses: ['BLOCKED', 'REWORK', 'PAUSED'], tone: 'warning' },
  { label: 'Review', statuses: ['REVIEW'], tone: 'info' },
  { label: 'Completed', statuses: ['COMPLETED', 'APPROVED'], tone: 'success' },
  { label: 'Failed / Cancelled', statuses: ['FAILED', 'CANCELLED'], tone: 'danger' },
];

let state = { project_id: '', status: '', assigned_agent_id: '', search: '', view: 'kanban', page: 1 };

export async function renderTasks(mount, params) {
  mount.innerHTML = `<div class="page-container">
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
      <div><h4 class="fw-bold mb-0">Tasks &amp; Kanban</h4><div class="text-muted small">All tasks across projects · assign, approve, retry and inspect deliverables</div></div>
      <button class="btn btn-primary btn-sm" id="tasks-create">${icon('plus-lg')} New Task</button>
    </div>
    <div class="card border-0 shadow-sm mb-3"><div class="card-body p-3 d-flex flex-wrap gap-2 align-items-center">
      <div class="input-group input-group-sm" style="max-width:230px"><span class="input-group-text">${icon('search')}</span>
        <input class="form-control" id="tasks-search" placeholder="Search tasks…"></div>
      <select class="form-select form-select-sm" id="tasks-status" style="max-width:180px"><option value="">All statuses</option>
        ${['CREATED', 'ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'BLOCKED', 'REWORK', 'REVIEW', 'COMPLETED', 'FAILED', 'CANCELLED'].map((s) => `<option>${s}</option>`).join('')}</select>
      <select class="form-select form-select-sm" id="tasks-agent" style="max-width:190px"><option value="">All employees</option></select>
      <select class="form-select form-select-sm" id="tasks-project" style="max-width:190px"><option value="">All projects</option></select>
      <div class="btn-group btn-group-sm ms-auto">
        <button class="btn btn-outline-secondary" data-view="kanban">${icon('kanban')}</button>
        <button class="btn btn-outline-secondary" data-view="table">${icon('table')}</button>
      </div>
    </div></div>
    <div id="tasks-content">${loadingState('Loading tasks…')}</div>
  </div>`;

  const [employees, projects] = await Promise.all([
    api.list('/employees').catch(() => ({ items: [] })),
    api.list('/projects').catch(() => ({ items: [] })),
  ]);
  mount.querySelector('#tasks-agent').innerHTML = '<option value="">All employees</option>' + employees.items.map((e) => `<option value="${e.id}">${esc(e.name)}</option>`).join('');
  mount.querySelector('#tasks-project').innerHTML = '<option value="">All projects</option>' + projects.items.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('');

  mount.querySelector('#tasks-search').addEventListener('input', (e) => { state.search = e.target.value; load(); });
  mount.querySelector('#tasks-status').addEventListener('change', (e) => { state.status = e.target.value; load(); });
  mount.querySelector('#tasks-agent').addEventListener('change', (e) => { state.assigned_agent_id = e.target.value; load(); });
  mount.querySelector('#tasks-project').addEventListener('change', (e) => { state.project_id = e.target.value; load(); });
  mount.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => { state.view = b.dataset.view; load(); }));
  mount.querySelector('#tasks-create').addEventListener('click', () => openTaskCreateModal(state.project_id || null, [], load));
  mount.querySelector('#tasks-content').addEventListener('click', handleClick);
  mount.querySelector('#tasks-content').addEventListener('change', handleChange);
  await load();
  if (params?.focus) openTaskDetail(Number(params.focus), load);
}

export async function load() {
  const box = document.querySelector('#tasks-content');
  if (!box) return;
  try {
    const res = await api.list('/tasks', state);
    const tasks = res.items;
    box.innerHTML = tasks.length ? (state.view === 'table' ? tableHtml(tasks) : kanbanHtml(tasks)) : emptyState('No tasks found', 'Adjust filters or create a task.', 'bi-list-check');
  } catch (err) { box.innerHTML = `<div class="alert alert-danger mb-0">${esc(err.message)}</div>`; }
}

function kanbanHtml(tasks) {
  return `<div class="aio-board d-flex gap-2 overflow-auto pb-2">
    ${COLUMNS.map((col) => {
      const items = tasks.filter((t) => col.statuses.includes(String(t.status || '').toUpperCase()));
      return `<div class="aio-board-col flex-shrink-0">
        <div class="aio-board-head d-flex justify-content-between"><span><i class="bi bi-circle-fill text-${col.tone}" style="font-size:.55rem"></i> ${col.label}</span><span class="badge bg-light text-dark">${items.length}</span></div>
        <div>${items.map((t) => `<div class="card border-0 shadow-sm mb-2"><div class="card-body p-2 small">
          <a href="#/tasks?focus=${t.id}" class="fw-semibold text-decoration-none d-block" data-open="${t.id}">#${t.id} ${esc(t.title)}</a>
          <div class="text-muted mb-1">${esc(t.project?.name || 'Project #' + t.project_id)}</div>
          <div class="mb-2">${statusBadge(t.status)} ${statusBadge(t.priority, '')}</div>
          ${t.assigned_agent ? `<div class="d-flex align-items-center gap-1 mb-2">${avatarBubble(t.assigned_agent.name, t.assigned_agent.department?.color || '#6366f1', 20)}<span class="text-truncate">${esc(t.assigned_agent.name)}</span></div>` : ''}
          ${progressBar(t.progress || 0, col.tone, 5)}
          <div class="d-flex gap-1 mt-2"><button class="btn btn-xs btn-outline-primary" data-open="${t.id}">Open</button>
            ${t.status === 'REVIEW' ? `<button class="btn btn-xs btn-outline-success" data-cmd="approve" data-id="${t.id}">Approve</button>` : ''}
            ${['FAILED', 'BLOCKED'].includes(t.status) ? `<button class="btn btn-xs btn-outline-warning" data-cmd="retry" data-id="${t.id}">Retry</button>` : ''}
          </div>
        </div></div>`).join('') || '<div class="text-center text-muted py-4 small">Empty</div>'}</div></div>`;
    }).join('')}
  </div>`;
}

function tableHtml(tasks) {
  return `<div class="card border-0 shadow-sm"><div class="table-responsive"><table class="table table-hover align-middle small mb-0">
    <thead class="table-light"><tr><th>#</th><th>Task</th><th>Project</th><th>Assignee</th><th>Status</th><th>Progress</th><th>Deadline</th><th>Actions</th></tr></thead>
    <tbody>${tasks.map((t) => `<tr>
      <td>${t.id}</td>
      <td class="fw-semibold"><a href="#/tasks?focus=${t.id}" data-open="${t.id}">${esc(t.title)}</a></td>
      <td>${esc(t.project?.name || '#' + t.project_id)}</td>
      <td>${esc(t.assigned_agent?.name || 'Unassigned')}</td>
      <td>${statusBadge(t.status)}</td>
      <td style="min-width:90px">${progressBar(t.progress || 0, 'primary', 5)}</td>
      <td>${formatDate(t.deadline)}</td>
      <td class="text-nowrap">
        <button class="btn btn-sm btn-outline-primary" data-open="${t.id}">Details</button>
        ${t.status === 'REVIEW' ? `<button class="btn btn-sm btn-outline-success" data-cmd="approve" data-id="${t.id}">Approve</button>` : ''}
        ${['FAILED', 'BLOCKED', 'CANCELLED'].includes(t.status) ? `<button class="btn btn-sm btn-outline-warning" data-cmd="retry" data-id="${t.id}">Retry</button>` : ''}
        ${!['COMPLETED', 'FAILED', 'CANCELLED'].includes(String(t.status)) ? `<button class="btn btn-sm btn-outline-danger" data-cmd="cancel" data-id="${t.id}">Cancel</button>` : ''}
      </td></tr>`).join('')}</tbody></table></div></div>`;
}

async function handleClick(e) {
  const open = e.target.closest('[data-open]');
  if (open) { e.preventDefault(); openTaskDetail(Number(open.dataset.open), load); return; }
  const btn = e.target.closest('[data-cmd]');
  if (!btn) return;
  const id = btn.dataset.id;
  const cmd = btn.dataset.cmd;
  if (cmd === 'reject') { openTaskDetail(Number(id), load); return; }
  btn.disabled = true;
  try {
    await api.post(`/tasks/${id}/${cmd}`, cmd === 'approve' ? {} : {});
    toast(`Task ${cmd} applied`, 'success');
    load();
  } catch (err) { showError(err, `Task ${cmd}`); btn.disabled = false; }
}

async function handleChange(e) {
  const sel = e.target.closest('[data-assign]');
  if (!sel) return;
  const id = sel.dataset.assign;
  const agentId = sel.value;
  if (!agentId) return;
  try { await api.post(`/tasks/${id}/assign`, { agent_id: Number(agentId) }); toast('Task assigned', 'success'); load(); }
  catch (err) { showError(err, 'Assign task'); }
}

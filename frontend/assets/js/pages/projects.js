import { api } from '../api.js';
import { esc, statusBadge, progressBar, emptyState, loadingState, toast, showError, icon, confirmDialog, formatDate, formatRelative } from '../ui.js';
import { openProjectModal } from '../modals/projectModal.js';

let filters = { status: '', priority: '', search: '' };

export async function renderProjects(mount) {
  mount.innerHTML = `<div class="page-container">
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
      <div><h4 class="fw-bold mb-0">Projects</h4><div class="text-muted small">Plan, execute and approve multi-agent deliverables</div></div>
      <button class="btn btn-primary btn-sm" id="proj-create">${icon('plus-lg')} New Project</button>
    </div>
    <div class="card border-0 shadow-sm mb-3"><div class="card-body p-3 d-flex flex-wrap gap-2">
      <div class="input-group input-group-sm" style="max-width:260px"><span class="input-group-text">${icon('search')}</span>
        <input class="form-control" id="proj-search" placeholder="Search projects…"></div>
      <select class="form-select form-select-sm" id="proj-status" style="max-width:180px"><option value="">All statuses</option>
        ${['DRAFT', 'PLANNING', 'ACTIVE', 'ON_HOLD', 'REVIEW', 'COMPLETED', 'CANCELLED', 'FAILED'].map((s) => `<option>${s}</option>`).join('')}</select>
      <select class="form-select form-select-sm" id="proj-priority" style="max-width:150px"><option value="">All priorities</option>
        ${['low', 'medium', 'high', 'urgent'].map((p) => `<option>${p}</option>`).join('')}</select>
    </div></div>
    <div id="proj-content">${loadingState('Loading projects…')}</div>
  </div>`;

  mount.querySelector('#proj-create').addEventListener('click', () => openProjectModal(null, load));
  mount.querySelector('#proj-search').addEventListener('input', (e) => { filters.search = e.target.value; load(); });
  mount.querySelector('#proj-status').addEventListener('change', (e) => { filters.status = e.target.value; load(); });
  mount.querySelector('#proj-priority').addEventListener('change', (e) => { filters.priority = e.target.value; load(); });
  mount.querySelector('#proj-content').addEventListener('click', handleAction);
  await load();
}

export async function load() {
  const box = document.querySelector('#proj-content');
  if (!box) return;
  try {
    const res = await api.list('/projects', filters);
    const list = res.items;
    box.innerHTML = list.length ? `<div class="row g-3">${list.map(card).join('')}</div>`
      : emptyState('No projects found', 'Create a project and let the AI Manager plan it.', 'bi-folder2-open');
  } catch (err) {
    box.innerHTML = `<div class="alert alert-danger mb-0">${esc(err.message)}</div>`;
  }
}

function card(p) {
  const progress = p.progress ?? (p.tasks_count ? Math.round(((p.completed_tasks_count || 0) / p.tasks_count) * 100) : 0);
  return `<div class="col-md-6 col-xl-4">
    <div class="card border-0 shadow-sm h-100">
      <div class="card-body p-3 d-flex flex-column">
        <div class="d-flex align-items-start justify-content-between gap-2 mb-2">
          <div class="min-w-0"><a href="#/projects/${p.id}" class="fw-bold text-decoration-none text-truncate d-block">${esc(p.name)}</a>
            <div class="small text-muted">${esc(p.project_code || '')} · ${formatRelative(p.created_at)}</div></div>
          ${statusBadge(p.status)}
        </div>
        <div class="small text-muted mb-3" style="min-height:36px">${esc((p.description || p.objective || '').slice(0, 120))}</div>
        <div class="d-flex flex-wrap gap-1 mb-3">
          ${statusBadge(p.priority, '')}
          <span class="badge bg-light text-dark border">${esc(p.data_classification || 'internal')}</span>
          ${p.assigned_manager ? `<span class="badge bg-light text-dark border">${icon('person-badge')} ${esc(p.assigned_manager.name)}</span>` : ''}
        </div>
        <div class="mt-auto">
          <div class="d-flex justify-content-between small mb-1"><span>Progress</span><span>${Math.round(progress || 0)}%</span></div>
          ${progressBar(progress || 0)}
          <div class="d-flex justify-content-between small text-muted mt-2 mb-3">
            <span>${icon('calendar')} ${formatDate(p.deadline)}</span>
            <span>${icon('list-task')} ${esc(p.tasks_count ?? '—')} tasks</span>
          </div>
          <div class="d-flex flex-wrap gap-1">
            <a href="#/projects/${p.id}" class="btn btn-sm btn-primary">Open</a>
            ${p.status === 'DRAFT' ? `<button class="btn btn-sm btn-outline-info" data-plan="${p.id}">${icon('magic')} Plan</button>
              <button class="btn btn-sm btn-outline-success" data-start="${p.id}">Start</button>` : ''}
            ${p.status === 'REVIEW' ? `<button class="btn btn-sm btn-outline-success" data-approve="${p.id}">Approve</button>` : ''}
            <button class="btn btn-sm btn-outline-secondary" data-edit="${p.id}">Edit</button>
            <button class="btn btn-sm btn-outline-danger" data-delete="${p.id}">${icon('trash')}</button>
          </div>
        </div>
      </div>
    </div></div>`;
}

async function handleAction(e) {
  const btn = e.target.closest('[data-plan],[data-start],[data-approve],[data-edit],[data-delete]');
  if (!btn) return;
  const id = btn.dataset.plan || btn.dataset.start || btn.dataset.approve || btn.dataset.edit || btn.dataset.delete;
  if (btn.dataset.edit) {
    const p = (await api.get(`/projects/${id}`).catch(() => ({})));
    openProjectModal(p.project || p, load);
    return;
  }
  if (btn.dataset.plan) {
    btn.disabled = true;
    try { await api.post(`/projects/${id}/plan`, {}); toast('AI Manager plan dispatched', 'success'); load(); }
    catch (err) { showError(err, 'Generate plan'); btn.disabled = false; }
  } else if (btn.dataset.start) {
    btn.disabled = true;
    try { await api.post(`/projects/${id}/start`, {}); toast('Project started', 'success'); load(); }
    catch (err) { showError(err, 'Start project'); btn.disabled = false; }
  } else if (btn.dataset.approve) {
    btn.disabled = true;
    try { await api.post(`/projects/${id}/approve`, { approved: true }); toast('Final delivery approved', 'success'); load(); }
    catch (err) { showError(err, 'Approve project'); btn.disabled = false; }
  } else if (btn.dataset.delete) {
    const p = await api.get(`/projects/${id}`).catch(() => ({}));
    const name = (p.project || p).name || 'this project';
    const ok = await confirmDialog({
      title: 'Delete project?',
      message: `This permanently deletes ${name} and all its tasks, deliverables and files. Type the project name to confirm.`,
      confirmText: 'Delete project',
      requireText: name,
    });
    if (!ok) return;
    try { await api.delete(`/projects/${id}`, { confirm: true }); toast('Project deleted', 'success'); load(); }
    catch (err) { showError(err, 'Delete project'); }
  }
}

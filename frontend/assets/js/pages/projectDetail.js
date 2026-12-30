import { api } from '../api.js';
import { esc, safeMarkdown, statusBadge, progressBar, emptyState, loadingState, toast, showError, icon, confirmDialog, formatDate, formatRelative, formatBytes, avatarBubble } from '../ui.js';
import { openProjectModal } from '../modals/projectModal.js';
import { openTaskDetail, openTaskCreateModal } from '../modals/taskModal.js';

const BOARD_COLUMNS = [
  { key: 'TODO', label: 'Backlog', statuses: ['CREATED', 'ASSIGNED', 'ACCEPTED'], tone: 'secondary', fallback: 'CREATED' },
  { key: 'ACTIVE', label: 'In Progress', statuses: ['IN_PROGRESS'], tone: 'primary', fallback: 'IN_PROGRESS' },
  { key: 'BLOCKED', label: 'Blocked / Rework', statuses: ['BLOCKED', 'REWORK', 'PAUSED'], tone: 'warning', fallback: 'BLOCKED' },
  { key: 'REVIEW', label: 'Review', statuses: ['REVIEW'], tone: 'info', fallback: 'REVIEW' },
  { key: 'DONE', label: 'Completed', statuses: ['COMPLETED', 'APPROVED'], tone: 'success', fallback: 'COMPLETED' },
  { key: 'CLOSED', label: 'Failed / Cancelled', statuses: ['FAILED', 'CANCELLED'], tone: 'danger', fallback: 'FAILED' },
];

let pollTimer = null;
let currentTab = 'board';
let projectData = null;

export async function renderProjectDetail(mount, params) {
  cleanupProjectDetail();
  const id = params.id;
  currentTab = params.tab || 'board';
  mount.innerHTML = `<div class="page-container">
    <div id="project-detail-root">${loadingState('Loading project…')}</div>
  </div>`;
  mount.querySelector('#project-detail-root').addEventListener('click', handleClick);
  mount.querySelector('#project-detail-root').addEventListener('change', handleChange);
  mount.querySelector('#project-detail-root').addEventListener('submit', handleSubmit);
  mount.querySelector('#project-detail-root').addEventListener('dragstart', (e) => {
    const card = e.target.closest('[data-drag-task]');
    if (card) e.dataTransfer.setData('text/plain', card.dataset.dragTask);
  });
  mount.querySelector('#project-detail-root').addEventListener('dragover', (e) => {
    if (e.target.closest('[data-drop-status]')) e.preventDefault();
  });
  mount.querySelector('#project-detail-root').addEventListener('drop', handleDrop);
  await load(id);
  pollTimer = setInterval(() => { if (document.visibilityState === 'visible') load(id, true); }, 12000);
  return { cleanup: cleanupProjectDetail };
}

export function cleanupProjectDetail() {
  clearInterval(pollTimer); pollTimer = null;
}

async function load(id, silent = false) {
  const root = document.querySelector('#project-detail-root');
  if (!root) return;
  try {
    const data = await api.get(`/projects/${id}`);
    projectData = data?.project || data;
    const p = projectData;
    const tasks = Array.isArray(p.tasks) ? p.tasks : [];
    const deps = Array.isArray(p.task_dependencies) ? p.task_dependencies : [];
    const attachments = Array.isArray(p.attachments) ? p.attachments : [];
    const logs = Array.isArray(p.activity_logs) ? p.activity_logs : [];

    root.innerHTML = `<div class="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">
      <div><div class="d-flex align-items-center gap-2"><a href="#/projects" class="text-decoration-none small text-muted">${icon('arrow-left')} Projects</a></div>
        <h4 class="fw-bold mb-1 mt-1">${esc(p.name)}</h4>
        <div class="d-flex flex-wrap align-items-center gap-2">${statusBadge(p.status)} ${statusBadge(p.priority, '')}
          <span class="small text-muted">${esc(p.project_code || `Project #${p.id}`)} · ${formatDate(p.deadline)}</span></div></div>
      <div class="d-flex flex-wrap gap-1">
        ${p.status === 'DRAFT' || p.status === 'PLANNING' ? `<button class="btn btn-sm btn-outline-info" data-cmd="plan">${icon('magic')} Generate Plan</button>
          <button class="btn btn-sm btn-outline-success" data-cmd="start">Start Project</button>` : ''}
        ${p.status === 'REVIEW' ? `<button class="btn btn-sm btn-success" data-cmd="approve">${icon('check2-circle')} Approve Delivery</button>
          <button class="btn btn-sm btn-outline-danger" data-cmd="reject">Request Changes</button>` : ''}
        <button class="btn btn-sm btn-primary" data-cmd="new-task">${icon('plus-lg')} Add Task</button>
        <button class="btn btn-sm btn-outline-secondary" data-cmd="edit">Edit</button>
        <button class="btn btn-sm btn-outline-danger" data-cmd="delete">${icon('trash')}</button>
      </div>
    </div>

    <ul class="nav nav-tabs mb-3">
      ${[['board', 'Kanban Board'], ['overview', 'Overview & Plan'], ['timeline', 'Timeline'], ['report', 'CEO Report'], ['files', `Attachments (${attachments.length})`], ['activity', 'Activity']].map(([k, label]) =>
        `<li class="nav-item"><button class="nav-link ${currentTab === k ? 'active fw-semibold' : ''}" data-tab="${k}">${label}</button></li>`).join('')}
    </ul>
    <div id="project-tab-body">${renderTab(currentTab, p, tasks, deps, attachments, logs)}</div>`;
    if (!silent) document.title = `${p.name} · AI Virtual Office`;
  } catch (err) {
    root.innerHTML = `<div class="alert alert-danger">${esc(err.message)} <a href="#/projects" class="btn btn-sm btn-outline-danger ms-2">Back</a></div>`;
  }
}

function renderTab(tab, p, tasks, deps, attachments, logs) {
  if (tab === 'board') return boardHtml(p, tasks);
  if (tab === 'overview') return overviewHtml(p, tasks, deps);
  if (tab === 'timeline') return timelineHtml(tasks, p);
  if (tab === 'report') return reportHtml(p);
  if (tab === 'files') return filesHtml(p, attachments);
  return activityHtml(logs);
}

function boardHtml(p, tasks) {
  return `<div class="d-flex flex-wrap gap-2 mb-3 small text-muted">
    <span>${icon('list-task')} ${tasks.length} tasks</span>
    <span>${icon('check2-circle')} ${tasks.filter((t) => ['COMPLETED', 'APPROVED'].includes(t.status)).length} completed</span>
    <span>${icon('link-45deg')} ${(p.dependencies || []).length || 0} dependencies</span>
  </div>
  <div class="aio-board d-flex gap-2 overflow-auto pb-2">
    ${BOARD_COLUMNS.map((col) => {
      const items = tasks.filter((t) => col.statuses.includes(String(t.status || '').toUpperCase()));
      return `<div class="aio-board-col flex-shrink-0" data-drop-status="${col.fallback}">
        <div class="aio-board-head d-flex justify-content-between align-items-center">
          <span><i class="bi bi-circle-fill text-${col.tone}" style="font-size:.55rem"></i> ${col.label}</span>
          <span class="badge bg-light text-dark">${items.length}</span>
        </div>
        <div class="aio-board-list">${items.length ? items.map((t) => `<div class="card border-0 shadow-sm mb-2 aio-task-card" draggable="true" data-drag-task="${t.id}">
          <div class="card-body p-2 small">
            <div class="d-flex justify-content-between gap-1 mb-1"><a href="#/tasks?focus=${t.id}" class="fw-semibold text-decoration-none" data-task-open="${t.id}">#${t.id} ${esc(t.title)}</a></div>
            <div class="d-flex flex-wrap gap-1 mb-2">${statusBadge(t.status)} ${statusBadge(t.priority, '')}
              ${(t.dependencies || []).length ? `<span class="badge bg-light text-dark border" title="Dependencies">${icon('link-45deg')} ${(t.dependencies || []).length}</span>` : ''}</div>
            ${t.assigned_agent ? `<div class="d-flex align-items-center gap-1 text-muted mb-2">${avatarBubble(t.assigned_agent.name, t.assigned_agent.department?.color || '#6366f1', 20)}
              <span class="text-truncate">${esc(t.assigned_agent.name)}</span></div>` : '<div class="text-muted mb-2">Unassigned</div>'}
            ${progressBar(t.progress || 0, col.tone, 5)}
            <div class="d-flex flex-wrap gap-1 mt-2">
              <button class="btn btn-xs btn-outline-primary" data-task-open="${t.id}">Details</button>
              ${t.status === 'REVIEW' ? `<button class="btn btn-xs btn-outline-success" data-task-cmd="approve" data-id="${t.id}">Approve</button>
                <button class="btn btn-xs btn-outline-danger" data-task-cmd="reject" data-id="${t.id}">Rework</button>` : ''}
              ${['FAILED', 'BLOCKED'].includes(t.status) ? `<button class="btn btn-xs btn-outline-warning" data-task-cmd="retry" data-id="${t.id}">Retry</button>` : ''}
              ${!['COMPLETED', 'CANCELLED', 'FAILED'].includes(String(t.status)) ? `<button class="btn btn-xs btn-outline-secondary" data-task-cmd="cancel" data-id="${t.id}">Cancel</button>` : ''}
            </div>
          </div></div>`).join('') : '<div class="text-center text-muted py-4 small">Drop tasks here</div>'}
        </div></div>`;
    }).join('')}
  </div>`;
}

function overviewHtml(p, tasks, deps) {
  const plan = p.plan || {};
  const planTasks = Array.isArray(plan.tasks) ? plan.tasks : [];
  return `<div class="row g-3">
    <div class="col-lg-6"><div class="card border-0 shadow-sm h-100"><div class="card-body">
      <h6 class="fw-bold">Project Details</h6>
      <div class="small mb-2"><strong>Objective:</strong> ${esc(p.objective || '—')}</div>
      <div class="small mb-2"><strong>Manager:</strong> ${esc(p.assigned_manager?.name || 'Unassigned')}</div>
      <div class="small mb-2"><strong>Classification:</strong> ${esc(p.data_classification || 'internal')} · Cloud: ${p.allow_cloud ? 'Allowed' : 'Blocked'}</div>
      <div class="small mb-2"><strong>Deadline:</strong> ${formatDate(p.deadline)} · <strong>Started:</strong> ${formatDate(p.start_date)}</div>
      <div class="small"><strong>Progress:</strong> ${progressBar(p.progress || 0)}</div>
      ${p.description ? `<div class="mt-3"><h6 class="fw-semibold">Description</h6><div class="aio-markdown small">${safeMarkdown(p.description)}</div></div>` : ''}
    </div></div></div>
    <div class="col-lg-6"><div class="card border-0 shadow-sm h-100"><div class="card-body">
      <h6 class="fw-bold">AI Manager Plan</h6>
      ${planTasks.length ? `<p class="small text-muted">${esc(plan.plan_summary || '')}</p>
        <ol class="small">${planTasks.map((t) => `<li class="mb-1"><strong>${esc(t.title || '')}</strong> <span class="text-muted">(${esc(t.suggested_department || t.priority || '')})</span></li>`).join('')}</ol>`
        : emptyState('No plan generated', 'Click "Generate Plan" to have the AI Manager decompose this project into tasks.', 'bi-magic')}
      ${Array.isArray(deps) && deps.length ? `<div class="small mt-3"><strong>Dependencies (${deps.length}):</strong> ${deps.map((d) => `#${d.task_id} ← #${d.depends_on_task_id}`).join(', ')}</div>` : ''}
    </div></div></div>
  </div>`;
}

function timelineHtml(tasks, p) {
  const start = new Date(p.start_date || p.created_at || Date.now()).getTime();
  const end = new Date(p.deadline || Date.now() + 86400000 * 14).getTime();
  const span = Math.max(86400000, end - start);
  const pct = (v) => Math.max(0, Math.min(100, ((new Date(v).getTime() - start) / span) * 100));
  return `<div class="card border-0 shadow-sm"><div class="card-body">
    <h6 class="fw-bold mb-3">Execution Timeline</h6>
    ${tasks.length ? tasks.map((t) => `<div class="row align-items-center g-2 mb-2 small">
      <div class="col-md-4 text-truncate"><a href="#/tasks?focus=${t.id}">#${t.id} ${esc(t.title)}</a></div>
      <div class="col-md-8"><div class="position-relative bg-light rounded" style="height:22px">
        <div class="position-absolute top-0 bottom-0 rounded bg-primary bg-opacity-75" style="left:${pct(t.started_at || t.created_at)}%;width:${Math.max(4, pct(t.completed_at || t.deadline || Date.now()) - pct(t.started_at || t.created_at))}%"></div>
      </div></div></div>`).join('') : emptyState('No tasks for timeline', '', 'bi-calendar-range')}
  </div></div>`;
}

function reportHtml(p) {
  return `<div class="card border-0 shadow-sm"><div class="card-body">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h6 class="fw-bold mb-0">Final CEO Report</h6>
      ${p.final_report ? `<button class="btn btn-sm btn-outline-primary" data-report-download="${p.id}">${icon('download')} Download Report (.md)</button>` : ''}
    </div>
    ${p.final_report ? `<div class="aio-markdown">${safeMarkdown(p.final_report)}</div>` : emptyState('No final report yet', 'The AI Manager compiles a report after all tasks complete.', 'bi-file-earmark-text')}
    ${p.deliverables?.length ? `<h6 class="fw-semibold mt-4">Project Deliverables</h6>
      <ul class="small">${(Array.isArray(p.deliverables) ? p.deliverables : []).map((d) => `<li>${esc(typeof d === 'string' ? d : (d.name || d.path || 'Deliverable'))}</li>`).join('')}</ul>` : ''}
  </div></div>`;
}

function filesHtml(p, attachments) {
  return `<div class="card border-0 shadow-sm mb-3"><div class="card-body">
    <h6 class="fw-bold mb-3">Upload Attachment</h6>
    <form id="attachment-form" class="d-flex flex-wrap gap-2 align-items-center">
      <input type="file" class="form-control form-control-sm" name="file" style="max-width:340px" required>
      <button class="btn btn-sm btn-primary" type="submit">${icon('upload')} Upload</button>
    </form>
  </div></div>
  <div class="card border-0 shadow-sm"><div class="card-body">
    <h6 class="fw-bold mb-3">Files (${attachments.length})</h6>
    ${attachments.length ? `<div class="list-group list-group-flush">${attachments.map((a) => `<div class="list-group-item d-flex justify-content-between align-items-center px-0">
      <div class="small"><i class="bi bi-paperclip me-2"></i>${esc(a.original_name || a.file_name || 'File')}
        <span class="text-muted">· ${formatBytes(a.size)} · ${formatRelative(a.created_at)}</span></div>
      <button class="btn btn-sm btn-outline-primary" data-attachment-download="${a.id}">${icon('download')} Download</button>
    </div>`).join('')}</div>` : emptyState('No attachments', 'Upload project documents for agents to reference.', 'bi-folder-plus')}
  </div></div>`;
}

function activityHtml(logs) {
  return `<div class="card border-0 shadow-sm"><div class="card-body">
    <h6 class="fw-bold mb-3">Activity Log</h6>
    ${logs.length ? `<div class="aio-timeline">${logs.slice(0, 50).map((l) => `<div class="aio-timeline-item">
      <div>${esc(l.description || l.event)}</div><div class="small text-muted">${formatRelative(l.created_at)}</div></div>`).join('')}</div>`
      : emptyState('No logged activity', '', 'bi-clock-history')}
  </div></div>`;
}

async function handleClick(e) {
  const tabBtn = e.target.closest('[data-tab]');
  if (tabBtn) { currentTab = tabBtn.dataset.tab; load(projectData.id); return; }
  const cmd = e.target.closest('[data-cmd]');
  if (cmd && projectData) {
    const id = projectData.id;
    const action = cmd.dataset.cmd;
    if (action === 'new-task') {
      openTaskCreateModal(id, projectData.tasks || [], () => load(id));
    } else if (action === 'edit') {
      openProjectModal(projectData, () => load(id));
    } else if (action === 'delete') {
      const ok = await confirmDialog({ title: 'Delete project?', message: `Delete "${projectData.name}" and all its tasks? Type the project name to confirm.`, confirmText: 'Delete project', requireText: projectData.name });
      if (!ok) return;
      try { await api.delete(`/projects/${id}`, { confirm: true }); toast('Project deleted', 'success'); window.location.hash = '#/projects'; }
      catch (err) { showError(err, 'Delete project'); }
    } else {
      cmd.disabled = true;
      try {
        if (action === 'plan') await api.post(`/projects/${id}/plan`, {});
        else if (action === 'start') await api.post(`/projects/${id}/start`, {});
        else if (action === 'approve') await api.post(`/projects/${id}/approve`, { approved: true });
        else if (action === 'reject') {
          const feedback = prompt('What should be changed before final delivery?');
          if (!feedback) { cmd.disabled = false; return; }
          await api.post(`/projects/${id}/approve`, { approved: false, feedback, notes: feedback });
        }
        toast(`${action} applied`, 'success');
        load(id);
      } catch (err) { showError(err, action); cmd.disabled = false; }
    }
    return;
  }
  const openBtn = e.target.closest('[data-task-open]');
  if (openBtn) { e.preventDefault(); openTaskDetail(Number(openBtn.dataset.taskOpen), () => load(projectData.id)); return; }
  const taskCmd = e.target.closest('[data-task-cmd]');
  if (taskCmd) {
    const tid = taskCmd.dataset.id;
    const action = taskCmd.dataset.taskCmd;
    if (action === 'reject') { openTaskDetail(Number(tid), () => load(projectData.id)); return; }
    try {
      if (action === 'approve') await api.post(`/tasks/${tid}/approve`, {});
      else if (action === 'retry') await api.post(`/tasks/${tid}/retry`, {});
      else if (action === 'cancel') await api.post(`/tasks/${tid}/cancel`, {});
      toast(`Task ${action} applied`, 'success');
      load(projectData.id);
    } catch (err) { showError(err, `Task ${action}`); }
    return;
  }
  const repDl = e.target.closest('[data-report-download]');
  if (repDl && projectData) {
    try { await api.download(`/api/projects/${projectData.id}/report/download`, `${projectData.project_code || 'project'}-final-report.md`); toast('Report download started', 'success'); }
    catch (err) { showError(err, 'Download report'); }
    return;
  }
  const dl = e.target.closest('[data-attachment-download]');
  if (dl && projectData) {
    try { await api.download(`/api/projects/${projectData.id}/attachments/${dl.dataset.attachmentDownload}/download`); toast('Download started', 'success'); }
    catch (err) { showError(err, 'Download'); }
  }
}

async function handleChange(e) {
  if (e.target.id === 'attachment-form' || !e.target.closest('#attachment-form')) return;
}

async function handleSubmit(e) {
  if (e.target.id !== 'attachment-form' || !projectData) return;
  e.preventDefault();
  const file = e.target.querySelector('[name="file"]')?.files?.[0];
  if (!file) return;
  const fd = new FormData();
  fd.append('file', file);
  try { await api.post(`/projects/${projectData.id}/attachments`, fd); toast('Attachment uploaded', 'success'); load(projectData.id); }
  catch (err) { showError(err, 'Upload'); }
}

async function handleDrop(e) {
  const col = e.target.closest('[data-drop-status]');
  if (!col || !projectData) return;
  e.preventDefault();
  const taskId = e.dataTransfer.getData('text/plain');
  const status = col.dataset.dropStatus;
  if (!taskId) return;
  try {
    await api.patch(`/tasks/${taskId}`, { status });
    toast(`Task #${taskId} → ${status}`, 'success');
    load(projectData.id);
  } catch (err) { showError(err, `Cannot move task to ${status}`); }
}

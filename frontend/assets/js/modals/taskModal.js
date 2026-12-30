import { api } from '../api.js';
import { modal, toast, showError, confirmDialog, esc, safeMarkdown, statusBadge, formatDate, formatRelative, formatBytes, progressBar, emptyState, formGroup, renderFieldErrors, withButtonLoading, downloadDeliverable } from '../ui.js';
import { isCeo } from '../store.js';
import { titleCase } from '../utils.js';

const TERMINAL = ['COMPLETED', 'CANCELLED', 'FAILED'];

export async function openTaskDetail(id, onUpdated = () => {}) {
  let data;
  try { data = await api.get(`/tasks/${id}`); }
  catch (err) { showError(err, 'Task detail'); return; }
  const task = data?.task || data;
  const employees = await api.get('/employees').catch(() => []);
  const empList = Array.isArray(employees) ? employees : (employees?.data || []);

  const [history, tools] = await Promise.all([
    api.get(`/tasks/${id}/history`).catch(() => []),
    api.list('/tool-executions', { task_id: id }).catch(() => ({ items: [] })),
  ]);
  const hist = Array.isArray(history) ? history : (history?.data || history?.transitions || []);
  const toolList = Array.isArray(tools) ? tools : (tools.items || tools.data || []);

  const deliverables = Array.isArray(task.deliverables) ? task.deliverables : [];
  const isTerminal = TERMINAL.includes(String(task.status || '').toUpperCase());

  const body = `<div class="task-detail">
    <div class="d-flex flex-wrap align-items-center gap-2 mb-3">
      ${statusBadge(task.status)} ${statusBadge(task.priority, '')} ${statusBadge(task.complexity, '')}
      <span class="text-muted small">${esc(task.task_code || `Task #${task.id}`)}</span>
      <span class="ms-auto small text-muted">${task.progress ? progressBar(task.progress, 'primary', 7).replace('<div class="progress"', '<div class="progress d-inline-block align-middle" style="width:110px"') : ''}</span>
    </div>
    <div class="row g-3">
      <div class="col-lg-8">
        <h6 class="fw-bold">${esc(task.title || '')}</h6>
        <div class="small mb-3">${esc(task.description || 'No description')}</div>
        ${task.instructions ? `<div class="mb-3"><div class="small fw-semibold text-muted">Instructions</div><div class="small bg-light p-2 rounded">${esc(task.instructions)}</div></div>` : ''}
        ${task.deliverable_spec ? `<div class="mb-3"><div class="small fw-semibold text-muted">Deliverable specification</div><div class="small">${esc(task.deliverable_spec)}</div></div>` : ''}
        ${task.result_summary ? `<div class="mb-3"><div class="small fw-semibold text-muted">Result summary</div><div class="aio-markdown">${safeMarkdown(task.result_summary)}</div></div>` : ''}
        ${task.review_notes ? `<div class="alert alert-warning py-2 small mb-3"><strong>Review notes:</strong> ${esc(task.review_notes)}</div>` : ''}
        ${task.error_message ? `<div class="alert alert-danger py-2 small mb-3"><strong>Error:</strong> ${esc(task.error_message)}</div>` : ''}
        <h6 class="fw-semibold mt-3">Deliverables (${deliverables.length})</h6>
        ${deliverables.length ? deliverables.map((d, idx) => {
          const name = typeof d === 'string' ? `Deliverable ${idx + 1}` : (d.name || `Deliverable ${idx + 1}`);
          const content = typeof d === 'string' ? d : (d.content || d.preview || '');
          const isMd = /\.md$/i.test(name || '') || !(d && d.type && /csv|json|xlsx|html/i.test(d.type));
          return `<div class="border rounded p-3 mb-2">
            <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
              <div class="small fw-semibold text-truncate">${icon('file-earmark-text')} ${esc(name)}
                ${d.size ? `<span class="text-muted fw-normal">· ${formatBytes(d.size)}</span>` : ''}</div>
              <button class="btn btn-sm btn-outline-primary flex-shrink-0" data-download="${idx}">${icon('download')} Download</button>
            </div>
            ${content ? `<div class="aio-markdown small" style="max-height:260px;overflow:auto">${isMd ? safeMarkdown(String(content).slice(0, 12000)) : `<pre class="mb-0">${esc(String(content).slice(0, 12000))}</pre>`}</div>` : '<div class="small text-muted">Content available via download.</div>'}
          </div>`;
        }).join('') : emptyState('No deliverables yet', 'Files appear when the assigned employee completes the task.', 'bi-file-earmark-arrow-down')}
      </div>
      <div class="col-lg-4">
        <div class="border rounded p-3 mb-3 small">
          <div class="fw-semibold mb-2">Assignment</div>
          <div class="mb-2"><span class="text-muted">Assigned:</span> <strong>${esc(task.assigned_agent?.name || 'Unassigned')}</strong></div>
          <div class="mb-2"><span class="text-muted">Project:</span> ${task.project ? `<a href="#/projects/${task.project_id}">${esc(task.project.name || '#' + task.project_id)}</a>` : `Project #${task.project_id}`}</div>
          <div class="mb-2"><span class="text-muted">Deadline:</span> ${formatDate(task.deadline)}</div>
          <div><span class="text-muted">Dependencies:</span> ${(task.dependencies || []).map((dep) => `<span class="badge bg-light text-dark border">#${dep.id ?? dep.task_id ?? dep}</span>`).join(' ') || 'None'}</div>
          <div class="mt-3">
            <label class="form-label small">${task.assigned_agent_id ? 'Reassign to' : 'Assign to'}</label>
            <select class="form-select form-select-sm" id="task-assign-select">
              <option value="">Select employee…</option>
              ${empList.map((e) => `<option value="${e.id}" ${String(e.id) === String(task.assigned_agent_id) ? 'selected' : ''}>${esc(e.name)} · ${esc(e.designation || '')}</option>`).join('')}
            </select>
            <button class="btn btn-sm btn-outline-primary w-100 mt-2" data-action="assign">${task.assigned_agent_id ? 'Reassign' : 'Assign'}</button>
          </div>
        </div>
        <div class="border rounded p-3 small">
          <div class="fw-semibold mb-2">Controls</div>
          <div class="d-grid gap-2">
            ${String(task.status) === 'REVIEW' && isCeo() ? `<button class="btn btn-sm btn-success" data-action="approve">${icon('check2-circle')} Approve delivery</button>
              <button class="btn btn-sm btn-danger" data-action="reject">${icon('x-circle')} Request rework</button>` : ''}
            ${['FAILED', 'BLOCKED', 'CANCELLED'].includes(String(task.status)) ? `<button class="btn btn-sm btn-outline-warning" data-action="retry">${icon('arrow-counterclockwise')} Retry task</button>` : ''}
            ${!isTerminal ? `<button class="btn btn-sm btn-outline-danger" data-action="cancel">${icon('slash-circle')} Cancel task</button>` : ''}
          </div>
        </div>
      </div>
    </div>

    <div class="row g-3 mt-1">
      <div class="col-md-6"><h6 class="fw-semibold">Status History</h6>
        ${hist.length ? `<div class="aio-timeline small">${hist.map((h) => `<div class="aio-timeline-item">
          <strong>${esc(h.from_status || '—')} → ${esc(h.to_status || h.status || '—')}</strong>
          ${h.note ? `<div class="text-muted">${esc(h.note)}</div>` : ''}
          <div class="text-muted">${formatRelative(h.created_at)}</div></div>`).join('')}</div>`
          : emptyState('No history', '', 'bi-clock-history')}
      </div>
      <div class="col-md-6"><h6 class="fw-semibold">Tool Executions</h6>
        ${toolList.length ? `<div class="small">${toolList.slice(0, 12).map((t) => `<div class="d-flex justify-content-between border-bottom py-1">
          <span>${esc(t.tool_name)}</span><span>${statusBadge(t.status)} <span class="text-muted">${t.duration_ms ? t.duration_ms + 'ms' : ''}</span></span></div>`).join('')}</div>`
          : emptyState('No tool executions', '', 'bi-terminal')}
      </div>
    </div>
  </div>`;

  const m = modal({
    title: `Task #${task.id} · ${task.title || ''}`,
    size: 'xl',
    body,
    footer: `<button class="btn btn-light" data-bs-dismiss="modal">Close</button>`,
    onMount(el, { close }) {
      el.querySelectorAll('[data-download]').forEach((btn) => btn.addEventListener('click', () => {
        downloadDeliverable(task.id, Number(btn.dataset.download), deliverables[Number(btn.dataset.download)]?.name || `task-${task.id}-deliverable`);
      }));
      el.querySelector('[data-action="assign"]')?.addEventListener('click', async (btn) => {
        const agentId = el.querySelector('#task-assign-select').value;
        if (!agentId) { toast('Choose an employee first', 'warning'); return; }
        const url = task.assigned_agent_id ? `/tasks/${task.id}/reassign` : `/tasks/${task.id}/assign`;
        const payload = task.assigned_agent_id ? { agent_id: Number(agentId) } : { agent_id: Number(agentId) };
        try { await api.post(url, payload); toast('Assignment updated', 'success'); close(); onUpdated(); }
        catch (err) { showError(err, 'Assignment'); }
      });
      el.querySelector('[data-action="approve"]')?.addEventListener('click', async () => {
        const ok = await confirmDialog({ title: 'Approve this delivery?', message: `Approve deliverables for "${task.title}"?`, confirmText: 'Approve', danger: false });
        if (!ok) return;
        try { await api.post(`/tasks/${task.id}/approve`, {}); toast('Task approved', 'success'); close(); onUpdated(); }
        catch (err) { showError(err, 'Approve task'); }
      });
      el.querySelector('[data-action="reject"]')?.addEventListener('click', () => openReworkDialog(task, onUpdated, close));
      el.querySelector('[data-action="retry"]')?.addEventListener('click', async () => {
        try { await api.post(`/tasks/${task.id}/retry`, {}); toast('Task queued for retry', 'success'); close(); onUpdated(); }
        catch (err) { showError(err, 'Retry task'); }
      });
      el.querySelector('[data-action="cancel"]')?.addEventListener('click', async () => {
        const ok = await confirmDialog({ title: 'Cancel task?', message: `Cancel "${task.title}"?`, confirmText: 'Cancel task' });
        if (!ok) return;
        try { await api.post(`/tasks/${task.id}/cancel`, {}); toast('Task cancelled', 'warning'); close(); onUpdated(); }
        catch (err) { showError(err, 'Cancel task'); }
      });
    },
  });
  return m;
}

function openReworkDialog(task, onUpdated, parentClose) {
  modal({
    title: `Request rework · ${task.title || '#' + task.id}`,
    size: 'sm',
    body: `<form id="rework-form">
      ${formGroup('Feedback for the employee', 'feedback', '<textarea class="form-control" name="feedback" rows="4" required placeholder="Explain what needs to change…"></textarea>', { required: true })}
    </form>`,
    footer: `<button class="btn btn-light" data-bs-dismiss="modal">Cancel</button><button class="btn btn-danger" id="rework-submit">Send back for rework</button>`,
    onMount(el, { close }) {
      el.querySelector('#rework-submit').addEventListener('click', async (btn) => {
        const feedback = el.querySelector('[name="feedback"]').value.trim();
        if (!feedback) { toast('Feedback is required', 'warning'); return; }
        await withButtonLoading(btn, async () => {
          try { await api.post(`/tasks/${task.id}/reject`, { feedback, notes: feedback }); toast('Sent back for rework', 'warning'); close(); parentClose(); onUpdated(); }
          catch (err) { showError(err, 'Rework'); }
        }, 'Sending…');
      });
    },
  });
}

export async function openTaskCreateModal(projectId = null, existingTasks = [], onSaved = () => {}) {
  const employees = await api.get('/employees').catch(() => []);
  const empList = Array.isArray(employees) ? employees : (employees?.data || []);
  const body = `<form id="task-create-form" novalidate>
    <div class="row g-3">
      <div class="col-12">${formGroup('Title', 'title', '<input class="form-control" name="title" required>', { required: true })}</div>
      <div class="col-12">${formGroup('Description', 'description', '<textarea class="form-control" name="description" rows="2"></textarea>')}</div>
      <div class="col-12">${formGroup('Instructions', 'instructions', '<textarea class="form-control" name="instructions" rows="2"></textarea>')}</div>
      <div class="col-12">${formGroup('Deliverable specification', 'deliverable_spec', '<input class="form-control" name="deliverable_spec" placeholder="e.g. Markdown report with findings">')}</div>
      <div class="col-md-4">${formGroup('Priority', 'priority', `<select class="form-select" name="priority">${['low', 'medium', 'high', 'urgent'].map((v) => `<option ${v === 'medium' ? 'selected' : ''}>${v}</option>`).join('')}</select>`)}</div>
      <div class="col-md-4">${formGroup('Complexity', 'complexity', `<select class="form-select" name="complexity">${['low', 'medium', 'high'].map((v) => `<option ${v === 'medium' ? 'selected' : ''}>${v}</option>`).join('')}</select>`)}</div>
      <div class="col-md-4">${formGroup('Deadline', 'deadline', '<input type="datetime-local" class="form-control" name="deadline">')}</div>
      <div class="col-md-6">${formGroup('Assign employee', 'assigned_agent_id', `<select class="form-select" name="assigned_agent_id"><option value="">Unassigned</option>${empList.map((e) => `<option value="${e.id}">${esc(e.name)} · ${esc(e.designation || '')}</option>`).join('')}</select>`)}</div>
      <div class="col-md-6">${formGroup('Depends on tasks', 'dependencies[]', `<select class="form-select" name="dependencies[]" multiple size="3">${existingTasks.map((t) => `<option value="${t.id}">#${t.id} ${esc(t.title)}</option>`).join('')}</select>`, { hint: 'Hold Ctrl/Cmd to select multiple' })}</div>
      <div class="col-12"><label class="form-check"><input class="form-check-input" type="checkbox" name="approval_required" checked>
        <span class="form-check-label small">Require CEO approval on delivery</span></label></div>
    </div>
    <div id="task-create-error" class="alert alert-danger small mt-3 d-none"></div>
  </form>`;

  modal({
    title: 'Create Task',
    size: 'lg',
    body,
    footer: `<button class="btn btn-light" data-bs-dismiss="modal">Cancel</button><button class="btn btn-primary" id="task-create-save">Create task</button>`,
    onMount(el, { close }) {
      const form = el.querySelector('#task-create-form');
      el.querySelector('#task-create-save').addEventListener('click', async (btn) => {
        const data = Object.fromEntries(new FormData(form).entries());
        if (!data.title?.trim()) { toast('Title is required', 'warning'); return; }
        if (projectId) data.project_id = Number(projectId);
        if (data.assigned_agent_id) data.assigned_agent_id = Number(data.assigned_agent_id);
        data.approval_required = !!data.approval_required;
        await withButtonLoading(btn, async () => {
          try { await api.post('/tasks', data); toast('Task created', 'success'); close(); onSaved(); }
          catch (err) { renderFieldErrors(form, err); if (!err.errors) showError(err, 'Create task'); }
        }, 'Creating…');
      });
    },
  });
}

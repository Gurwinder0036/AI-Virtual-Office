import { api } from '../api.js';
import { modal, toast, showError, formGroup, renderFieldErrors, withButtonLoading, esc } from '../ui.js';

export async function openProjectModal(project = null, onSaved = () => {}) {
  const employees = await api.get('/employees').catch(() => []);
  const empList = Array.isArray(employees) ? employees : (employees?.data || []);
  const aiManager = empList.find((e) => e.designation?.toLowerCase() === 'ai manager' || e.name?.toLowerCase().includes('manager'));
  const isEdit = !!project?.id;
  const managerId = project?.assigned_manager_id ?? (isEdit ? '' : aiManager?.id ?? '');

  const body = `<form id="project-form" novalidate>
    <div class="row g-3">
      <div class="col-md-8">${formGroup('Project name', 'name', `<input class="form-control" name="name" required value="${esc(project?.name || '')}">`, { required: true })}</div>
      <div class="col-md-4">${formGroup('Priority', 'priority', `<select class="form-select" name="priority">${['low', 'medium', 'high', 'urgent'].map((p) => `<option ${p === (project?.priority || 'medium') ? 'selected' : ''}>${p}</option>`).join('')}</select>`)}</div>
      <div class="col-12">${formGroup('Description', 'description', `<textarea class="form-control" name="description" rows="3">${esc(project?.description || '')}</textarea>`)}</div>
      <div class="col-12">${formGroup('Objective', 'objective', `<textarea class="form-control" name="objective" rows="2" placeholder="What should this project achieve?">${esc(project?.objective || '')}</textarea>`)}</div>
      <div class="col-md-6">${formGroup('AI Manager', 'assigned_manager_id', `<select class="form-select" name="assigned_manager_id">
        <option value="">No manager</option>
        ${empList.map((e) => `<option value="${e.id}" ${String(e.id) === String(managerId) ? 'selected' : ''}>${esc(e.name)} · ${esc(e.designation || '')}</option>`).join('')}
      </select>`)}</div>
      <div class="col-md-6">${formGroup('Deadline', 'deadline', `<input type="datetime-local" class="form-control" name="deadline" value="${esc((project?.deadline || '').slice(0, 16))}">`)}</div>
      <div class="col-md-4">${formGroup('Data classification', 'data_classification', `<select class="form-select" name="data_classification">
        ${['public', 'internal', 'confidential'].map((c) => `<option ${c === (project?.data_classification || 'internal') ? 'selected' : ''}>${c}</option>`).join('')}
      </select>`)}</div>
      <div class="col-md-8 d-flex flex-wrap align-items-end gap-3 pb-3">
        <label class="form-check"><input class="form-check-input" type="checkbox" name="requires_approval" ${project?.requires_approval !== false ? 'checked' : ''}>
          <span class="form-check-label small">Require delivery approval</span></label>
        <label class="form-check"><input class="form-check-input" type="checkbox" name="allow_cloud" ${project?.allow_cloud ? 'checked' : ''}>
          <span class="form-check-label small">Allow cloud models</span></label>
        <label class="form-check"><input class="form-check-input" type="checkbox" name="allow_confidential_cloud" ${project?.allow_confidential_cloud ? 'checked' : ''}>
          <span class="form-check-label small">Allow confidential → cloud</span></label>
        ${!isEdit ? `<label class="form-check"><input class="form-check-input" type="checkbox" name="auto_plan" checked>
          <span class="form-check-label small fw-semibold text-primary">Auto-plan with AI Manager</span></label>` : ''}
      </div>
    </div>
    <div id="project-form-error" class="alert alert-danger small mt-2 d-none"></div>
  </form>`;

  modal({
    title: isEdit ? `Edit ${project.name}` : 'Create Project',
    size: 'lg',
    body,
    footer: `<button class="btn btn-light" data-bs-dismiss="modal">Cancel</button>
      <button class="btn btn-primary" id="project-save">${isEdit ? 'Save changes' : 'Create project'}</button>`,
    onMount(el, { close }) {
      const form = el.querySelector('#project-form');
      el.querySelector('#project-save').addEventListener('click', async (btn) => {
        const data = Object.fromEntries(new FormData(form).entries());
        if (!data.name?.trim()) { toast('Project name is required', 'warning'); return; }
        if (data.assigned_manager_id) data.assigned_manager_id = Number(data.assigned_manager_id);
        for (const k of ['requires_approval', 'allow_cloud', 'allow_confidential_cloud', 'auto_plan']) data[k] = !!data[k];
        await withButtonLoading(btn, async () => {
          try {
            if (isEdit) await api.put(`/projects/${project.id}`, data);
            else {
              const created = await api.post('/projects', data);
              toast(data.auto_plan ? 'Project created — AI Manager planning started' : 'Project created', 'success');
              close();
              if (created?.id) window.location.hash = `#/projects/${created.id}`;
              else onSaved();
              return;
            }
            toast('Project updated', 'success');
            close();
            onSaved();
          } catch (err) {
            const errBox = el.querySelector('#project-form-error');
            if (err.errors) renderFieldErrors(form, err);
            else { errBox.textContent = err.message; errBox.classList.remove('d-none'); }
          }
        }, 'Saving…');
      });
    },
  });
}

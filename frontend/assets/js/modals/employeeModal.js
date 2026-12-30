import { api } from '../api.js';
import { modal, toast, showError, renderFieldErrors, formGroup, jsonTextarea, withButtonLoading, esc } from '../ui.js';

const TOOL_LABELS = {
  web_research: 'Web Research', document_read: 'Document Read', extract_information: 'Extract Info',
  report_create: 'Create Report', file_read: 'File Read', file_write: 'File Write', file_edit: 'File Edit',
  code_execute: 'Code Execute', test_execute: 'Test Execute', git_operations: 'Git Operations',
  design_brief: 'Design Brief', asset_organize: 'Asset Organize', ui_specification: 'UI Specification',
  csv_excel_process: 'CSV / Excel', documentation: 'Documentation', reporting: 'Reporting',
};

const FALLBACK_GROUPS = {
  Research: ['web_research', 'document_read', 'extract_information'],
  Development: ['code_execute', 'test_execute', 'git_operations', 'file_read', 'file_write', 'file_edit'],
  Design: ['design_brief', 'ui_specification', 'asset_organize'],
  'Data & Reporting': ['csv_excel_process', 'report_create', 'reporting', 'documentation'],
};

export async function loadToolCatalog() {
  try {
    const res = await api.get('/employees/tool-catalog');
    const items = Array.isArray(res) ? res : (res?.data || res?.tools || []);
    if (Array.isArray(items) && items.length) {
      const groups = {};
      for (const t of items) {
        const name = typeof t === 'string' ? t : (t.name || t.tool_name || t.slug);
        if (!name) continue;
        const group = t.group || 'Other';
        (groups[group] ||= []).push({ name, label: t.label || TOOL_LABELS[name] || name, risk: t.risk || 'low' });
      }
      return groups;
    }
  } catch { /* fallback below */ }
  const groups = {};
  for (const [group, names] of Object.entries(FALLBACK_GROUPS)) {
    groups[group] = names.map((name) => ({ name, label: TOOL_LABELS[name] || name, risk: 'low' }));
  }
  return groups;
}

function toSkillList(emp) {
  if (!emp) return [];
  if (Array.isArray(emp.skills)) {
    return emp.skills.map((s) => typeof s === 'string' ? s : (s.skill || s.name)).filter(Boolean);
  }
  return Array.isArray(emp.skill_names) ? emp.skill_names : [];
}

function toToolList(emp) {
  if (!emp) return ['report_create'];
  if (Array.isArray(emp.tools)) return emp.tools.map((t) => typeof t === 'string' ? t : (t.tool_name || t.name)).filter(Boolean);
  if (Array.isArray(emp.allowed_tools)) return emp.allowed_tools;
  return ['report_create'];
}

export async function openEmployeeModal(employee = null, onSaved = () => {}) {
  const [departments, toolGroups, providers] = await Promise.all([
    api.get('/departments').catch(() => []),
    loadToolCatalog(),
    api.get('/ai/providers').catch(() => []),
  ]);
  const deps = Array.isArray(departments) ? departments : (departments?.data || []);
  const models = Array.isArray(providers) ? providers : (providers?.data || []);
  const selectedTools = new Set(toToolList(employee));
  const skills = toSkillList(employee);
  const isEdit = !!employee?.id;

  const toolsHtml = Object.entries(toolGroups).map(([group, tools]) =>
    `<div class="col-md-6 mb-3"><div class="border rounded p-2 h-100">
      <div class="small fw-semibold mb-2">${esc(group)}</div>
      ${tools.map((t) => `<label class="d-flex align-items-center gap-2 small mb-1">
        <input type="checkbox" class="form-check-input mt-0" name="allowed_tools[]" value="${esc(t.name)}" ${selectedTools.has(t.name) ? 'checked' : ''}>
        <span>${esc(t.label || t.name)}</span>
        ${t.risk === 'high' ? '<span class="badge text-bg-danger ms-auto">high risk</span>' : ''}
      </label>`).join('')}
    </div></div>`).join('');

  const body = `<form id="employee-form" novalidate>
    <div class="row g-3">
      <div class="col-md-6">${formGroup('Full name', 'name', '<input class="form-control" name="name" required value="' + esc(employee?.name || '') + '">', { required: true })}</div>
      <div class="col-md-6">${formGroup('Designation', 'designation', '<input class="form-control" name="designation" required value="' + esc(employee?.designation || '') + '">', { required: true })}</div>
      <div class="col-md-4">${formGroup('Department', 'department_id', `<select class="form-select" name="department_id" required>
        <option value="">Select department…</option>
        ${deps.map((d) => `<option value="${d.id}" ${String(d.id) === String(employee?.department_id) ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}
      </select>`, { required: true })}</div>
      <div class="col-md-4">${formGroup('Avatar seed / color', 'avatar', '<input class="form-control" name="avatar" value="' + esc(employee?.avatar || 'avatar-' + (employee?.id || 21)) + '" placeholder="avatar-21">', { hint: 'Determines palette & accessories' })}</div>
      <div class="col-md-4">${formGroup('Max concurrent tasks', 'max_concurrent_tasks', '<input type="number" min="1" max="10" class="form-control" name="max_concurrent_tasks" value="' + esc(employee?.max_concurrent_tasks || 1) + '">')}</div>
      <div class="col-12">${formGroup('Description', 'description', '<input class="form-control" name="description" value="' + esc(employee?.description || '') + '">')}</div>
      <div class="col-12">${formGroup('System prompt', 'system_prompt', '<textarea class="form-control" rows="3" name="system_prompt" placeholder="Role instructions for this employee…">' + esc(employee?.system_prompt || '') + '</textarea>')}</div>
      <div class="col-12">
        <label class="form-label small fw-semibold">Skills</label>
        <div class="input-group input-group-sm mb-2"><input class="form-control" id="skill-input" placeholder="Add a skill and press Enter">
          <button class="btn btn-outline-primary" type="button" id="skill-add">Add</button></div>
        <div id="skill-chips" class="d-flex flex-wrap gap-1"></div>
      </div>
      <div class="col-md-6">${formGroup('Preferred model', 'preferred_model', `<input class="form-control" name="preferred_model" list="model-list" value="${esc(employee?.preferred_model || 'llama3.2:3b')}">
        <datalist id="model-list">${models.map((m) => `<option value="${esc(m.model_name)}">${esc(m.display_name || m.provider)}</option>`).join('')}</datalist>`)}</div>
      <div class="col-md-6">${formGroup('Routing policy', 'routing_policy', `<select class="form-select" name="routing_policy">
        ${['local_first', 'cloud_first', 'cost_optimized', 'performance_optimized', 'manual'].map((p) => `<option value="${p}" ${p === (employee?.routing_policy || 'local_first') ? 'selected' : ''}>${p.replace(/_/g, ' ')}</option>`).join('')}
      </select>`)}</div>
      <div class="col-md-12"><label class="form-check"><input class="form-check-input" type="checkbox" name="allowed_cloud" ${employee?.allowed_cloud ? 'checked' : ''}>
        <span class="form-check-label small">Allow cloud model fallback for this employee (requires global permission)</span></label></div>
      <div class="col-12"><label class="form-label small fw-semibold">Allowed tools</label>
        <div class="row g-2">${toolsHtml || '<div class="text-muted small">Tool catalog unavailable.</div>'}</div></div>
      <div class="col-md-4">${formGroup('Personality (JSON)', 'personality', jsonTextarea('personality', employee?.personality, 4, '{"traits":[],"tone":""}'), { hint: 'Valid JSON object' })}</div>
      <div class="col-md-4">${formGroup('Work schedule (JSON)', 'work_schedule', jsonTextarea('work_schedule', employee?.work_schedule, 4, '{}'))}</div>
      <div class="col-md-4">${formGroup('Memory config (JSON)', 'memory_config', jsonTextarea('memory_config', employee?.memory_config, 4, '{}'))}</div>
    </div>
    <div id="employee-form-error" class="alert alert-danger small mt-3 d-none"></div>
  </form>`;

  const m = modal({
    title: isEdit ? `Edit ${employee.name}` : 'Create Employee',
    size: 'xl',
    body,
    footer: `<button class="btn btn-light" data-bs-dismiss="modal">Cancel</button>
      <button class="btn btn-primary" id="employee-save">${isEdit ? 'Save changes' : 'Hire employee'}</button>`,
    onMount(el, { close }) {
      const form = el.querySelector('#employee-form');
      const chipBox = el.querySelector('#skill-chips');
      const skillInput = el.querySelector('#skill-input');
      const errBox = el.querySelector('#employee-form-error');

      const renderChips = () => {
        chipBox.innerHTML = skills.map((s, i) => `<span class="badge text-bg-primary d-inline-flex align-items-center gap-1">
          ${esc(s)}<button type="button" class="btn-close btn-close-white btn-close-sm" data-remove="${i}" style="font-size:.55rem"></button></span>`).join('') || '<span class="text-muted small">No skills added</span>';
        chipBox.querySelectorAll('[data-remove]').forEach((b) => b.addEventListener('click', () => { skills.splice(Number(b.dataset.remove), 1); renderChips(); }));
      };
      const addSkill = () => {
        const v = skillInput.value.trim();
        if (v && !skills.includes(v)) { skills.push(v); renderChips(); }
        skillInput.value = '';
      };
      el.querySelector('#skill-add').addEventListener('click', addSkill);
      skillInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } });
      renderChips();

      const save = el.querySelector('#employee-save');
      save.addEventListener('click', async () => {
        errBox.classList.add('d-none');
        renderFieldErrors(form, null);
        const data = Object.fromEntries(new FormData(form).entries());
        data.allowed_tools = Array.from(form.querySelectorAll('input[name="allowed_tools[]"]:checked')).map((c) => c.value);
        data.skills = skills;
        data.allowed_cloud = !!data.allowed_cloud;
        for (const key of ['personality', 'work_schedule', 'memory_config']) {
          try { data[key] = data[key]?.trim() ? JSON.parse(data[key]) : {}; }
          catch {
            errBox.textContent = `${key} must be valid JSON.`;
            errBox.classList.remove('d-none');
            return;
          }
        }
        if (!data.name?.trim() || !data.designation?.trim() || !data.department_id) {
          errBox.textContent = 'Name, designation and department are required.';
          errBox.classList.remove('d-none');
          return;
        }
        await withButtonLoading(save, async () => {
          try {
            await (isEdit ? api.put(`/employees/${employee.id}`, data) : api.post('/employees', data));
            toast(isEdit ? 'Employee updated' : 'Employee created', 'success');
            close();
            onSaved();
          } catch (err) {
            renderFieldErrors(form, err);
            if (!err.errors) showError(err, 'Save employee');
          }
        }, 'Saving…');
      });
    },
  });
  return m;
}

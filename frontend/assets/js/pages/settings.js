import { api } from '../api.js';
import { store } from '../store.js';
import {
  esc, statusBadge, emptyState, loadingState, toast, showError, icon,
  formatDate, modal, confirmDialog, formGroup, renderFieldErrors, withButtonLoading,
} from '../ui.js';

let departments = [];
let settingsData = {};

export async function renderSettings(mount) {
  mount.innerHTML = `<div class="page-container">
    <div class="mb-3"><h4 class="fw-bold mb-0">Settings</h4>
      <div class="text-muted small">System configuration, departments and service connectivity (non-secret values only)</div></div>
    <div id="set-content">${loadingState('Loading settings…')}</div>
  </div>`;
  mount.querySelector('#set-content').addEventListener('click', handleAction);
  mount.querySelector('#set-content').addEventListener('submit', handleSubmit);
  await load();
  return { cleanup: () => {} };
}

export async function load() {
  const box = document.querySelector('#set-content');
  if (!box) return;
  try {
    const [settings, deps, health, me] = await Promise.all([
      api.get('/settings').catch(() => ({})),
      api.list('/departments').catch(() => ({ items: [] })),
      api.get('/health/services').catch(() => null),
      api.get('/auth/me').catch(() => null),
    ]);
    settingsData = settings && typeof settings === 'object' ? settings : {};
    departments = deps.items || [];
    const user = me?.user || me || store.get('user') || {};
    const healthEntries = Object.entries(health?.services || health?.checks || (health && typeof health === 'object' ? health : {}))
      .filter(([, v]) => v && typeof v === 'object')
      .slice(0, 6);

    box.innerHTML = `<div class="row g-3">
      <div class="col-lg-7">
        <div class="card border-0 shadow-sm"><div class="card-header bg-white border-0 fw-semibold pt-3">System Settings</div>
          <div class="card-body">${settingsFormHtml(settingsData)}</div></div>
      </div>
      <div class="col-lg-5">
        <div class="card border-0 shadow-sm mb-3"><div class="card-header bg-white border-0 fw-semibold pt-3">Signed-in Profile</div>
          <div class="card-body small">
            <div class="d-flex justify-content-between mb-2"><span class="text-muted">Name</span><strong>${esc(user.name || '—')}</strong></div>
            <div class="d-flex justify-content-between mb-2"><span class="text-muted">Email</span><strong>${esc(user.email || '—')}</strong></div>
            <div class="d-flex justify-content-between mb-2"><span class="text-muted">Role</span>${statusBadge(user.role || 'CEO')}</div>
            <div class="d-flex justify-content-between"><span class="text-muted">Last login</span><span>${esc(user.last_login_at ? formatDate(user.last_login_at) : '—')}</span></div>
            <div class="alert alert-info py-2 mt-3 mb-0 small"><i class="bi bi-shield-lock me-1"></i>Secrets, API keys and passwords are managed server-side and never exposed here.</div>
          </div></div>
        <div class="card border-0 shadow-sm"><div class="card-header bg-white border-0 fw-semibold pt-3">Service Connectivity</div>
          <div class="card-body p-3">${healthEntries.length ? healthEntries.map(([name, v]) => {
            const ok = v.ok === true || v.healthy === true || ['ok', 'healthy', 'up', 'available'].includes(String(v.status || '').toLowerCase());
            return `<div class="d-flex align-items-center justify-content-between py-2 border-bottom">
              <span class="small">${esc(name.replace(/_/g, ' '))}</span>
              <span>${statusBadge(ok ? 'AVAILABLE' : 'OFFLINE')} ${v.latency_ms != null ? `<span class="small text-muted">${v.latency_ms} ms</span>` : ''}</span>
            </div>`;
          }).join('') : '<div class="small text-muted">Health data unavailable</div>'}
          <div class="small text-muted mt-2">Full diagnostics available in ${'<a href="#/logs?tab=health">Execution Logs → Service Health</a>'}</div>
        </div></div>
      </div>
      <div class="col-12">
        <div class="card border-0 shadow-sm"><div class="card-header bg-white border-0 fw-semibold pt-3 d-flex justify-content-between align-items-center">
          <span>Departments (${departments.length})</span>
          <button class="btn btn-sm btn-primary" id="dept-add">${icon('plus-lg')} Add Department</button></div>
          <div class="table-responsive">${departments.length ? `<table class="table table-hover align-middle small mb-0">
            <thead class="table-light"><tr><th>Name</th><th>Code</th><th>Color</th><th>Description</th><th>Employees</th><th>Actions</th></tr></thead>
            <tbody>${departments.map((d) => `<tr>
              <td class="fw-semibold">${esc(d.name)}</td>
              <td><code>${esc(d.code || '—')}</code></td>
              <td><span class="d-inline-block rounded" style="width:18px;height:18px;background:${esc(d.color || '#6366f1')}"></span></td>
              <td class="text-muted">${esc(d.description || '—')}</td>
              <td>${esc(d.employees_count ?? d.employee_count ?? '—')}</td>
              <td class="text-nowrap"><button class="btn btn-sm btn-outline-secondary" data-dept-edit="${esc(d.id)}">Edit</button>
                <button class="btn btn-sm btn-outline-danger" data-dept-delete="${esc(d.id)}">${icon('trash')}</button></td></tr>`).join('')}</tbody></table>`
            : emptyState('No departments configured', 'Create departments to organize your AI workforce.', 'bi-diagram-3')}</div>
        </div>
      </div>
    </div>`;
  } catch (err) { box.innerHTML = `<div class="alert alert-danger">${esc(err.message)}</div>`; showError(err, 'Settings'); }
}

function isSecretKey(key) {
  return /(secret|password|passwd|token|api[_-]?key|private[_-]?key|credential)/i.test(String(key));
}

function flatten(obj, prefix = '') {
  const out = [];
  for (const [k, v] of Object.entries(obj || {})) {
    if (isSecretKey(k)) continue;
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) out.push(...flatten(v, path));
    else out.push({ path, value: v });
  }
  return out;
}

function unflatten(flat) {
  const result = {};
  for (const [path, value] of Object.entries(flat)) {
    const parts = path.split('.');
    let cur = result;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = value;
  }
  return result;
}

function settingsFormHtml(settings) {
  const fields = flatten(settings);
  if (!fields.length) return `<div class="small text-muted mb-3">No editable settings returned by the server. Saving will submit an empty update.</div>
    <button class="btn btn-primary btn-sm" type="submit">${icon('save')} Save settings</button><div id="settings-error" class="alert alert-danger small mt-3 d-none"></div>`;
  return `<form id="settings-form" novalidate>
    ${fields.map(({ path, value }) => {
      const label = path.replace(/\./g, ' · ').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      if (typeof value === 'boolean') {
        return `<div class="form-check form-switch mb-3"><input class="form-check-input" type="checkbox" name="${esc(path)}" ${value ? 'checked' : ''}>
          <label class="form-check-label small fw-semibold">${esc(label)}</label></div>`;
      }
      if (typeof value === 'number') {
        return formGroup(label, path, `<input type="number" step="any" class="form-control" name="${esc(path)}" value="${esc(value)}">`);
      }
      if (Array.isArray(value)) {
        return formGroup(label, path, `<textarea class="form-control font-monospace small" rows="2" name="${esc(path)}">${esc(JSON.stringify(value))}</textarea>`,
          { hint: 'JSON array' });
      }
      const text = value === null || value === undefined ? '' : String(value);
      const control = text.length > 90
        ? `<textarea class="form-control small" rows="3" name="${esc(path)}">${esc(text)}</textarea>`
        : `<input class="form-control" name="${esc(path)}" value="${esc(text)}">`;
      return formGroup(label, path, control);
    }).join('')}
    <button class="btn btn-primary btn-sm" type="submit" id="settings-save">${icon('save')} Save settings</button>
    <div id="settings-error" class="alert alert-danger small mt-3 d-none"></div>
  </form>`;
}

async function handleSubmit(e) {
  if (e.target.id !== 'settings-form') return;
  e.preventDefault();
  const form = e.target;
  const errorBox = document.querySelector('#settings-error');
  errorBox?.classList.add('d-none');
  const payload = {};
  for (const { path, value } of flatten(settingsData)) {
    const input = form.querySelector(`[name="${CSS.escape(path)}"]`);
    if (!input) continue;
    let next;
    if (input.type === 'checkbox') next = input.checked;
    else if (typeof value === 'number') next = input.value === '' ? null : Number(input.value);
    else if (Array.isArray(value)) {
      try { next = JSON.parse(input.value); } catch { next = value; }
    } else next = input.value;
    payload[path] = next;
  }
  const btn = form.querySelector('#settings-save');
  await withButtonLoading(btn, async () => {
    try {
      await api.put('/settings', unflatten(payload));
      toast('Settings saved', 'success');
      await load();
    } catch (err) {
      if (errorBox) { errorBox.textContent = err.message; errorBox.classList.remove('d-none'); }
      renderFieldErrors(form, err);
      showError(err, 'Save settings');
    }
  }, 'Saving…');
}

async function handleAction(e) {
  if (e.target.closest('#dept-add')) { openDepartmentModal(null); return; }
  const edit = e.target.closest('[data-dept-edit]');
  if (edit) {
    const d = departments.find((x) => String(x.id) === String(edit.dataset.deptEdit));
    openDepartmentModal(d || null);
    return;
  }
  const del = e.target.closest('[data-dept-delete]');
  if (del) {
    const d = departments.find((x) => String(x.id) === String(del.dataset.deptDelete));
    const ok = await confirmDialog({ title: `Delete ${d?.name || 'department'}?`, message: 'Employees in this department may lose their assignment.', confirmText: 'Delete' });
    if (!ok) return;
    try { await api.delete(`/departments/${d.id}`); toast('Department deleted', 'success'); load(); }
    catch (err) { showError(err, 'Delete department'); }
  }
}

function openDepartmentModal(d = null) {
  const isEdit = !!d;
  const body = `<form id="dept-form" novalidate>
    ${formGroup('Name', 'name', `<input class="form-control" name="name" required value="${esc(d?.name || '')}">`, { required: true })}
    <div class="row g-3">${formGroup('Code', 'code', `<input class="form-control" name="code" placeholder="e.g. ENGINEERING" value="${esc(d?.code || '')}">`, { col: 'col-md-6' })}
      ${formGroup('Color', 'color', `<input type="color" class="form-control form-control-color" name="color" value="${esc(d?.color || '#6366f1')}">`, { col: 'col-md-6' })}</div>
    ${formGroup('Description', 'description', `<textarea class="form-control" name="description" rows="3">${esc(d?.description || '')}</textarea>`)}
    <div id="dept-error" class="alert alert-danger small d-none"></div>
  </form>`;
  modal({
    title: isEdit ? 'Edit department' : 'Add department',
    size: 'md',
    body,
    footer: `<button class="btn btn-light" data-bs-dismiss="modal">Cancel</button><button class="btn btn-primary" id="dept-save">Save</button>`,
    onMount(el, { close }) {
      const form = el.querySelector('#dept-form');
      el.querySelector('#dept-save').addEventListener('click', async (btn) => {
        const data = Object.fromEntries(new FormData(form).entries());
        if (!data.name?.trim()) { showError(new Error('Name is required'), 'Department'); return; }
        await withButtonLoading(btn, async () => {
          try {
            if (isEdit) await api.put(`/departments/${d.id}`, data);
            else await api.post('/departments', data);
            toast(isEdit ? 'Department updated' : 'Department created', 'success');
            close();
            load();
          } catch (err) {
            const box = el.querySelector('#dept-error');
            box.textContent = err.message; box.classList.remove('d-none');
            renderFieldErrors(form, err);
            showError(err, 'Save department');
          }
        }, 'Saving…');
      });
    },
  });
}

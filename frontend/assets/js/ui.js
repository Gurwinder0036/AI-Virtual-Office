import { Modal } from 'bootstrap';
import { api, validationMessages } from './api.js';
import { esc, statusBadge, formatDate, formatRelative, initials, colorFromString, titleCase, uid, safeMarkdown, formatNumber, formatBytes, debounce, parseJsonSafe, clamp } from './utils.js';

export { statusBadge, esc, formatDate, formatRelative, initials, colorFromString, titleCase, safeMarkdown, formatNumber, formatBytes, debounce, parseJsonSafe, clamp };

const TOAST_TYPES = {
  success: 'text-bg-success', error: 'text-bg-danger', warning: 'text-bg-warning',
  info: 'text-bg-primary', dark: 'text-bg-dark',
};
const TOAST_ICONS = {
  success: 'bi-check-circle', error: 'bi-exclamation-triangle', warning: 'bi-exclamation-circle',
  info: 'bi-info-circle', dark: 'bi-bell',
};
const recentToasts = new Map();

export function toast(message, type = 'info', opts = {}) {
  const key = opts.key || `${type}:${String(message).slice(0, 120)}`;
  const now = Date.now();
  if (recentToasts.get(key) && now - recentToasts.get(key) < 2200) return null;
  recentToasts.set(key, now);
  let stack = document.getElementById('aio-toast-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.id = 'aio-toast-stack';
    stack.className = 'toast-container position-fixed top-0 end-0 p-3';
    stack.style.zIndex = '1090';
    document.body.appendChild(stack);
  }
  const id = uid('toast');
  const el = document.createElement('div');
  el.id = id;
  el.className = `toast align-items-center border-0 ${TOAST_TYPES[type] || TOAST_TYPES.info} shadow-sm`;
  el.setAttribute('role', 'alert');
  el.innerHTML = `<div class="d-flex"><div class="toast-body d-flex align-items-start gap-2">
    <i class="bi ${TOAST_ICONS[type] || TOAST_ICONS.info} mt-1"></i><span>${esc(message)}</span>
  </div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button></div>`;
  stack.appendChild(el);
  setTimeout(() => {
    el.classList.add('show');
  }, 10);
  const dismiss = () => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); };
  el.querySelector('.btn-close')?.addEventListener('click', dismiss);
  setTimeout(dismiss, opts.duration || (type === 'error' ? 6500 : 4000));
  return el;
}

export function showError(error, context = '') {
  const msgs = validationMessages(error);
  const text = (context ? `${context}: ` : '') + msgs.join(' • ');
  toast(text, 'error');
  return msgs;
}

export function icon(name, extra = '') {
  return `<i class="bi bi-${name} ${extra}" aria-hidden="true"></i>`;
}

export function avatarBubble(name, color, size = 34) {
  const bg = color || colorFromString(name);
  return `<span class="aio-avatar" style="--av-bg:${esc(bg)};width:${size}px;height:${size}px;font-size:${Math.round(size * 0.38)}px">${esc(initials(name))}</span>`;
}

export function emptyState(title = 'Nothing here yet', subtitle = '', iconName = 'bi-inbox', actionHtml = '') {
  return `<div class="aio-empty text-center py-5">
    <div class="aio-empty-icon"><i class="bi ${iconName}"></i></div>
    <h6 class="mt-3 mb-1">${esc(title)}</h6>
    ${subtitle ? `<p class="text-muted small mb-3">${esc(subtitle)}</p>` : ''}
    ${actionHtml}
  </div>`;
}

export function loadingState(label = 'Loading…') {
  return `<div class="aio-loading text-center py-5 text-muted">
    <div class="spinner-border spinner-border-sm text-primary mb-2" role="status"></div>
    <div>${esc(label)}</div>
  </div>`;
}

export function errorState(error, retry) {
  const html = `<div class="alert alert-danger d-flex align-items-center justify-content-between gap-3">
    <div><i class="bi bi-exclamation-triangle me-2"></i>${esc(validationMessages(error).join(' • '))}</div>
    ${retry ? '<button class="btn btn-sm btn-outline-danger" data-retry>Retry</button>' : ''}
  </div>`;
  const holder = document.createElement('div');
  holder.innerHTML = html;
  holder.querySelector('[data-retry]')?.addEventListener('click', retry);
  return holder;
}

export function modal({ title = '', body = '', footer = '', size = 'lg', onMount, backdrop = 'static', centered = true } = {}) {
  const wrapper = document.createElement('div');
  wrapper.className = 'modal fade aio-modal';
  wrapper.tabIndex = -1;
  wrapper.innerHTML = `<div class="modal-dialog ${size === 'xl' ? 'modal-xl' : size === 'sm' ? 'modal-sm' : size === 'md' ? '' : 'modal-lg'} ${centered ? 'modal-dialog-centered' : ''} modal-dialog-scrollable">
    <div class="modal-content">
      <div class="modal-header"><h5 class="modal-title">${esc(title)}</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div>
      <div class="modal-body">${body}</div>
      ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
    </div></div>`;
  document.body.appendChild(wrapper);
  const bs = new Modal(wrapper, { backdrop });
  const dispose = () => { bs.dispose(); wrapper.remove(); };
  wrapper.addEventListener('hidden.bs.modal', dispose, { once: true });
  if (onMount) onMount(wrapper, { close: () => bs.hide() });
  bs.show();
  return { el: wrapper, bs, close: () => bs.hide() };
}

export function confirmDialog({ title = 'Confirm action', message = 'Are you sure?', confirmText = 'Confirm', danger = true, requireText = '' } = {}) {
  return new Promise((resolve) => {
    const inputHtml = requireText
      ? `<div class="mt-3"><label class="form-label small">Type <strong>${esc(requireText)}</strong> to confirm</label>
         <input class="form-control" data-confirm-text placeholder="${esc(requireText)}"></div>` : '';
    let done = false;
    const finish = (val, m) => { if (done) return; done = true; m.close(); resolve(val); };
    const m = modal({
      title,
      size: 'sm',
      body: `<p class="mb-0">${esc(message)}</p>${inputHtml}`,
      footer: `<button class="btn btn-light" data-cancel>Cancel</button>
               <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-ok ${requireText ? 'disabled' : ''}>${esc(confirmText)}</button>`,
      onMount(el) {
        const ok = el.querySelector('[data-ok]');
        const input = el.querySelector('[data-confirm-text]');
        el.querySelector('[data-cancel]')?.addEventListener('click', () => finish(false, m));
        ok?.addEventListener('click', () => finish(true, m));
        input?.addEventListener('input', () => { ok.disabled = input.value.trim() !== requireText; });
        if (!requireText) ok?.focus();
      },
    });
    m.el.addEventListener('hidden.bs.modal', () => { if (!done) resolve(false); }, { once: true });
  });
}

export function paginationHtml(meta = {}) {
  const current = Number(meta.current_page || 1);
  const last = Number(meta.last_page || 1);
  const total = Number(meta.total || 0);
  if (last <= 1) return `<div class="aio-pagination small text-muted">${total} record${total === 1 ? '' : 's'}</div>`;
  return `<div class="aio-pagination d-flex align-items-center justify-content-between">
    <span class="small text-muted">Page ${current} of ${last} · ${total} total</span>
    <div class="btn-group btn-group-sm">
      <button class="btn btn-outline-secondary" data-page="${current - 1}" ${current <= 1 ? 'disabled' : ''}>${icon('chevron-left')}</button>
      <button class="btn btn-outline-secondary" data-page="${current + 1}" ${current >= last ? 'disabled' : ''}>${icon('chevron-right')}</button>
    </div>
  </div>`;
}

export function bindPagination(root, onPage) {
  root.querySelectorAll('[data-page]').forEach((btn) => btn.addEventListener('click', () => {
    const p = Number(btn.dataset.page);
    if (p > 0) onPage(p);
  }));
}

export function renderFieldErrors(form, error) {
  form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
  form.querySelectorAll('.field-error').forEach((el) => el.remove());
  if (!error?.errors) return;
  for (const [field, msgs] of Object.entries(error.errors)) {
    const input = form.querySelector(`[name="${field}"]`);
    const msg = Array.isArray(msgs) ? msgs[0] : msgs;
    if (input) {
      input.classList.add('is-invalid');
      const div = document.createElement('div');
      div.className = 'invalid-feedback field-error d-block';
      div.textContent = msg;
      input.closest('.mb-3, .col, .form-group')?.appendChild(div) || input.after(div);
    }
  }
}

export function progressBar(percent, tone = 'primary', height = 7) {
  const p = Math.max(0, Math.min(100, Number(percent) || 0));
  return `<div class="progress" style="height:${height}px"><div class="progress-bar bg-${tone}" style="width:${p}%">${p >= 20 ? `${Math.round(p)}%` : ''}</div></div>`;
}

export async function withButtonLoading(btn, fn, loadingText = 'Working…') {
  if (!btn) return fn();
  const original = btn.innerHTML;
  const disabled = btn.disabled;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner-border spinner-border-sm me-1"></span>${esc(loadingText)}`;
  try { return await fn(); } finally {
    btn.disabled = disabled;
    btn.innerHTML = original;
  }
}

/** Central API action wrapper: loading feedback + success/error toasts. */
export async function runAction(fn, successMessage = '', errorContext = '') {
  try {
    const result = await fn();
    if (successMessage) toast(successMessage, 'success');
    return { ok: true, result };
  } catch (err) {
    showError(err, errorContext);
    return { ok: false, error: err };
  }
}

export function formGroup(label, name, controlHtml, opts = {}) {
  return `<div class="mb-3 ${opts.col || ''}">
    <label class="form-label small fw-semibold" for="f-${esc(name)}">${esc(label)}${opts.required ? ' <span class="text-danger">*</span>' : ''}</label>
    ${controlHtml.replace(/id=""/, `id="f-${esc(name)}"`)}
    ${opts.hint ? `<div class="form-text">${esc(opts.hint)}</div>` : ''}
  </div>`;
}

export function jsonTextarea(name, value, rows = 4, placeholder = '{}') {
  const text = typeof value === 'string' ? value : value ? JSON.stringify(value, null, 2) : '';
  return `<textarea class="form-control font-monospace small" name="${esc(name)}" rows="${rows}" placeholder="${esc(placeholder)}">${esc(text)}</textarea>`;
}

export function downloadDeliverable(taskId, index, filename = `deliverable-${index + 1}`) {
  return api.download(`/api/tasks/${taskId}/deliverables/${index}/download`, filename)
    .then(() => toast('Download started', 'success'))
    .catch((err) => showError(err, 'Download failed'));
}

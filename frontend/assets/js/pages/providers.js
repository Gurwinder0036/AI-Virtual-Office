import { api } from '../api.js';
import { esc, statusBadge, emptyState, loadingState, toast, showError, icon, modal, confirmDialog, formatNumber, formatRelative, formGroup } from '../ui.js';

let routing = { strategy: 'local_first', fallback_enabled: true, allow_cloud: false, allow_confidential_cloud: false };
let providers = [];

export async function renderProviders(mount) {
  mount.innerHTML = `<div class="page-container">
    <div class="d-flex align-items-center justify-content-between mb-3">
      <div><h4 class="fw-bold mb-0">AI Providers &amp; Routing</h4><div class="text-muted small">Local-first model control, confidential data safeguards and live connectivity tests</div></div>
      <button class="btn btn-primary btn-sm" id="prov-add">${icon('plus-lg')} Add Provider</button>
    </div>
    <div class="alert alert-warning py-2 small"><i class="bi bi-shield-lock me-2"></i><strong>Confidentiality:</strong> Cloud models are blocked unless explicitly permitted. Confidential data requires BOTH global cloud permission and confidential→cloud consent. API keys are masked and never returned to the browser.</div>
    <div id="prov-content">${loadingState('Loading AI configuration…')}</div>
  </div>`;
  mount.querySelector('#prov-add').addEventListener('click', () => openProviderModal(null, load));
  mount.querySelector('#prov-content').addEventListener('click', handleAction);
  mount.querySelector('#prov-content').addEventListener('submit', handleSubmit);
  await load();
}

export async function load() {
  const box = document.querySelector('#prov-content');
  if (!box) return;
  try {
    const [pRes, rRes, usage] = await Promise.all([
      api.get('/ai/providers').catch(() => []),
      api.get('/ai/routing').catch(() => null),
      api.get('/ai/usage').catch(() => null),
    ]);
    providers = Array.isArray(pRes) ? pRes : (Array.isArray(pRes?.providers) ? pRes.providers : Array.isArray(pRes?.data) ? pRes.data : []);
    routing = { ...routing, ...(rRes?.routing || rRes || pRes?.routing || {}) };
    const ollama = providers.find((p) => p.provider === 'ollama') || {};
    const usageRows = Array.isArray(usage) ? usage : (usage?.data || usage?.usage || []);

    box.innerHTML = `<div class="row g-3">
      <div class="col-lg-6">
        <div class="card border-0 shadow-sm h-100"><div class="card-header bg-white fw-semibold border-0 pt-3">Routing Strategy</div>
          <div class="card-body">
            <form id="routing-form">
              ${formGroup('Strategy', 'strategy', `<select class="form-select" name="strategy">
                ${[['local_first', 'Local first (recommended)'], ['cloud_first', 'Cloud first'], ['cost_optimized', 'Cost optimized'], ['performance_optimized', 'Performance optimized'], ['manual', 'Manual']].map(([v, l]) =>
                  `<option value="${v}" ${routing.strategy === v ? 'selected' : ''}>${l}</option>`).join('')}
              </select>`)}
              <div class="form-check form-switch mb-2"><input class="form-check-input" type="checkbox" name="fallback_enabled" ${routing.fallback_enabled ? 'checked' : ''}>
                <label class="form-check-label small">Enable provider fallback chain</label></div>
              <div class="form-check form-switch mb-2"><input class="form-check-input" type="checkbox" name="allow_cloud" ${routing.allow_cloud ? 'checked' : ''}>
                <label class="form-check-label small">Allow cloud providers <span class="text-warning">(extra cost / external data)</span></label></div>
              <div class="form-check form-switch mb-3"><input class="form-check-input" type="checkbox" name="allow_confidential_cloud" ${routing.allow_confidential_cloud ? 'checked' : ''}>
                <label class="form-check-label small">Allow confidential data → cloud <span class="text-danger">(explicit CEO consent)</span></label></div>
              <button class="btn btn-primary btn-sm" type="submit">${icon('save')} Save routing</button>
            </form>
          </div></div>
      </div>
      <div class="col-lg-6">
        <div class="card border-0 shadow-sm h-100"><div class="card-header bg-white fw-semibold border-0 pt-3">Ollama Connection</div>
          <div class="card-body">
            <div class="small text-muted mb-3">Probe your local Ollama server and list installed models.</div>
            <form id="ollama-test-form">
              ${formGroup('Base URL', 'base_url', `<input class="form-control" name="base_url" value="${esc(ollama.base_url || 'http://127.0.0.1:11434')}">`)}
              ${formGroup('Model name', 'model_name', `<input class="form-control" name="model_name" value="${esc(ollama.model_name || 'llama3.2:3b')}">`)}
              <button class="btn btn-outline-primary btn-sm" type="submit" id="ollama-test-btn">${icon('activity')} Test Connection</button>
            </form>
            <div id="ollama-test-result" class="mt-3"></div>
          </div></div>
      </div>
    </div>

    <div class="card border-0 shadow-sm mt-3"><div class="card-header bg-white fw-semibold border-0 pt-3 d-flex justify-content-between align-items-center">
      <span>Configured Providers (${providers.length})</span></div>
      <div class="table-responsive"><table class="table table-hover align-middle small mb-0">
        <thead class="table-light"><tr><th>Provider</th><th>Model</th><th>Base URL</th><th>Type</th><th>Status</th><th>Cost / 1M (in/out)</th><th>Last tested</th><th>Actions</th></tr></thead>
        <tbody>${providers.length ? providers.map((p) => `<tr>
          <td class="fw-semibold">${esc(p.provider)}</td>
          <td>${esc(p.display_name || p.model_name)}<div class="text-muted">${esc(p.model_name || '')}</div></td>
          <td class="text-truncate" style="max-width:200px">${esc(p.base_url || '—')}</td>
          <td>${p.is_local ? '<span class="badge bg-success-subtle text-success">Local</span>' : '<span class="badge bg-info-subtle text-info">Cloud</span>'}
            ${p.has_api_key ? '<span class="badge bg-light text-dark border" title="API key configured">key set</span>' : ''}</td>
          <td>${statusBadge(p.is_available ? 'AVAILABLE' : 'OFFLINE')} ${p.is_enabled ? '' : statusBadge('PAUSED')}</td>
          <td>$${formatNumber(p.input_cost_per_1m || 0, 4)} / $${formatNumber(p.output_cost_per_1m || 0, 4)}</td>
          <td>${formatRelative(p.last_tested_at)}</td>
          <td class="text-nowrap">
            <button class="btn btn-sm btn-outline-primary" data-test="${p.id}">Test</button>
            <button class="btn btn-sm btn-outline-secondary" data-edit="${p.id}">Edit</button>
            <button class="btn btn-sm btn-outline-danger" data-delete="${p.id}">${icon('trash')}</button>
          </td></tr>`).join('') : '<tr><td colspan="8" class="text-center py-4 text-muted">No providers configured</td></tr>'}</tbody>
      </table></div></div>

    <div class="card border-0 shadow-sm mt-3"><div class="card-header bg-white fw-semibold border-0 pt-3">Model Usage</div>
      <div class="card-body">${usageRows.length ? `<div class="table-responsive"><table class="table table-sm align-middle mb-0">
        <thead class="table-light"><tr><th>Provider</th><th>Model</th><th>Tokens</th><th>Est. cost</th><th>Status</th></tr></thead>
        <tbody>${usageRows.slice(0, 20).map((u) => `<tr><td>${esc(u.provider || '—')}</td><td>${esc(u.model_name || '—')}</td>
          <td>${formatNumber(u.total_tokens || 0)}</td><td>$${formatNumber(u.estimated_cost || 0, 5)}</td><td>${statusBadge(u.status || 'SUCCESS')}</td></tr>`).join('')}</tbody>
      </table></div>` : emptyState('No model usage yet', 'Usage records appear as employees execute tasks.', 'bi-cpu')}</div></div>
  </div>`;
  } catch (err) {
    box.innerHTML = `<div class="alert alert-danger mb-0">${esc(err.message)}</div>`;
    showError(err, 'AI configuration');
  }
}

async function handleSubmit(e) {
  if (e.target.id === 'routing-form') {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    data.fallback_enabled = !!data.fallback_enabled;
    data.allow_cloud = !!data.allow_cloud;
    data.allow_confidential_cloud = !!data.allow_confidential_cloud;
    try { await api.post('/ai/routing', data); toast('Routing settings saved', 'success'); load(); }
    catch (err) { showError(err, 'Save routing'); }
  } else if (e.target.id === 'ollama-test-form') {
    e.preventDefault();
    const btn = e.target.querySelector('#ollama-test-btn');
    const result = document.querySelector('#ollama-test-result');
    const data = Object.fromEntries(new FormData(e.target).entries());
    btn.disabled = true;
    result.innerHTML = '<div class="small text-muted"><span class="spinner-border spinner-border-sm me-1"></span>Probing…</div>';
    try {
      const res = await api.post('/ai/providers/test', { provider: 'ollama', ...data });
      const models = Array.isArray(res?.models) ? res.models : [];
      result.innerHTML = `<div class="alert py-2 small ${res?.available ? 'alert-success' : 'alert-danger'}">
        <strong>${res?.available ? 'Connected' : 'Unavailable'}</strong> · ${res?.latency_ms ?? '—'} ms
        <div>${esc(res?.message || '')}</div>
        ${models.length ? `<div class="mt-1">Models: ${models.map((m) => `<span class="badge bg-light text-dark border">${esc(typeof m === 'string' ? m : m.name)}</span>`).join(' ')}</div>` : ''}
      </div>`;
      if (res?.available) toast('Ollama connection successful', 'success');
    } catch (err) {
      result.innerHTML = `<div class="alert alert-danger py-2 small">${esc(err.message)}</div>`;
      showError(err, 'Connection test');
    } finally { btn.disabled = false; }
  }
}

async function handleAction(e) {
  const btn = e.target.closest('[data-test],[data-edit],[data-delete]');
  if (!btn) return;
  const p = providers.find((x) => String(x.id) === String(btn.dataset.test || btn.dataset.edit || btn.dataset.delete));
  if (btn.dataset.edit) { openProviderModal(p, load); return; }
  if (btn.dataset.delete) {
    const ok = await confirmDialog({ title: `Delete ${p?.provider} / ${p?.model_name}?`, message: 'Remove this provider configuration?', confirmText: 'Delete' });
    if (!ok) return;
    try { await api.delete(`/ai/providers/${p.id}`); toast('Provider removed', 'success'); load(); }
    catch (err) { showError(err, 'Delete provider'); }
    return;
  }
  btn.disabled = true;
  try {
    const res = await api.post('/ai/providers/test', { id: p.id });
    toast(`${p.model_name}: ${res?.available ? `available (${res.latency_ms ?? '?'}ms, ${(res.models || []).length} models)` : 'unavailable'}`, res?.available ? 'success' : 'warning');
    load();
  } catch (err) { showError(err, 'Provider test'); btn.disabled = false; }
}

function openProviderModal(p = null, onSaved = () => {}) {
  const isEdit = !!p?.id;
  const body = `<form id="provider-form" novalidate><div class="row g-3">
    <div class="col-md-4">${formGroup('Provider', 'provider', `<select class="form-select" name="provider">
      ${['ollama', 'openai', 'groq', 'openai_compatible', 'custom'].map((v) => `<option ${v === (p?.provider || 'ollama') ? 'selected' : ''}>${v}</option>`).join('')}
    </select>`)}</div>
    <div class="col-md-4">${formGroup('Model name', 'model_name', `<input class="form-control" name="model_name" required value="${esc(p?.model_name || '')}">`, { required: true })}</div>
    <div class="col-md-4">${formGroup('Display name', 'display_name', `<input class="form-control" name="display_name" value="${esc(p?.display_name || '')}">`)}</div>
    <div class="col-12">${formGroup('Base URL', 'base_url', `<input class="form-control" name="base_url" value="${esc(p?.base_url || '')}" placeholder="http://127.0.0.1:11434">`)}</div>
    <div class="col-12">${formGroup('API key', 'api_key', `<input type="password" class="form-control" name="api_key" autocomplete="new-password" placeholder="${p?.has_api_key ? 'unchanged (leave blank to keep)' : 'Optional for local models'}">`, { hint: p?.has_api_key ? 'A key is already stored; leaving this blank keeps it unchanged.' : 'Stored encrypted server-side; never returned to the browser.' })}</div>
    <div class="col-md-3">${formGroup('Input cost / 1M', 'input_cost_per_1m', `<input type="number" step="0.000001" min="0" class="form-control" name="input_cost_per_1m" value="${esc(p?.input_cost_per_1m ?? 0)}">`)}</div>
    <div class="col-md-3">${formGroup('Output cost / 1M', 'output_cost_per_1m', `<input type="number" step="0.000001" min="0" class="form-control" name="output_cost_per_1m" value="${esc(p?.output_cost_per_1m ?? 0)}">`)}</div>
    <div class="col-md-3">${formGroup('Timeout (seconds)', 'timeout_seconds', `<input type="number" min="5" max="600" class="form-control" name="timeout_seconds" value="${esc(p?.timeout_seconds || 120)}">`)}</div>
    <div class="col-md-3 d-flex flex-column justify-content-end pb-2">
      <label class="form-check"><input class="form-check-input" type="checkbox" name="is_local" ${p?.is_local ? 'checked' : ''}><span class="form-check-label small">Local model</span></label>
      <label class="form-check"><input class="form-check-input" type="checkbox" name="is_enabled" ${p?.is_enabled !== false ? 'checked' : ''}><span class="form-check-label small">Enabled</span></label>
      <label class="form-check"><input class="form-check-input" type="checkbox" name="supports_tools" ${p?.supports_tools !== false ? 'checked' : ''}><span class="form-check-label small">Supports tools</span></label>
    </div>
  </div><div id="provider-form-error" class="alert alert-danger small mt-3 d-none"></div></form>`;

  modal({
    title: isEdit ? `Edit provider · ${p.display_name || p.model_name}` : 'Add AI Provider',
    size: 'lg',
    body,
    footer: `<button class="btn btn-light" data-bs-dismiss="modal">Cancel</button><button class="btn btn-primary" id="provider-save">${isEdit ? 'Save' : 'Add provider'}</button>`,
    onMount(el, { close }) {
      el.querySelector('#provider-save').addEventListener('click', async (btn) => {
        const form = el.querySelector('#provider-form');
        const data = Object.fromEntries(new FormData(form).entries());
        if (!data.api_key) delete data.api_key;
        if (isEdit) data.id = p.id;
        for (const k of ['is_local', 'is_enabled', 'supports_tools']) data[k] = !!data[k];
        btn.disabled = true;
        try { await api.post('/ai/providers', data); toast('Provider saved', 'success'); close(); onSaved(); }
        catch (err) {
          const box = el.querySelector('#provider-form-error');
          box.textContent = err.message; box.classList.remove('d-none'); btn.disabled = false;
        }
      });
    },
  });
}

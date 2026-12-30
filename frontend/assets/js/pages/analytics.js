import { api } from '../api.js';
import { store } from '../store.js';
import { esc, statusBadge, emptyState, loadingState, toast, showError, icon, formatNumber } from '../ui.js';

let unsub = null;
let data = null;

const TONES = ['primary', 'success', 'info', 'warning', 'purple', 'danger', 'dark', 'secondary'];

export async function renderAnalytics(mount) {
  unsub?.();
  mount.innerHTML = `<div class="page-container">
    <div class="d-flex align-items-center justify-content-between mb-3">
      <div><h4 class="fw-bold mb-0">Analytics</h4>
        <div class="text-muted small">Model usage, token consumption, estimated costs and workforce outcomes</div></div>
      <button class="btn btn-sm btn-outline-primary" id="an-refresh">${icon('arrow-repeat')} Refresh</button>
    </div>
    <div id="an-content">${loadingState('Loading analytics…')}</div>
  </div>`;
  mount.querySelector('#an-refresh').addEventListener('click', () => load(true));
  unsub = store.on('realtime:event', (e) => {
    if (e.detail.name === '_poll:dashboard' || e.detail.name === 'agent.task_completed') load();
  });
  await load();
  return { cleanup: () => { unsub?.(); unsub = null; } };
}

export async function load(notify = false) {
  const box = document.querySelector('#an-content');
  if (!box) return;
  try {
    data = await api.get('/analytics');
    render(box, data || {});
    if (notify) toast('Analytics refreshed', 'success');
  } catch (err) {
    box.innerHTML = `<div class="alert alert-danger d-flex align-items-center justify-content-between">${esc(err.message)}
      <button class="btn btn-sm btn-outline-danger" id="an-retry">Retry</button></div>`;
    box.querySelector('#an-retry')?.addEventListener('click', () => load());
    showError(err, 'Analytics');
  }
}

function rowSum(rows, ...keys) {
  return (Array.isArray(rows) ? rows : []).reduce((sum, r) => sum + keys.reduce((s, k) => s + (Number(r?.[k]) || 0), 0), 0);
}

function render(box, d) {
  const costs = d.costs || {};
  const usage = Array.isArray(d.usage_by_provider) ? d.usage_by_provider : [];
  const days = Array.isArray(d.tokens_by_day) ? d.tokens_by_day : [];
  const statusCounts = d.task_status_counts || {};
  const workload = Array.isArray(d.department_workload) ? d.department_workload : [];
  const agents = Array.isArray(d.top_agents) ? d.top_agents : [];

  const localTokens = usage.filter((u) => u.is_local || String(u.provider || '').toLowerCase().includes('ollama'))
    .reduce((s, u) => s + (Number(u.tokens ?? u.total_tokens) || 0), 0);
  const cloudTokens = usage.filter((u) => !u.is_local && !String(u.provider || '').toLowerCase().includes('ollama'))
    .reduce((s, u) => s + (Number(u.tokens ?? u.total_tokens) || 0), 0);
  const usageTotal = localTokens + cloudTokens || 1;
  const localPct = Math.round((localTokens / usageTotal) * 100);
  const cloudPct = 100 - localPct;

  const statusEntries = Object.entries(statusCounts).filter(([, v]) => Number(v) > 0);
  const statusMax = Math.max(1, ...statusEntries.map(([, v]) => Number(v) || 0));

  box.innerHTML = `
    <div class="row g-3 mb-3">
      ${metricCard('Total estimated cost', `$${formatNumber(costs.total ?? 0, 4)}`, 'bi-currency-dollar', 'primary', 'All model calls')}
      ${metricCard('Local cost', `$${formatNumber(costs.local ?? 0, 4)}`, 'bi-hdd', 'success', `${localPct}% of provider tokens`)}
      ${metricCard('Cloud cost', `$${formatNumber(costs.cloud ?? 0, 4)}`, 'bi-cloud', 'info', `${cloudPct}% of provider tokens`)}
      ${metricCard('Total tokens', formatNumber(costs.tokens ?? rowSum(usage, 'tokens', 'total_tokens')), 'bi-cpu', 'purple', 'Input + output')}
    </div>

    <div class="row g-3 mb-3">
      <div class="col-lg-7">
        <div class="card border-0 shadow-sm h-100"><div class="card-header bg-white border-0 fw-semibold pt-3">Local vs Cloud Token Usage</div>
          <div class="card-body">
            <div class="d-flex justify-content-between small mb-1"><span><i class="bi bi-hdd text-success me-1"></i>Local: ${formatNumber(localTokens)} tokens</span>
              <span><i class="bi bi-cloud text-info me-1"></i>Cloud: ${formatNumber(cloudTokens)} tokens</span></div>
            <div class="progress" style="height:14px">
              <div class="progress-bar bg-success" style="width:${localPct}%">${localPct > 12 ? localPct + '%' : ''}</div>
              <div class="progress-bar bg-info" style="width:${cloudPct}%">${cloudPct > 12 ? cloudPct + '%' : ''}</div>
            </div>
            <div class="small text-muted mt-2">Confidential tasks are blocked from cloud models unless explicitly consented by the CEO.</div>
            ${usage.length ? `<div class="table-responsive mt-3"><table class="table table-sm align-middle mb-0">
              <thead class="table-light"><tr><th>Provider</th><th>Model</th><th>Type</th><th class="text-end">Tokens</th><th class="text-end">Est. cost</th></tr></thead>
              <tbody>${usage.map((u) => `<tr>
                <td class="fw-semibold">${esc(u.provider || '—')}</td>
                <td>${esc(u.model_name || u.display_name || '—')}</td>
                <td>${u.is_local ? '<span class="badge bg-success-subtle text-success">Local</span>' : '<span class="badge bg-info-subtle text-info">Cloud</span>'}</td>
                <td class="text-end">${formatNumber(u.tokens ?? u.total_tokens ?? 0)}</td>
                <td class="text-end">$${formatNumber(u.estimated_cost ?? u.cost ?? 0, 4)}</td></tr>`).join('')}</tbody></table></div>`
              : emptyState('No provider usage recorded', 'Usage appears once employees start executing tasks.', 'bi-cpu')}
          </div></div>
      </div>
      <div class="col-lg-5">
        <div class="card border-0 shadow-sm h-100"><div class="card-header bg-white border-0 fw-semibold pt-3">Task Outcomes</div>
          <div class="card-body">${statusEntries.length ? statusEntries.map(([status, count], i) => `
            <div class="mb-3"><div class="d-flex justify-content-between small mb-1">
              <span>${statusBadge(status)}</span><strong>${formatNumber(count)}</strong></div>
              <div class="progress" style="height:7px"><div class="progress-bar bg-${TONES[i % TONES.length]}"
                style="width:${Math.round((Number(count) / statusMax) * 100)}%"></div></div></div>`).join('')
            : emptyState('No task outcomes yet', '', 'bi-pie-chart')}
          </div></div>
      </div>
    </div>

    <div class="row g-3 mb-3">
      <div class="col-lg-7">
        <div class="card border-0 shadow-sm h-100"><div class="card-header bg-white border-0 fw-semibold pt-3">Token Consumption by Day</div>
          <div class="card-body">${dayChart(days)}</div></div>
      </div>
      <div class="col-lg-5">
        <div class="card border-0 shadow-sm h-100"><div class="card-header bg-white border-0 fw-semibold pt-3">Department Workload</div>
          <div class="card-body">${workload.length ? workload.map((w, i) => {
            const count = Number(w.task_count ?? w.tasks ?? w.count ?? w.total ?? 0);
            const label = w.department?.name || w.name || w.department || 'Department';
            const color = w.department?.color || w.color || '#6366f1';
            return `<div class="d-flex align-items-center gap-2 mb-3">
              <span class="small text-truncate" style="min-width:130px">${esc(label)}</span>
              <div class="progress flex-grow-1" style="height:9px"><div class="progress-bar" style="width:${Math.min(100, count * 8)}%;background:${esc(color)}"></div></div>
              <span class="small fw-semibold" style="min-width:28px;text-align:right">${formatNumber(count)}</span>
            </div>`;
          }).join('') : emptyState('No department workload data', '', 'bi-diagram-3')}
          </div></div>
      </div>
    </div>

    <div class="card border-0 shadow-sm"><div class="card-header bg-white border-0 fw-semibold pt-3">Top Agents</div>
      <div class="table-responsive">${agents.length ? `<table class="table table-hover align-middle small mb-0">
        <thead class="table-light"><tr><th>#</th><th>Agent</th><th>Department</th><th class="text-end">Tasks</th><th class="text-end">Completed</th><th class="text-end">Failed</th><th class="text-end">Tokens</th><th class="text-end">Est. cost</th></tr></thead>
        <tbody>${agents.map((a, i) => `<tr>
          <td class="text-muted">${i + 1}</td>
          <td class="fw-semibold">${esc(a.name || a.agent?.name || `Employee #${a.agent_id ?? a.id ?? '?'}`)}</td>
          <td>${esc(a.department?.name || a.department || '—')}</td>
          <td class="text-end">${formatNumber(a.total_tasks ?? a.tasks ?? 0)}</td>
          <td class="text-end text-success">${formatNumber(a.completed_tasks ?? a.completed ?? 0)}</td>
          <td class="text-end text-danger">${formatNumber(a.failed_tasks ?? a.failed ?? 0)}</td>
          <td class="text-end">${formatNumber(a.total_tokens ?? a.tokens ?? 0)}</td>
          <td class="text-end">$${formatNumber(a.estimated_cost ?? a.cost ?? 0, 4)}</td></tr>`).join('')}</tbody></table>`
        : emptyState('No agent statistics yet', '', 'bi-trophy')}</div></div>
  `;
}

function metricCard(label, value, iconName, tone, hint) {
  return `<div class="col-6 col-xl-3"><div class="card border-0 shadow-sm h-100">
    <div class="card-body p-3"><div class="d-flex align-items-center justify-content-between">
      <span class="small text-muted">${esc(label)}</span><span class="aio-metric-icon bg-${tone}-subtle text-${tone}"><i class="bi ${iconName}"></i></span></div>
      <div class="fs-4 fw-bold mt-2 text-truncate">${esc(value)}</div>
      <div class="small text-muted">${esc(hint)}</div></div></div></div>`;
}

function dayChart(days) {
  if (!days.length) return emptyState('No daily token data', 'Charts populate as tasks are executed.', 'bi-bar-chart');
  const rows = days.slice(-14).map((d) => ({
    label: String(d.date || d.day || '').slice(5, 10),
    value: Number(d.tokens ?? d.total_tokens ?? 0),
    cost: Number(d.estimated_cost ?? d.cost ?? 0),
  }));
  const max = Math.max(1, ...rows.map((r) => r.value));
  const width = 560;
  const height = 200;
  const pad = 28;
  const inner = width - pad * 2;
  const step = inner / rows.length;
  const barW = Math.max(8, Math.min(34, step * 0.62));
  const bars = rows.map((r, i) => {
    const h = Math.max(2, (r.value / max) * (height - pad * 2 - 20));
    const x = pad + i * step + (step - barW) / 2;
    const y = height - pad - h;
    return `<g><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="#6366f1">
      <title>${esc(r.label)}: ${formatNumber(r.value)} tokens · $${formatNumber(r.cost, 4)}</title></rect>
      <text x="${(x + barW / 2).toFixed(1)}" y="${height - 8}" font-size="10" text-anchor="middle" fill="#64748b">${esc(r.label)}</text></g>`;
  }).join('');
  return `<div class="table-responsive"><svg viewBox="0 0 ${width} ${height}" class="w-100" style="min-width:340px;max-height:230px" role="img" aria-label="Tokens by day">
    <line x1="${pad}" y1="${height - pad}" x2="${width - pad}" y2="${height - pad}" stroke="#e2e8f0"/>
    <text x="${pad}" y="14" font-size="10" fill="#64748b">Max: ${formatNumber(max)} tokens</text>${bars}</svg></div>`;
}

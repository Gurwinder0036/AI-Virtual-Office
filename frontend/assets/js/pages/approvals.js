import { api } from '../api.js';
import { esc, safeMarkdown, statusBadge, emptyState, loadingState, toast, showError, icon, modal, formatDate, formatRelative } from '../ui.js';

let statusFilter = 'PENDING';

export async function renderApprovals(mount) {
  mount.innerHTML = `<div class="page-container">
    <div class="d-flex align-items-center justify-content-between mb-3">
      <div><h4 class="fw-bold mb-0">Approvals</h4><div class="text-muted small">CEO review of task deliveries, tool actions and external requests</div></div>
      <select class="form-select form-select-sm" id="appr-status" style="max-width:180px">
        ${['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', ''].map((s) => `<option value="${s}" ${s === 'PENDING' ? 'selected' : ''}>${s || 'All statuses'}</option>`).join('')}
      </select>
    </div>
    <div id="appr-content">${loadingState('Loading approvals…')}</div>
  </div>`;
  mount.querySelector('#appr-status').addEventListener('change', (e) => { statusFilter = e.target.value; load(); });
  mount.querySelector('#appr-content').addEventListener('click', handleAction);
  await load();
}

export async function load() {
  const box = document.querySelector('#appr-content');
  if (!box) return;
  try {
    const res = await api.list('/approvals', statusFilter ? { status: statusFilter } : {});
    const list = res.items;
    box.innerHTML = list.length ? `<div class="row g-3">${list.map(card).join('')}</div>`
      : emptyState('No approvals', 'Nothing waiting for your decision in this filter.', 'bi-patch-check');
    storePending(list.filter((a) => a.status === 'PENDING').length);
  } catch (err) { box.innerHTML = `<div class="alert alert-danger mb-0">${esc(err.message)}</div>`; }
}

function storePending(n) {
  import('../store.js').then(({ store }) => store.set('pendingApprovals', n));
}

function card(a) {
  const payload = a.payload || {};
  const deliverables = Array.isArray(payload.deliverables) ? payload.deliverables : [];
  const preview = payload.summary || payload.description || payload.content || a.description || '';
  return `<div class="col-lg-6">
    <div class="card border-0 shadow-sm h-100"><div class="card-body p-3">
      <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
        <div><div class="fw-bold">${esc(a.title || `Approval #${a.id}`)}</div>
          <div class="small text-muted">${esc(a.type || '')} · #${a.id} · ${formatRelative(a.created_at)}</div></div>
        ${statusBadge(a.status)}
      </div>
      ${a.description ? `<div class="small mb-2">${esc(a.description)}</div>` : ''}
      ${preview ? `<div class="aio-markdown small bg-light p-2 rounded mb-2" style="max-height:140px;overflow:auto">${safeMarkdown(String(preview).slice(0, 4000))}</div>` : ''}
      ${deliverables.length ? `<div class="small mb-2"><strong>Deliverables:</strong> ${deliverables.map((d) => `<span class="badge bg-light text-dark border">${esc(typeof d === 'string' ? d : (d.name || d.path || 'file'))}</span>`).join(' ')}</div>` : ''}
      ${a.requested_by_agent ? `<div class="small text-muted mb-2">Requested by ${esc(a.requested_by_agent.name)}</div>` : ''}
      ${a.decision_notes ? `<div class="small text-muted mb-2">Decision notes: ${esc(a.decision_notes)}</div>` : ''}
      <div class="d-flex gap-2 mt-3">
        ${a.status === 'PENDING' ? `<button class="btn btn-sm btn-success" data-decision="approve" data-id="${a.id}">${icon('check2-circle')} Approve</button>
          <button class="btn btn-sm btn-outline-danger" data-decision="reject" data-id="${a.id}">${icon('x-circle')} Reject</button>` : ''}
        <button class="btn btn-sm btn-outline-secondary" data-inspect="${a.id}">Inspect payload</button>
      </div>
    </div></div></div>`;
}

async function handleAction(e) {
  const btn = e.target.closest('[data-decision],[data-inspect]');
  if (!btn) return;
  if (btn.dataset.inspect) {
    const res = await api.list('/approvals', statusFilter ? { status: statusFilter } : {});
    const a = res.items.find((x) => String(x.id) === String(btn.dataset.inspect));
    modal({
      title: `Approval #${a?.id || ''} · Payload`,
      size: 'lg',
      body: `<pre class="bg-light p-3 rounded small mb-0" style="max-height:60vh;overflow:auto">${esc(JSON.stringify(a?.payload || a || {}, null, 2))}</pre>`,
      footer: '<button class="btn btn-light" data-bs-dismiss="modal">Close</button>',
    });
    return;
  }
  const decision = btn.dataset.decision;
  const id = btn.dataset.id;
  modal({
    title: decision === 'approve' ? 'Approve request' : 'Reject request',
    size: 'sm',
    body: `<form id="decision-form">
      <label class="form-label small">Decision notes (optional)</label>
      <textarea class="form-control" name="decision_notes" rows="3" placeholder="Add context for the audit log…"></textarea>
    </form>`,
    footer: `<button class="btn btn-light" data-bs-dismiss="modal">Cancel</button>
      <button class="btn ${decision === 'approve' ? 'btn-success' : 'btn-danger'}" id="decision-submit">${decision === 'approve' ? 'Approve' : 'Reject'}</button>`,
    onMount(el, { close }) {
      el.querySelector('#decision-submit').addEventListener('click', async (submit) => {
        submit.disabled = true;
        const notes = el.querySelector('[name="decision_notes"]').value.trim();
        try {
          await api.post(`/approvals/${id}/${decision}`, { decision_notes: notes });
          toast(`Approval ${decision}d`, decision === 'approve' ? 'success' : 'warning');
          close(); load();
        } catch (err) { showError(err, decision); submit.disabled = false; }
      });
    },
  });
}

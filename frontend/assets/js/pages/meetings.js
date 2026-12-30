import { api } from '../api.js';
import { esc, safeMarkdown, statusBadge, emptyState, loadingState, toast, showError, icon, modal, confirmDialog, formatDate, formatRelative, avatarBubble } from '../ui.js';
import { openTaskCreateModal } from '../modals/taskModal.js';
import { store } from '../store.js';

let pollTimers = [];

export async function renderMeetings(mount) {
  cleanupMeetings();
  mount.innerHTML = `<div class="page-container">
    <div class="d-flex align-items-center justify-content-between mb-3">
      <div><h4 class="fw-bold mb-0">Meetings</h4><div class="text-muted small">Run multi-agent discussions with live transcript, summary and action items</div></div>
      <button class="btn btn-primary btn-sm" id="meeting-create">${icon('plus-lg')} Schedule Meeting</button>
    </div>
    <div id="meeting-content">${loadingState('Loading meetings…')}</div>
  </div>`;
  mount.querySelector('#meeting-create').addEventListener('click', () => openMeetingCreateModal(load));
  mount.querySelector('#meeting-content').addEventListener('click', handleAction);
  await load();
  return { cleanup: cleanupMeetings };
}

export function cleanupMeetings() {
  pollTimers.forEach(clearInterval); pollTimers = [];
}

export async function load() {
  const box = document.querySelector('#meeting-content');
  if (!box) return;
  try {
    const res = await api.list('/meetings');
    const list = res.items;
    box.innerHTML = list.length ? `<div class="row g-3">${list.map(card).join('')}</div>`
      : emptyState('No meetings scheduled', 'Create a meeting to bring employees together.', 'bi-camera-video');
  } catch (err) { box.innerHTML = `<div class="alert alert-danger mb-0">${esc(err.message)}</div>`; }
}

function card(m) {
  const active = ['STARTING', 'IN_PROGRESS'].includes(String(m.status || '').toUpperCase());
  const parts = m.participants || m.participant_ids || [];
  return `<div class="col-lg-6">
    <div class="card border-0 shadow-sm h-100"><div class="card-body p-3">
      <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
        <div><div class="fw-bold">${esc(m.title || 'Untitled meeting')}</div>
          <div class="small text-muted">#${m.id} · ${formatDate(m.created_at)}</div></div>
        ${statusBadge(m.status)}
      </div>
      <div class="small mb-2">${esc((m.topic || '').slice(0, 220))}</div>
      <div class="small text-muted mb-2">${icon('people')} ${parts.length} participants ${m.project ? `· ${icon('folder2')} ${esc(m.project.name)}` : ''}</div>
      <div class="d-flex flex-wrap gap-2 mt-3">
        <button class="btn btn-sm btn-outline-primary" data-detail="${m.id}">${icon('eye')} Details</button>
        ${m.status === 'SCHEDULED' ? `<button class="btn btn-sm btn-success" data-cmd="start" data-id="${m.id}">${icon('play-circle')} Start</button>` : ''}
        ${active ? `<button class="btn btn-sm btn-danger" data-cmd="end" data-id="${m.id}">${icon('stop-circle')} End</button>` : ''}
        ${['SCHEDULED', 'STARTING', 'IN_PROGRESS'].includes(m.status) ? `<button class="btn btn-sm btn-outline-danger" data-cmd="cancel" data-id="${m.id}">Cancel</button>` : ''}
      </div>
    </div></div></div>`;
}

async function handleAction(e) {
  const btn = e.target.closest('[data-detail],[data-cmd]');
  if (!btn) return;
  if (btn.dataset.detail) { openMeetingDetail(Number(btn.dataset.detail)); return; }
  const id = btn.dataset.id;
  const cmd = btn.dataset.cmd;
  if (cmd === 'cancel') {
    const ok = await confirmDialog({ title: 'Cancel meeting?', message: 'Cancel this meeting?', confirmText: 'Cancel meeting' });
    if (!ok) return;
  }
  btn.disabled = true;
  try {
    await api.post(`/meetings/${id}/${cmd}`, {});
    toast(`Meeting ${cmd}ed`, 'success');
    load();
  } catch (err) { showError(err, `Meeting ${cmd}`); btn.disabled = false; }
}

export async function openMeetingCreateModal(onSaved = () => {}) {
  const [employees, projects, layout] = await Promise.all([
    api.list('/employees').catch(() => ({ items: [] })),
    api.list('/projects').catch(() => ({ items: [] })),
    api.get('/office/layout').catch(() => null),
  ]);
  const rooms = (layout?.meeting_seats || []).filter((s, i, arr) => arr.findIndex((x) => x.zone_code === s.zone_code) === i);
  const body = `<form id="meeting-form" novalidate>
    <div class="row g-3">
      <div class="col-md-8"><label class="form-label small fw-semibold">Title</label><input class="form-control" name="title" required placeholder="Sprint planning"></div>
      <div class="col-md-4"><label class="form-label small fw-semibold">Max rounds</label><select class="form-select" name="max_rounds"><option value="1">1</option><option value="2">2</option></select></div>
      <div class="col-12"><label class="form-label small fw-semibold">Topic / agenda</label><textarea class="form-control" name="topic" rows="3" required placeholder="What should the team discuss?"></textarea></div>
      <div class="col-md-6"><label class="form-label small fw-semibold">Project</label><select class="form-select" name="project_id"><option value="">None</option>
        ${projects.items.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></div>
      <div class="col-md-6"><label class="form-label small fw-semibold">Meeting room</label><select class="form-select" name="room_location_id"><option value="">Default meeting table</option>
        ${rooms.map((r) => `<option value="${r.id}">${esc(r.name || r.code)}</option>`).join('')}</select></div>
      <div class="col-12"><label class="form-label small fw-semibold">Participants</label>
        <div class="row g-1" style="max-height:210px;overflow:auto">
          ${employees.items.map((e) => `<div class="col-md-4"><label class="d-flex align-items-center gap-2 small border rounded p-1">
            <input type="checkbox" class="form-check-input mt-0" name="participant_ids[]" value="${e.id}">
            ${avatarBubble(e.name, e.department?.color || '#6366f1', 22)}<span class="text-truncate">${esc(e.name)}</span></label></div>`).join('')}
        </div></div>
    </div>
    <div id="meeting-form-error" class="alert alert-danger small mt-3 d-none"></div>
  </form>`;

  modal({
    title: 'Schedule Meeting',
    size: 'lg',
    body,
    footer: `<button class="btn btn-light" data-bs-dismiss="modal">Cancel</button><button class="btn btn-primary" id="meeting-save">Create meeting</button>`,
    onMount(el, { close }) {
      el.querySelector('#meeting-save').addEventListener('click', async (btn) => {
        const form = el.querySelector('#meeting-form');
        const data = Object.fromEntries(new FormData(form).entries());
        const ids = Array.from(form.querySelectorAll('[name="participant_ids[]"]:checked')).map((c) => Number(c.value));
        const payload = {
          title: data.title, topic: data.topic, max_rounds: Number(data.max_rounds || 1),
          participant_ids: ids, employee_ids: ids,
        };
        if (data.project_id) payload.project_id = Number(data.project_id);
        if (data.room_location_id) payload.room_location_id = Number(data.room_location_id);
        if (!payload.title?.trim() || !payload.topic?.trim() || !ids.length) {
          const err = el.querySelector('#meeting-form-error');
          err.textContent = 'Title, topic and at least one participant are required.';
          err.classList.remove('d-none');
          return;
        }
        btn.disabled = true;
        try { await api.post('/meetings', payload); toast('Meeting created', 'success'); close(); onSaved(); }
        catch (err) {
          const box = el.querySelector('#meeting-form-error');
          box.textContent = err.message; box.classList.remove('d-none'); btn.disabled = false;
        }
      });
    },
  });
}

export async function openMeetingDetail(id) {
  let m;
  try { m = await api.get(`/meetings/${id}`); }
  catch (err) { showError(err, 'Meeting detail'); return; }
  const meeting = m?.meeting || m;
  const summary = await api.get(`/meetings/${id}/summary`).catch(() => null);
  let timer = null;

  const modalRef = modal({
    title: `${meeting.title || 'Meeting'} · #${meeting.id}`,
    size: 'xl',
    body: '<div id="meeting-detail-body">' + meetingHtml(meeting, summary) + '</div>',
    footer: `<button class="btn btn-light" data-bs-dismiss="modal">Close</button>`,
    onMount(el, { close }) {
      el.querySelector('#meeting-detail-body').addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-mcmd],[data-action-item]');
        if (!btn) return;
        if (btn.dataset.mcmd) {
          const cmd = btn.dataset.mcmd;
          btn.disabled = true;
          try { await api.post(`/meetings/${id}/${cmd}`, {}); toast(`Meeting ${cmd}ed`, 'success'); close(); load(); }
          catch (err) { showError(err, `Meeting ${cmd}`); btn.disabled = false; }
        } else if (btn.dataset.actionItem) {
          try {
            const item = JSON.parse(btn.dataset.actionItem);
            close();
            openTaskCreateModal(meeting.project_id || null, [], load);
            setTimeout(() => {
              const f = document.querySelector('#task-create-form');
              if (f) { f.elements.title.value = item.title || 'Meeting action item'; f.elements.description.value = item.description || ''; }
            }, 250);
          } catch { /* ignore */ }
        }
      });
      if (['STARTING', 'IN_PROGRESS'].includes(String(meeting.status || '').toUpperCase())) {
        timer = setInterval(async () => {
          const box = el.querySelector('#meeting-detail-body');
          if (!box || !box.isConnected) { clearInterval(timer); return; }
          try {
            const fresh = await api.get(`/meetings/${id}`);
            const sum = await api.get(`/meetings/${id}/summary`).catch(() => null);
            box.innerHTML = meetingHtml(fresh?.meeting || fresh, sum);
            if (!['STARTING', 'IN_PROGRESS'].includes(String((fresh?.meeting || fresh).status || '').toUpperCase())) {
              clearInterval(timer);
              load();
            }
          } catch { /* ignore transient poll errors */ }
        }, 4000);
        pollTimers.push(timer);
      }
    },
  });
  return modalRef;
}

function meetingHtml(m, summary) {
  const active = ['STARTING', 'IN_PROGRESS'].includes(String(m.status || '').toUpperCase());
  const participants = Array.isArray(m.participants) ? m.participants : [];
  const transcript = Array.isArray(m.transcript) ? m.transcript : (summary?.transcript || []);
  const sum = m.summary || summary?.summary || '';
  const actions = Array.isArray(m.action_items) ? m.action_items : (summary?.action_items || []);
  return `<div class="d-flex align-items-center gap-2 mb-2">${statusBadge(m.status)}
    ${active ? '<span class="small text-info"><span class="spinner-border spinner-border-sm me-1"></span>Auto-refreshing every 4s…</span>' : ''}</div>
    <div class="small mb-3">${esc(m.topic || '')}</div>
    <div class="row g-3">
      <div class="col-lg-7">
        <h6 class="fw-semibold">Transcript (${transcript.length})</h6>
        ${transcript.length ? `<div class="aio-feed" style="max-height:340px;overflow:auto">${transcript.map((t) => `<div class="d-flex gap-2 mb-3">
          ${avatarBubble(t.speaker_name || t.name || 'Agent', t.color || '#6366f1', 30)}
          <div class="flex-grow-1 small"><div><strong>${esc(t.speaker_name || t.name || `Agent #${t.agent_id}`)}</strong>
            <span class="text-muted ms-2">${formatRelative(t.created_at || t.timestamp)}</span></div>
            <div class="aio-markdown">${safeMarkdown(t.content || t.message || '')}</div></div></div>`).join('')}</div>`
          : emptyState('No transcript yet', active ? 'Agents are speaking now…' : 'Start the meeting to generate a transcript.', 'bi-chat-left-text')}
      </div>
      <div class="col-lg-5">
        <h6 class="fw-semibold">Participants</h6>
        <div class="d-flex flex-wrap gap-2 mb-3">${participants.length ? participants.map((p) => {
          const a = p.agent || p;
          return `<span class="badge bg-light text-dark border d-inline-flex align-items-center gap-1 py-2 px-2">
            ${avatarBubble(a.name || `Agent #${p.agent_id}`, a.department?.color || '#6366f1', 22)} ${esc(a.name || `Agent #${p.agent_id}`)}
            ${p.status ? `<small class="text-muted">${esc(p.status)}</small>` : ''}</span>`;
        }).join('') : (m.participant_ids || []).map((pid) => `<span class="badge bg-light text-dark border">Agent #${pid}</span>`).join(' ') || 'None'}</div>
        <h6 class="fw-semibold">Summary</h6>
        ${sum ? `<div class="aio-markdown small bg-light p-2 rounded mb-3">${safeMarkdown(sum)}</div>` : '<div class="small text-muted mb-3">No summary yet.</div>'}
        <h6 class="fw-semibold">Action Items</h6>
        ${actions.length ? actions.map((a) => `<div class="d-flex justify-content-between align-items-start small border-bottom py-2 gap-2">
          <div><strong>${esc(a.title || '')}</strong><div class="text-muted">${esc(a.description || '')}</div></div>
          <button class="btn btn-xs btn-outline-primary flex-shrink-0" data-action-item="${esc(JSON.stringify(a))}">Task</button></div>`).join('')
          : '<div class="small text-muted">No action items yet.</div>'}
      </div>
    </div>
    <div class="d-flex gap-2 mt-3">
      ${m.status === 'SCHEDULED' ? `<button class="btn btn-sm btn-success" data-mcmd="start">Start meeting</button>` : ''}
      ${active ? `<button class="btn btn-sm btn-danger" data-mcmd="end">End meeting</button>` : ''}
      ${['SCHEDULED', 'STARTING', 'IN_PROGRESS'].includes(m.status) ? `<button class="btn btn-sm btn-outline-danger" data-mcmd="cancel">Cancel meeting</button>` : ''}
    </div>`;
}

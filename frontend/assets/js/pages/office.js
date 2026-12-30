import { api } from '../api.js';
import { store } from '../store.js';
import { esc, safeMarkdown, statusBadge, formatRelative, titleCase, toast, showError, icon, avatarBubble, emptyState } from '../ui.js';
import { normalizeEvent } from '../realtime.js';
import { OfficeScene } from '../../../office/scenes/OfficeScene.js';
import { fallbackLayout } from '../../../office/scenes/layout.js';
import { STATUS_RING_COLORS } from '../../../office/avatars/AvatarFactory.js';

let scene = null;
let unsubs = [];
let positions = [];
let departments = [];
let layout = null;
let selectedId = null;
let refreshTimer = null;
let locale = { labels: new Map(), bubbles: new Map(), badges: new Map() };

const STATE_LEGEND = Object.entries(STATUS_RING_COLORS);

export async function renderOffice(mount) {
  cleanupOffice();
  mount.innerHTML = `<div class="office-page d-flex flex-column" style="min-height:calc(100vh - 60px)">
    <div class="office-toolbar d-flex flex-wrap align-items-center gap-2 px-3 py-2 bg-white border-bottom">
      <div class="d-flex align-items-center gap-2 me-auto">
        <span class="fw-bold"><i class="bi bi-buildings text-primary me-1"></i>Virtual Office</span>
        <span id="office-warning" class="badge text-bg-warning d-none"><i class="bi bi-exclamation-triangle me-1"></i>Fallback layout (API unavailable)</span>
      </div>
      <select id="office-employee-jump" class="form-select form-select-sm" style="width:auto"><option value="">Jump to employee…</option></select>
      <select id="office-zone" class="form-select form-select-sm" style="width:auto"><option value="">All zones</option></select>
      <select id="office-status" class="form-select form-select-sm" style="width:auto">
        <option value="">All states</option>${STATE_LEGEND.map(([s]) => `<option value="${s}">${titleCase(s)}</option>`).join('')}
      </select>
      <button class="btn btn-sm btn-outline-secondary" id="office-reset">${icon('arrow-counterclockwise')} Reset view</button>
      <button class="btn btn-sm btn-outline-primary" id="office-refresh">${icon('arrow-repeat')} Sync</button>
    </div>
    <div id="meeting-banner" class="alert alert-purple d-none mb-0 rounded-0 py-2 px-3"></div>
    <div class="office-main flex-grow-1 position-relative d-flex">
      <div id="office-stage" class="office-stage flex-grow-1 position-relative">
        <div id="office-labels" class="office-labels position-absolute top-0 start-0 w-100 h-100 pe-none"></div>
        <div id="office-tooltip" class="office-tooltip position-absolute d-none"></div>
        <div id="office-loading" class="office-loading position-absolute top-50 start-50 translate-middle text-center">
          <div class="spinner-border text-primary mb-2"></div><div class="small text-muted">Building virtual office…</div>
        </div>
        <div class="office-legend position-absolute bottom-0 start-0 m-3 p-2 bg-white bg-opacity-75 rounded shadow-sm d-flex flex-wrap gap-2">
          ${STATE_LEGEND.map(([s, c]) => `<span class="legend-item"><i class="legend-dot" style="background:${c}"></i>${titleCase(s)}</span>`).join('')}
        </div>
      </div>
      <aside id="office-detail" class="office-detail bg-white border-start p-3 d-none d-lg-block" style="width:320px;overflow:auto">
        ${emptyState('Select an employee', 'Click any avatar in the 3D office to inspect status and actions.', 'bi-person-workspace')}
      </aside>
    </div>
    <div class="office-ticker bg-dark text-white small px-3 py-2 d-flex align-items-center gap-2 overflow-hidden">
      <span class="badge text-bg-primary flex-shrink-0">LIVE</span>
      <div id="office-ticker-text" class="text-truncate">Waiting for office events…</div>
    </div>
  </div>`;

  const stage = mount.querySelector('#office-stage');
  const labelLayer = mount.querySelector('#office-labels');
  const tooltip = mount.querySelector('#office-tooltip');
  const detail = mount.querySelector('#office-detail');

  locale = { labels: new Map(), bubbles: new Map(), badges: new Map() };

  scene = new OfficeScene(stage, {
    onSelect: (hit) => {
      if (hit.type === 'agent') {
        selectAgent(hit.id);
      } else if (hit.type === 'zone') {
        const center = layout?.zoneCenters?.get(hit.code);
        if (center) { scene.focusOn(center.x, center.z, 1.9); ticker(`Focused zone: ${center.name}`); }
      }
    },
    onHover: (hit, cx, cy) => {
      if (!hit) { tooltip.classList.add('d-none'); return; }
      const rect = stage.getBoundingClientRect();
      let text = hit.type === 'zone' ? (layout?.zoneCenters?.get(hit.code)?.name || hit.code) : '';
      if (hit.type === 'agent') {
        const p = positions.find((x) => String(x.agent_id ?? x.id) === String(hit.id));
        text = p ? `${p.name} · ${titleCase(p.status || 'IDLE')}${p.current_activity ? ' · ' + p.current_activity : ''}` : `Employee #${hit.id}`;
      }
      tooltip.textContent = text;
      tooltip.classList.remove('d-none');
      tooltip.style.left = `${Math.min(cx - rect.left + 14, rect.width - 220)}px`;
      tooltip.style.top = `${Math.max(8, cy - rect.top - 34)}px`;
    },
    onArrival: (agentId, pos, nextAnimation) => {
      const p = positions.find((x) => String(x.agent_id ?? x.id) === String(agentId));
      if (p?.position) { p.position = pos; }
      locale.badges.delete(agentId);
      ticker(`${p?.name || 'Employee'} arrived at (${pos.x}, ${pos.z}) → ${titleCase(nextAnimation || 'WORKING')}`);
    },
    onFrame: () => updateOverlay(labelLayer),
  });

  mount.querySelector('#office-reset').addEventListener('click', () => scene.resetCamera());
  mount.querySelector('#office-refresh').addEventListener('click', () => syncAll(true));
  mount.querySelector('#office-zone').addEventListener('change', (e) => {
    const code = e.target.value;
    if (!code) { scene.resetCamera(); return; }
    const center = layout?.zoneCenters?.get(code);
    if (center) scene.focusOn(center.x, center.z, 2.0);
  });
  mount.querySelector('#office-employee-jump').addEventListener('change', (e) => {
    const id = Number(e.target.value);
    if (!id) return;
    selectAgent(id);
    e.target.value = '';
  });
  mount.querySelector('#office-status').addEventListener('change', () => updateOverlay(labelLayer));

  unsubs.push(store.on('realtime:event', (e) => handleRealtimeEvent(e.detail)));
  unsubs.push(store.on('change:departments', (d) => { departments = d || []; }));

  // Event delegation for detail panel actions
  detail.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn || selectedId === null) return;
    const action = btn.dataset.action;
    if (action === 'focus') {
      const p = positions.find((x) => String(x.agent_id ?? x.id) === String(selectedId));
      if (p?.position) scene.focusOn(p.position.x, p.position.z, 2.2);
    } else if (action === 'chat') {
      window.dispatchEvent(new CustomEvent('aio:open-chat', { detail: { agentId: Number(selectedId) } }));
    } else if (action === 'activity') {
      window.dispatchEvent(new CustomEvent('aio:open-employee', { detail: { id: Number(selectedId) } }));
    } else if (['start', 'pause', 'resume', 'stop'].includes(action)) {
      btn.disabled = true;
      const res = await api.post(`/employees/${selectedId}/${action}`, {})
        .then(() => ({ ok: true }))
        .catch((err) => ({ ok: false, err }));
      btn.disabled = false;
      if (res.ok) { toast(`Employee ${action}ed`, 'success'); syncPositions(); }
      else showError(res.err, `Runtime ${action}`);
    } else if (action === 'move') {
      const target = btn.dataset.target;
      btn.disabled = true;
      const res = await api.post(`/office/agents/${selectedId}/move`, { target })
        .then(() => ({ ok: true }))
        .catch((err) => ({ ok: false, err }));
      btn.disabled = false;
      if (res.ok) { toast(`Moving employee to ${target}`, 'success'); syncPositions(); }
      else showError(res.err, `Move to ${target}`);
    }
  });

  await syncAll();
  mount.querySelector('#office-loading')?.remove();
  return { cleanup: cleanupOffice };
}

export function cleanupOffice() {
  unsubs.forEach((u) => u());
  unsubs = [];
  clearInterval(refreshTimer);
  refreshTimer = null;
  if (scene) { scene.dispose(); scene = null; }
  selectedId = null;
}

export async function syncPositions() {
  try {
    positions = await api.get('/office/positions');
    store.set('positions', positions);
    if (scene) await scene.syncPositions(positions, departments);
    renderDetail();
  } catch (err) {
    showError(err, 'Office positions');
  }
  return positions;
}

export async function syncAll(notify = false) {
  try {
    const [lay, deps, pos] = await Promise.all([
      api.get('/office/layout'),
      api.get('/departments'),
      api.get('/office/positions'),
    ]);
    layout = lay;
    departments = Array.isArray(deps) ? deps : (deps?.data || []);
    positions = pos;
    store.patch({ layout, departments, positions });
    if (scene) {
      scene.loadLayout(layout);
      await scene.syncPositions(positions, departments);
    }
    populateZoneSelect();
    populateEmployeeJump();
    renderDetail();
    if (lay?.isFallback) document.querySelector('#office-warning')?.classList.remove('d-none');
    if (notify) toast('Office state synchronized', 'success');
  } catch (err) {
    layout = layout || fallbackLayout();
    document.querySelector('#office-warning')?.classList.remove('d-none');
    if (scene) scene.loadLayout(layout);
    populateZoneSelect();
    try {
      positions = await api.get('/office/positions');
      if (scene) await scene.syncPositions(positions, departments);
    } catch { /* error already for layout */ }
    showError(err, 'Office layout');
  }
}

function populateZoneSelect() {
  const select = document.querySelector('#office-zone');
  if (!select || !layout) return;
  const zones = layout.zones || [];
  select.innerHTML = '<option value="">All zones</option>' + zones.map((z) =>
    `<option value="${esc(z.zone_code || z.code)}">${esc(z.name || z.code || z.zone_code)}</option>`).join('');
}

function populateEmployeeJump() {
  const select = document.querySelector('#office-employee-jump');
  if (!select) return;
  select.innerHTML = '<option value="">Jump to employee…</option>' + (positions || []).map((p) =>
    `<option value="${esc(p.agent_id ?? p.id)}">${esc(p.name)} (${esc(p.designation || '')})</option>`).join('');
}

export function ticker(text) {
  const el = document.querySelector('#office-ticker-text');
  if (el) el.textContent = `[${new Date().toLocaleTimeString()}] ${text}`;
}

function handleRealtimeEvent(detail) {
  if (!detail || !scene) return;
  const { name, payload } = detail;
  const ev = normalizeEvent(name, payload);
  const id = ev.agentId;
  const p = positions.find((x) => String(x.agent_id ?? x.id) === String(id));
  const who = p?.name || ev.agent?.name || `Employee #${id || '?'}`;

  if (name === '_poll:positions') { syncPositions(); return; }
  if (name === '_poll:dashboard') return;

  // Live event ticker
  const readable = {
    'agent.online': `${who} came online`, 'agent.offline': `${who} went offline`,
    'agent.status_changed': `${who} → ${titleCase(ev.payload.status || ev.payload.animation_state || 'updated')}`,
    'agent.movement_started': `${who} is moving`, 'agent.movement_completed': `${who} arrived`,
    'agent.task_assigned': `${who} assigned to task #${ev.payload.task_id ?? '?'}`,
    'agent.task_started': `${who} started task #${ev.payload.task_id ?? '?'}`,
    'agent.task_progress': `${who} task progress ${ev.payload.progress ?? '?'}%`,
    'agent.task_completed': `${who} completed task #${ev.payload.task_id ?? '?'}`,
    'agent.task_failed': `${who} task #${ev.payload.task_id ?? '?'} failed`,
    'agent.message_received': `${who}: ${String(ev.payload.message || ev.payload.preview || '').slice(0, 90)}`,
    'meeting.started': `Meeting started: ${ev.payload.topic || ev.payload.title || ''}`,
    'meeting.ended': 'Meeting ended — participants returning to desks',
    'approval.required': `Approval required: ${ev.payload.title || 'New request'}`,
  };
  if (readable[name]) ticker(readable[name]);

  if (id !== undefined && id !== null) {
    const entry = scene.agents.get(id);
    if (entry) {
      if (ev.payload.animation_state || ev.payload.status) {
        entry.state.animation_state = ev.payload.animation_state || ev.payload.status;
        if (ev.payload.status) entry.state.status = ev.payload.status;
        entry.avatar.setStatus(entry.state.status);
      }
      if (ev.payload.current_activity) entry.state.current_activity = ev.payload.current_activity;

      if (name === 'agent.movement_started' && ev.destination) {
        if (ev.position && Number.isFinite(Number(ev.position.x))) {
          entry.group.position.set(Number(ev.position.x), 0, Number(ev.position.z));
        }
        scene.moveAgent(id, ev.destination, ev.payload.next_animation || 'WORKING');
      } else if (name === 'agent.movement_completed') {
        scene.movement.stop(id);
        const pos = ev.position || ev.destination || ev.payload.position;
        if (pos && Number.isFinite(Number(pos.x))) entry.group.position.set(Number(pos.x), 0, Number(pos.z));
        const nextAnim = ev.payload.next_animation || ev.payload.animation_state || ev.payload.status || 'IDLE';
        const nextStatus = ev.payload.status || (nextAnim === 'WORKING' ? 'WORKING' : (entry.state.status || 'IDLE'));
        entry.state = { ...entry.state, status: nextStatus, animation_state: nextAnim };
        entry.avatar.setStatus(nextStatus);
        scene.setAgentOverlayState(id, null);
      } else if (name === 'agent.task_progress') {
        locale.badges.set(id, `${Math.round(Number(ev.payload.progress) || 0)}%`);
      } else if (name === 'agent.task_completed') {
        locale.badges.delete(id);
        scene.setAgentOverlayState(id, { animation_state: 'COMPLETED' });
        setTimeout(() => scene?.setAgentOverlayState(id, null), 2800);
      } else if (name === 'agent.task_failed') {
        locale.badges.delete(id);
        scene.setAgentOverlayState(id, { animation_state: 'ERROR' });
        setTimeout(() => scene?.setAgentOverlayState(id, { animation_state: 'IDLE' }), 3500);
      } else if (name === 'agent.message_received') {
        const message = String(ev.payload.message || ev.payload.preview || 'New message').slice(0, 120);
        locale.bubbles.set(id, { text: message, until: Date.now() + 7000 });
      }
    }
  }

  if (name === 'meeting.started') {
    showMeetingBanner(ev.payload);
    const rawParts = Array.isArray(ev.payload.participants) && ev.payload.participants.length
      ? ev.payload.participants
      : (Array.isArray(ev.payload.participant_ids) ? ev.payload.participant_ids : []);
    const details = Array.isArray(ev.payload.participant_details) ? ev.payload.participant_details : [];
    const seats = layout?.meeting_seats || [];
    rawParts.forEach((part, i) => {
      const isObj = part !== null && typeof part === 'object';
      const partId = isObj ? (part.agent_id ?? part.id) : Number(part);
      const detail = details.find((d) => Number(d.id) === Number(partId));
      const pos = (isObj && (part.position || part.target)) || detail?.position || (seats.length ? seats[i % seats.length] : null);
      if (partId && pos && scene.agents.has(Number(partId))) {
        scene.moveAgent(Number(partId), pos, 'MEETING');
      }
    });
    toast(`Meeting started: ${ev.payload.topic || ev.payload.title || 'Live discussion'}`, 'info');
  } else if (name === 'meeting.ended') {
    document.querySelector('#meeting-banner')?.classList.add('d-none');
    syncPositions();
  } else if (name === 'approval.required') {
    toast(`Approval required: ${ev.payload.title || 'New approval'}`, 'warning');
    window.dispatchEvent(new CustomEvent('aio:refresh-notifications'));
  }

  if (['agent.status_changed', 'agent.online', 'agent.offline', 'agent.task_assigned', 'agent.task_started', 'agent.task_completed', 'agent.task_failed', 'meeting.ended'].includes(name)) {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => syncPositions(), 1200);
  }
  if (['agent.message_received', 'approval.required', 'agent.task_completed', 'agent.task_failed'].includes(name)) {
    window.dispatchEvent(new CustomEvent('aio:refresh-notifications'));
  }
}

function showMeetingBanner(payload) {
  const banner = document.querySelector('#meeting-banner');
  if (!banner) return;
  const source = Array.isArray(payload.participant_details) && payload.participant_details.length
    ? payload.participant_details
    : (Array.isArray(payload.participants) ? payload.participants : []);
  const names = source.map((p) => {
    if (p === null || typeof p !== 'object') return esc(`#${p}`);
    return esc(p.name || p.agent?.name || `#${p.agent_id ?? p.id}`);
  }).join(', ');
  banner.classList.remove('d-none');
  banner.innerHTML = `<i class="bi bi-camera-video me-2"></i><strong>Meeting in progress:</strong> ${esc(payload.topic || payload.title || 'Live meeting')}
    ${names ? `<span class="ms-2 opacity-75">· ${names}</span>` : ''}
    <a href="#/meetings" class="float-end text-white small">Open meetings →</a>`;
}

function updateOverlay(labelLayer) {
  if (!scene || !labelLayer) return;
  const statusFilter = document.querySelector('#office-status')?.value || '';
  const zoneFilter = document.querySelector('#office-zone')?.value || '';
  const now = Date.now();
  let html = '';
  for (const [id, entry] of scene.agents) {
    const p = positions.find((x) => String(x.agent_id ?? x.id) === String(id)) || {};
    if (statusFilter && String(p.status || entry.state.status).toUpperCase() !== statusFilter) continue;
    if (zoneFilter && p.desk?.zone_code && p.desk.zone_code !== zoneFilter && p.zone_code !== zoneFilter) continue;
    const pos = scene.agentScreenPosition(id, 2.15);
    if (!pos || !pos.visible) continue;
    const name = esc(p.name || `Employee #${id}`);
    const status = String(p.status || entry.state.status || 'IDLE');
    const color = STATUS_RING_COLORS[status] || '#94a3b8';
    const selected = String(selectedId) === String(id);
    const bubble = locale.bubbles.get(id);
    const bubbleHtml = bubble && bubble.until > now
      ? `<div class="aio-speech" style="bottom:calc(100% + 6px)">${esc(bubble.text)}</div>` : '';
    if (bubble && bubble.until <= now) locale.bubbles.delete(id);
    const badge = locale.badges.get(id);
    html += `<div class="aio-agent-label ${selected ? 'is-selected' : ''}" style="left:${pos.x}px;top:${pos.y}px" data-label-id="${id}">
      ${bubbleHtml}
      <div class="aio-name-pill"><span class="status-dot" style="background:${color}"></span>${name}${badge ? `<span class="aio-progress-badge">${esc(badge)}</span>` : ''}</div>
      <div class="aio-role-line">${esc(p.designation || '')}</div>
    </div>`;
  }
  labelLayer.innerHTML = html;
}

function selectAgent(id) {
  selectedId = id;
  scene?.setSelected(id);
  const p = positions.find((x) => String(x.agent_id ?? x.id) === String(id));
  if (p?.position) scene?.focusOn(p.position.x, p.position.z, 2.1);
  renderDetail();
}

function renderDetail() {
  const detail = document.querySelector('#office-detail');
  if (!detail) return;
  const p = positions.find((x) => String(x.agent_id ?? x.id) === String(selectedId));
  if (!p) {
    detail.innerHTML = emptyState('Select an employee', 'Click any avatar in the 3D office to inspect status and actions.', 'bi-person-workspace');
    return;
  }
  const color = p.color || p.department?.color || '#6366f1';
  const pos = p.position || { x: 0, z: 0 };
  const target = p.target || null;
  const runtime = p.runtime_state || 'running';
  detail.innerHTML = `<div class="d-flex align-items-center gap-3 mb-3">
      ${avatarBubble(p.name, color, 46)}
      <div class="min-w-0"><div class="fw-bold text-truncate">${esc(p.name)}</div>
        <div class="small text-muted">${esc(p.designation || '')}</div>
        <div class="small">${statusBadge(p.status || 'IDLE')} ${statusBadge(runtime, 'ms-1')}</div>
      </div>
    </div>
    <div class="small border-top pt-3 mb-3">
      <div class="d-flex justify-content-between mb-1"><span class="text-muted">Department</span><strong>${esc(p.department?.name || '—')}</strong></div>
      <div class="d-flex justify-content-between mb-1"><span class="text-muted">Animation</span><strong>${esc(titleCase(p.animation_state || p.status || 'IDLE'))}</strong></div>
      <div class="d-flex justify-content-between mb-1"><span class="text-muted">Activity</span><span class="text-end">${esc(p.current_activity || '—')}</span></div>
      <div class="d-flex justify-content-between mb-1"><span class="text-muted">Position</span><code>(${Number(pos.x).toFixed(1)}, ${Number(pos.z).toFixed(1)})</code></div>
      <div class="d-flex justify-content-between mb-1"><span class="text-muted">Destination</span>${target ? `<code>(${Number(target.x).toFixed(1)}, ${Number(target.z).toFixed(1)})</code>` : '<span class="text-muted">—</span>'}</div>
      <div class="d-flex justify-content-between mb-1"><span class="text-muted">Desk</span>${p.desk ? `<code>${esc(p.desk.location_id || p.desk.code || '')}</code>` : '<span class="text-muted">—</span>'}</div>
      <div class="d-flex justify-content-between"><span class="text-muted">Current task</span>${p.task_id ? `<a href="#/tasks?focus=${p.task_id}">#${p.task_id}</a>` : '<span class="text-muted">—</span>'}</div>
    </div>
    <div class="d-grid gap-2">
      <div class="btn-group btn-group-sm">
        <button class="btn btn-outline-success" data-action="start" ${runtime === 'running' ? 'disabled' : ''}>${icon('play-circle')} Start</button>
        <button class="btn btn-outline-warning" data-action="pause" ${runtime !== 'running' ? 'disabled' : ''}>${icon('pause-circle')} Pause</button>
        <button class="btn btn-outline-primary" data-action="resume" ${runtime !== 'paused' ? 'disabled' : ''}>${icon('play')} Resume</button>
        <button class="btn btn-outline-danger" data-action="stop" ${runtime === 'stopped' ? 'disabled' : ''}>${icon('stop-circle')} Stop</button>
      </div>
      <div class="btn-group btn-group-sm">
        <button class="btn btn-outline-secondary" data-action="move" data-target="desk" title="Send to workstation">${icon('laptop')} Desk</button>
        <button class="btn btn-outline-secondary" data-action="move" data-target="break" title="Send to break room">${icon('cup-hot')} Break</button>
        <button class="btn btn-outline-secondary" data-action="move" data-target="reception" title="Send to reception">${icon('door-open')} Reception</button>
      </div>
      <button class="btn btn-sm btn-outline-secondary" data-action="focus">${icon('crosshair')} Focus camera</button>
      <button class="btn btn-sm btn-outline-primary" data-action="chat">${icon('chat-dots')} Message employee</button>
      <button class="btn btn-sm btn-outline-dark" data-action="activity">${icon('person-lines-fill')} Full profile</button>
    </div>`;
}

export function officeExports() {
  return { syncPositions, syncAll, ticker };
}

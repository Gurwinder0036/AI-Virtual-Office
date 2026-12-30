import { api } from '../api.js';
import { store } from '../store.js';
import { esc, safeMarkdown, statusBadge, avatarBubble, emptyState, toast, showError, icon, formatRelative, debounce } from '../ui.js';

let selected = null; // { type: 'agent'|'channel', id, name, channel }
let search = '';
let unreadOnly = false;
let pollTimer = null;
let unsub = null;

export async function renderCommunication(mount, params) {
  cleanupCommunication();
  mount.innerHTML = `<div class="page-container">
    <div class="d-flex align-items-center justify-content-between mb-3">
      <div><h4 class="fw-bold mb-0">Communication Center</h4><div class="text-muted small">Direct employee conversations, channels and live agent messages</div></div>
      <button class="btn btn-sm btn-outline-secondary" id="msg-read-all">${icon('check2-all')} Mark all read</button>
    </div>
    <div class="card border-0 shadow-sm comm-layout">
      <div class="comm-sidebar border-end p-2">
        <div class="input-group input-group-sm mb-2"><span class="input-group-text">${icon('search')}</span>
          <input class="form-control" id="comm-search" placeholder="Search conversations…"></div>
        <div class="form-check form-switch small px-1 mb-2"><input class="form-check-input" type="checkbox" id="comm-unread">
          <label class="form-check-label" for="comm-unread">Unread only</label></div>
        <div id="comm-list" class="comm-list">${'<div class="text-center py-4 text-muted small">Loading…</div>'}</div>
      </div>
      <div class="comm-main d-flex flex-column">
        <div id="comm-header" class="comm-header border-bottom px-3 py-2 fw-semibold">Select a conversation</div>
        <div id="comm-thread" class="comm-thread p-3 flex-grow-1">${emptyState('Select a conversation', 'Choose an employee or channel to view messages.', 'bi-chat-dots')}</div>
        <form id="comm-composer" class="comm-composer border-top p-2">
          <div class="d-flex flex-wrap gap-2 mb-2">
            <select class="form-select form-select-sm" name="message_type" style="max-width:170px">
              ${['chat', 'info_request', 'review_request', 'resource_request', 'ownership_transfer', 'error_report', 'ceo_chat'].map((t) => `<option>${t}</option>`).join('')}
            </select>
            <select class="form-select form-select-sm" name="project_id" style="max-width:170px"><option value="">No project context</option></select>
            <select class="form-select form-select-sm" name="task_id" style="max-width:150px"><option value="">No task context</option></select>
          </div>
          <div class="input-group">
            <textarea class="form-control" name="message" rows="2" placeholder="Write a message… (Enter to send)" required></textarea>
            <button class="btn btn-primary" type="submit" id="comm-send">${icon('send')}</button>
          </div>
        </form>
      </div>
    </div>
  </div>`;

  mount.querySelector('#comm-search').addEventListener('input', debounce((e) => { search = e.target.value; loadConversations(); }, 250));
  mount.querySelector('#comm-unread').addEventListener('change', (e) => { unreadOnly = e.target.checked; loadConversations(); });
  mount.querySelector('#msg-read-all').addEventListener('click', async (btn) => {
    try { await api.post('/messages/read-all', {}); toast('All messages marked read', 'success'); refreshAll(); }
    catch (err) { showError(err, 'Mark all read'); }
  });
  mount.querySelector('#comm-composer').addEventListener('submit', sendMessage);
  mount.querySelector('#comm-composer textarea').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); mount.querySelector('#comm-composer').requestSubmit(); }
  });
  mount.querySelector('#comm-list').addEventListener('click', (e) => {
    const item = e.target.closest('[data-conv]');
    if (!item) return;
    try { selected = JSON.parse(item.dataset.conv); } catch { return; }
    loadThread();
    loadConversations();
  });

  unsub = store.on('realtime:event', (e) => {
    if (e.detail.name === 'agent.message_received' || e.detail.name === '_poll:dashboard') {
      loadConversations();
      loadThread(true);
    }
  });
  pollTimer = setInterval(() => {
    if (document.visibilityState === 'visible' && selected?.type === 'agent') loadThread(true);
  }, 6000);

  const [projects, tasks] = await Promise.all([
    api.list('/projects').catch(() => ({ items: [] })),
    api.list('/tasks').catch(() => ({ items: [] })),
  ]);
  const pSel = mount.querySelector('[name="project_id"]');
  const tSel = mount.querySelector('[name="task_id"]');
  pSel.innerHTML = '<option value="">No project context</option>' + projects.items.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
  tSel.innerHTML = '<option value="">No task context</option>' + tasks.items.map((t) => `<option value="${t.id}">#${t.id} ${esc(t.title)}</option>`).join('');

  await loadConversations();
  if (params?.agentId) {
    const agent = (store.get('employees') || []).find((e) => String(e.id) === String(params.agentId));
    selected = { type: 'agent', id: Number(params.agentId), name: agent?.name || `Employee #${params.agentId}`, avatar: agent?.avatar, color: agent?.department?.color };
  }
  if (!selected) {
    const first = document.querySelector('#comm-list [data-conv]');
    if (first) { try { selected = JSON.parse(first.dataset.conv); } catch { /* ignore */ } }
  }
  if (selected) loadThread();
  return { cleanup: cleanupCommunication };
}

export function cleanupCommunication() {
  clearInterval(pollTimer); pollTimer = null;
  if (unsub) { unsub(); unsub = null; }
}

function keyOf(c) { return `${c.type}:${c.id}`; }

export async function loadConversations() {
  const box = document.querySelector('#comm-list');
  if (!box) return;
  try {
    const [convs, employees] = await Promise.all([
      api.list('/conversations').catch(() => ({ items: [] })),
      api.list('/employees').catch(() => ({ items: [] })),
    ]);
    store.set('employees', employees.items);
    const items = [];
    const seen = new Set();
    (convs.items || []).forEach((c) => {
      const type = c.type === 'channel' || c.channel ? 'channel' : 'agent';
      const id = type === 'channel' ? (c.channel || c.name) : (c.agent_id ?? c.employee_id ?? c.agent?.id);
      if (id === undefined || id === null) return;
      const key = keyOf({ type, id });
      seen.add(type === 'agent' ? `agent:${id}` : `channel:${id}`);
      items.push({
        type, id,
        name: type === 'channel' ? String(c.channel || c.name || id) : (c.agent?.name || c.name || employees.items.find((e) => String(e.id) === String(id))?.name || `Employee #${id}`),
        status: c.agent?.status || c.status,
        color: c.agent?.department?.color || c.color,
        unread_count: c.unread_count || 0,
        last_message: c.last_message || c.preview || '',
      });
    });
    employees.items.forEach((e) => {
      const key = `agent:${e.id}`;
      if (!seen.has(key)) items.push({ type: 'agent', id: e.id, name: e.name, status: e.status, color: e.department?.color || e.color, unread_count: 0, last_message: '' });
    });
    const channels = await api.get('/channels').catch(() => []);
    (Array.isArray(channels) ? channels : (channels?.data || [])).forEach((ch) => {
      const name = typeof ch === 'string' ? ch : (ch.name || ch.channel);
      if (name && !items.some((i) => i.type === 'channel' && i.name === name)) {
        items.push({ type: 'channel', id: name, name, unread_count: 0, last_message: '' });
      }
    });

    const q = search.toLowerCase();
    const filtered = items.filter((i) => (!unreadOnly || i.unread_count > 0) && (!q || i.name.toLowerCase().includes(q) || String(i.last_message).toLowerCase().includes(q)));
    box.innerHTML = filtered.length ? filtered.map((c) => {
      const isActive = selected && keyOf(selected) === keyOf(c);
      return `<button class="list-group-item list-group-item-action d-flex align-items-center gap-2 px-2 py-2 border-0 rounded ${isActive ? 'active' : ''}" data-conv="${esc(JSON.stringify({ type: c.type, id: c.id, name: c.name, color: c.color }))}">
        ${c.type === 'agent' ? avatarBubble(c.name, c.color, 34) : `<span class="aio-avatar" style="--av-bg:#6366f1;width:34px;height:34px"><i class="bi bi-hash"></i></span>`}
        <span class="flex-grow-1 min-w-0 text-start">
          <span class="d-flex justify-content-between"><strong class="small text-truncate">${esc(c.name)}</strong>
            ${c.unread_count ? `<span class="badge rounded-pill text-bg-danger">${c.unread_count}</span>` : ''}</span>
          <span class="d-block small opacity-75 text-truncate">${esc(c.last_message || (c.status ? c.status.toLowerCase() : ''))}</span>
        </span></button>`;
    }).join('') : emptyState('No conversations', '', 'bi-chat-square');
    store.set('unreadMessages', items.reduce((s, c) => s + (c.unread_count || 0), 0));
  } catch (err) { box.innerHTML = `<div class="small text-danger p-2">${esc(err.message)}</div>`; }
}

async function loadThread(silent = false) {
  const thread = document.querySelector('#comm-thread');
  const header = document.querySelector('#comm-header');
  if (!thread || !selected) return;
  if (!silent) thread.innerHTML = '<div class="text-center py-4"><div class="spinner-border spinner-border-sm text-primary"></div></div>';
  const params = selected.type === 'agent' ? { agent_id: selected.id } : { channel: selected.name };
  if (search) params.search = search;
  try {
    const msgs = await api.list('/messages', params);
    const list = msgs.items;
    header.innerHTML = `<div class="d-flex align-items-center gap-2">
      ${selected.type === 'agent' ? avatarBubble(selected.name, selected.color, 30) : `<i class="bi bi-hash text-primary"></i>`}
      <span>${esc(selected.name)}</span>
      ${selected.type === 'agent' ? '<span class="small text-muted fw-normal">Direct AI chat — replies arrive asynchronously</span>' : ''}
    </div>`;
    if (!list.length) {
      thread.innerHTML = emptyState('No messages yet', 'Send a message to start this conversation.', 'bi-chat-dots');
      return;
    }
    const prevScroll = silent ? thread.scrollTop : Infinity;
    thread.innerHTML = list.map((m) => {
      const mine = (m.sender_user_id && !m.sender_agent_id) || m.is_ceo || m.sender_type === 'user';
      const senderName = m.sender_agent?.name || (mine ? 'You (CEO)' : m.sender_user?.name || 'System');
      return `<div class="d-flex mb-3 ${mine ? 'justify-content-end' : ''}">
        <div class="aio-msg ${mine ? 'aio-msg-mine' : 'aio-msg-them'}" data-msg-id="${m.id}" style="max-width:78%">
          <div class="d-flex align-items-center gap-2 mb-1 small">
            <strong>${esc(senderName)}</strong>
            ${m.message_type && m.message_type !== 'chat' ? `<span class="badge bg-light text-dark border">${esc(m.message_type)}</span>` : ''}
            <span class="opacity-75">${formatRelative(m.created_at)}</span>
            ${!m.is_read && !mine ? `<button class="btn btn-link btn-sm p-0 ms-auto" data-mark-read="${m.id}">mark read</button>` : ''}
          </div>
          <div class="aio-markdown small">${safeMarkdown(m.message || '')}</div>
        </div></div>`;
    }).join('');
    thread.scrollTop = prevScroll === Infinity ? thread.scrollHeight : prevScroll;
    thread.querySelectorAll('[data-mark-read]').forEach((b) => b.addEventListener('click', async () => {
      try { await api.post(`/messages/${b.dataset.markRead}/read`, {}); loadConversations(); loadThread(true); }
      catch (err) { showError(err, 'Mark read'); }
    }));
  } catch (err) { if (!silent) thread.innerHTML = `<div class="alert alert-danger small">${esc(err.message)}</div>`; }
}

async function sendMessage(e) {
  e.preventDefault();
  if (!selected) { toast('Select a conversation first', 'warning'); return; }
  const form = e.target;
  const btn = form.querySelector('#comm-send');
  const data = Object.fromEntries(new FormData(form).entries());
  if (!data.message?.trim()) return;
  const payload = {
    message: data.message.trim(),
    message_type: data.message_type || 'chat',
  };
  if (selected.type === 'agent') payload.receiver_agent_id = Number(selected.id);
  else payload.channel = selected.name;
  if (data.project_id) payload.project_id = Number(data.project_id);
  if (data.task_id) payload.task_id = Number(data.task_id);
  btn.disabled = true;
  try {
    await api.post('/messages', payload);
    form.querySelector('[name="message"]').value = '';
    toast('Message sent', 'success');
    await Promise.all([loadThread(), loadConversations()]);
  } catch (err) { showError(err, 'Send message'); }
  finally { btn.disabled = false; }
}

export function refreshAll() {
  loadConversations();
  if (selected) loadThread(true);
}

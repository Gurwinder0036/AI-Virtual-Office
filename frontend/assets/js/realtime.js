import Echo from 'laravel-echo';
import Pusher from 'pusher-js';
import { getToken } from './api.js';
import { store } from './store.js';

window.Pusher = Pusher;

export const OFFICE_EVENTS = [
  'agent.online', 'agent.offline', 'agent.status_changed',
  'agent.movement_started', 'agent.movement_completed',
  'agent.task_assigned', 'agent.task_started', 'agent.task_progress',
  'agent.task_completed', 'agent.task_failed', 'agent.message_received',
  'meeting.started', 'meeting.ended', 'approval.required',
];

let echo = null;
let refreshCallbacks = [];
let positionPollTimer = null;
let dashboardPollTimer = null;

export function setRefreshCallbacks(callbacks) {
  refreshCallbacks = callbacks;
}

export function emitEvent(name, payload) {
  const detail = { name, payload, at: Date.now() };
  store.emit('realtime:event', detail);
  store.emit(`realtime:${name}`, detail);
}

/** Flexible extraction for backend event payloads. */
export function normalizeEvent(name, payload) {
  let p = payload && typeof payload === 'object' ? payload : {};
  if (p.data && typeof p.data === 'object') p = { ...p, ...p.data };
  const agent = p.agent || p.employee || p.agent_data || {};
  const agentId = p.agent_id ?? p.employee_id ?? agent.id ?? (p.position?.agent_id);
  const dest = p.destination || p.target || p.to || p.movement_destination || null;
  const position = p.position || p.from || p.current_position || (p.x !== undefined ? { x: p.x, z: p.z } : null);
  return { name, payload: p, agent, agentId, destination: dest, position };
}

export function setWsStatus(status) {
  if (store.get('wsStatus') !== status) store.set('wsStatus', status);
}

export function startPolling() {
  stopPolling();
  positionPollTimer = setInterval(() => {
    if (store.get('route')?.name === 'office' && store.get('token')) {
      emitEvent('_poll:positions', { reason: 'safety' });
    }
  }, 20000);
  dashboardPollTimer = setInterval(() => {
    if (store.get('token') && document.visibilityState === 'visible') {
      emitEvent('_poll:dashboard', { reason: 'fallback' });
    }
  }, 15000);
}

export function stopPolling() {
  clearInterval(positionPollTimer);
  clearInterval(dashboardPollTimer);
  positionPollTimer = null;
  dashboardPollTimer = null;
}

export function onReconnect() {
  setWsStatus('online');
  refreshCallbacks.forEach((fn) => { try { fn(); } catch (e) { console.warn('refresh', e); } });
}

export function connectRealtime() {
  disconnectRealtime();
  const cfg = (window.AIO_CONFIG && window.AIO_CONFIG.reverb) || {};
  const token = getToken();
  if (!token || !cfg.key) {
    setWsStatus('offline');
    return null;
  }
  const scheme = cfg.scheme === 'https' ? 'https' : 'http';
  const port = Number(cfg.port || (scheme === 'https' ? 443 : 8080));
  setWsStatus('connecting');
  try {
    echo = new Echo({
      broadcaster: 'reverb',
      key: cfg.key,
      wsHost: cfg.host || window.location.hostname,
      wsPort: scheme === 'https' ? 80 : port,
      wssPort: scheme === 'https' ? port : 443,
      forceTLS: scheme === 'https',
      enabledTransports: ['ws', 'wss'],
      authEndpoint: '/broadcasting/auth',
      auth: { headers: { Authorization: `Bearer ${token}` } },
      withCredentials: false,
    });
    const channel = echo.private('office');
    OFFICE_EVENTS.forEach((name) => {
      channel.listen(`.${name}`, (payload) => emitEvent(name, payload));
    });

    const pusher = echo.connector?.pusher;
    if (pusher?.connection) {
      pusher.connection.bind('connected', onReconnect);
      pusher.connection.bind('reconnected', onReconnect);
      pusher.connection.bind('connecting', () => setWsStatus('connecting'));
      pusher.connection.bind('unavailable', () => setWsStatus('offline'));
      pusher.connection.bind('failed', () => setWsStatus('offline'));
      pusher.connection.bind('disconnected', () => setWsStatus('connecting'));
    }
    if (typeof echo.connector?.onConnectionChange === 'function') {
      echo.connector.onConnectionChange((state) => {
        if (state?.connected) onReconnect();
        else if (state?.connecting) setWsStatus('connecting');
        else setWsStatus('offline');
      });
    }
    startPolling();
    return echo;
  } catch (err) {
    console.warn('Realtime connection failed', err);
    setWsStatus('offline');
    startPolling();
    return null;
  }
}

export function disconnectRealtime() {
  stopPolling();
  if (echo) {
    try { echo.leave('office'); echo.disconnect(); } catch { /* ignore */ }
    echo = null;
  }
}

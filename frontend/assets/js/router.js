import { store } from './store.js';

const ROUTES = [
  { name: 'dashboard', path: /^\/?$/, href: '/', title: 'Dashboard', icon: 'bi-speedometer2' },
  { name: 'office', path: /^\/office(?:\/.*)?$/, href: '/office', title: '3D Virtual Office', icon: 'bi-buildings' },
  { name: 'employees', path: /^\/employees(?:\/.*)?$/, href: '/employees', title: 'Employees', icon: 'bi-people' },
  { name: 'projects', path: /^\/projects$/, href: '/projects', title: 'Projects', icon: 'bi-folder2-open' },
  { name: 'projectDetail', path: /^\/projects\/(\d+)(?:\/(.*))?$/, href: '/projects', title: 'Project Detail', icon: 'bi-kanban' },
  { name: 'tasks', path: /^\/tasks(?:\/.*)?$/, href: '/tasks', title: 'Tasks & Kanban', icon: 'bi-list-check' },
  { name: 'approvals', path: /^\/approvals$/, href: '/approvals', title: 'Approvals', icon: 'bi-patch-check' },
  { name: 'communication', path: /^\/communication(?:\/.*)?$/, href: '/communication', title: 'Communication', icon: 'bi-chat-dots' },
  { name: 'meetings', path: /^\/meetings(?:\/.*)?$/, href: '/meetings', title: 'Meetings', icon: 'bi-camera-video' },
  { name: 'providers', path: /^\/providers$/, href: '/providers', title: 'AI Providers & Routing', icon: 'bi-cpu' },
  { name: 'analytics', path: /^\/analytics$/, href: '/analytics', title: 'Analytics', icon: 'bi-bar-chart-line' },
  { name: 'logs', path: /^\/logs(?:\/.*)?$/, href: '/logs', title: 'Execution Logs', icon: 'bi-journal-code' },
  { name: 'settings', path: /^\/settings$/, href: '/settings', title: 'Settings', icon: 'bi-gear' },
];

export const NAV_ITEMS = ROUTES.filter((r) => r.name !== 'projectDetail');

export function parseHash(hash = window.location.hash) {
  const raw = String(hash || '').replace(/^#/, '') || '/';
  const [pathPart, queryPart] = raw.split('?');
  const path = pathPart.startsWith('/') ? pathPart : '/' + pathPart;
  const query = Object.fromEntries(new URLSearchParams(queryPart || ''));
  for (const route of ROUTES) {
    const match = path.match(route.path);
    if (match) {
      return {
        name: route.name,
        title: route.title,
        params: { id: match[1] ? Number(match[1]) : undefined, tab: match[2], ...query },
        path,
      };
    }
  }
  return { name: 'dashboard', title: 'Dashboard', params: { ...query }, path: '/' };
}

export function navigate(path) {
  const target = path.startsWith('#') ? path : '#' + (path.startsWith('/') ? path : '/' + path);
  if (window.location.hash === target) handleRoute();
  else window.location.hash = target;
}

let handler = () => {};
export function setRouteHandler(fn) { handler = fn; }
export function handleRoute() {
  const route = parseHash();
  store.set('route', route);
  handler(route);
}

export function startRouter(fn) {
  setRouteHandler(fn);
  window.addEventListener('hashchange', handleRoute);
  if (!window.location.hash) window.location.hash = '#/';
  handleRoute();
}

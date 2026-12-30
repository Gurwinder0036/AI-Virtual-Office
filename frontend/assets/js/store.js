import { getStoredUser, getToken } from './api.js';

class Store extends EventTarget {
  constructor() {
    super();
    this.state = {
      user: getStoredUser(),
      token: getToken(),
      route: { name: 'dashboard', params: {} },
      wsStatus: 'connecting', // online | connecting | offline
      departments: [],
      employees: [],
      projects: [],
      layout: null,
      positions: [],
      notifications: [],
      unreadNotifications: 0,
      pendingApprovals: 0,
      unreadMessages: 0,
      activeMeeting: null,
      officeEvents: [],
    };
  }

  get(key) { return this.state[key]; }
  set(key, value) {
    this.state[key] = value;
    this.emit(`change:${key}`, value);
    this.emit('change', { key, value });
  }
  patch(obj) {
    for (const [k, v] of Object.entries(obj)) this.set(k, v);
  }
  on(event, fn) {
    this.addEventListener(event, fn);
    return () => this.removeEventListener(event, fn);
  }
  emit(event, detail = null) {
    this.dispatchEvent(new CustomEvent(event, { detail }));
  }
}

export const store = new Store();

export function userRole() {
  return (store.get('user')?.role || 'ceo').toLowerCase();
}
export function isCeo() {
  return userRole() === 'ceo';
}

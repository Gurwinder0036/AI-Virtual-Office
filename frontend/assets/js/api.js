export const TOKEN_KEY = 'aio_token';
export const USER_KEY = 'aio_user';

export class ApiError extends Error {
  constructor(message, status = 0, errors = null, body = null) {
    super(message || 'Request failed');
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
    this.body = body;
  }
}

let unauthorizedHandler = () => {};
export function setUnauthorizedHandler(fn) { unauthorizedHandler = fn || (() => {}); }

export function getToken() { return sessionStorage.getItem(TOKEN_KEY) || ''; }
export function setSession(token, user) {
  if (token) sessionStorage.setItem(TOKEN_KEY, token);
  else sessionStorage.removeItem(TOKEN_KEY);
  if (user) sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  else sessionStorage.removeItem(USER_KEY);
}
export function getStoredUser() {
  try { return JSON.parse(sessionStorage.getItem(USER_KEY) || 'null'); } catch { return null; }
}
export function clearSession() { setSession('', null); }

export function unwrap(body) {
  if (body && typeof body === 'object' && !Array.isArray(body)) {
    const data = Object.prototype.hasOwnProperty.call(body, 'data') ? body.data : body;
    if (Array.isArray(data)) {
      const pagination = {
        current_page: body.current_page ?? body.meta?.current_page ?? 1,
        last_page: body.last_page ?? body.meta?.last_page ?? 1,
        per_page: body.per_page ?? body.meta?.per_page ?? data.length,
        total: body.total ?? body.meta?.total ?? data.length,
      };
      Object.defineProperty(data, 'pagination', { value: pagination, enumerable: false });
      return data;
    }
    return data;
  }
  return body;
}

function buildUrl(path, params) {
  const base = String((window.AIO_CONFIG && window.AIO_CONFIG.apiBase) || '/api').replace(/\/+$/, '');
  const p = String(path || '');
  let url;
  if (/^https?:\/\//i.test(p)) url = p;
  else if (p === base || p.startsWith(`${base}/`)) url = p;
  else url = `${base}${p.startsWith('/') ? p : `/${p}`}`;
  if (!params) return url;
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === null || v === undefined || v === '') continue;
    if (Array.isArray(v)) v.forEach((item) => q.append(`${k}[]`, String(item)));
    else q.set(k, String(v));
  }
  const qs = q.toString();
  return qs ? `${url}${url.includes('?') ? '&' : '?'}${qs}` : url;
}

function headersFor(opts = {}) {
  const headers = { Accept: 'application/json', ...(opts.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const isFormData = typeof FormData !== 'undefined' && opts.body instanceof FormData;
  const hasBody = opts.body !== undefined && opts.body !== null;
  if (hasBody && !isFormData && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
  if (!headers['X-CSRF-TOKEN']) {
    const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    if (csrf) headers['X-CSRF-TOKEN'] = csrf;
  }
  return headers;
}

async function parseBody(res) {
  const text = await res.text();
  if (!text) return null;
  try { return JSON.parse(text); } catch { return { message: text }; }
}

export async function request(path, options = {}) {
  const { params, method = 'GET', body, ...rest } = options;
  const url = buildUrl(path, params);
  const headers = headersFor({ ...rest, body });
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const init = {
    method: method.toUpperCase(),
    headers,
    credentials: 'same-origin',
    ...rest,
  };
  if (body !== undefined && body !== null) {
    init.body = isFormData || typeof body === 'string' || body instanceof Blob ? body : JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(url, init);
  } catch (err) {
    throw new ApiError('Network error — check your connection and try again.', 0, null, null);
  }
  const raw = await parseBody(res);
  if (!res.ok) {
    if (res.status === 401) {
      clearSession();
      unauthorizedHandler();
    }
    const message = raw?.message || (raw?.errors && Object.values(raw.errors).flat()[0]) || `Request failed (${res.status})`;
    throw new ApiError(message, res.status, raw?.errors || null, raw);
  }
  return unwrap(raw);
}

export const api = {
  request,
  get: (path, params, opts = {}) => request(path, { ...opts, method: 'GET', params }),
  post: (path, body = {}, opts = {}) => request(path, { ...opts, method: 'POST', body }),
  put: (path, body = {}, opts = {}) => request(path, { ...opts, method: 'PUT', body }),
  patch: (path, body = {}, opts = {}) => request(path, { ...opts, method: 'PATCH', body }),
  delete: (path, body, opts = {}) => request(path, { ...opts, method: 'DELETE', body, params: opts.params }),
  async list(path, params = {}) {
    const res = await request(path, { method: 'GET', params });
    const items = Array.isArray(res) ? res : (Array.isArray(res?.data) ? res.data : Array.isArray(res?.items) ? res.items : []);
    const p = res?.pagination || res?.meta || {};
    return {
      items,
      pagination: {
        current_page: Number(p.current_page || 1),
        last_page: Number(p.last_page || 1),
        per_page: Number(p.per_page || items.length || 15),
        total: Number(p.total || items.length),
      },
    };
  },
  /** Protected file download via Bearer token (blob, not plain <a href>). */
  async download(path, filename, options = {}) {
    const url = buildUrl(path, options.params);
    const headers = headersFor(options);
    delete headers.Accept;
    const res = await fetch(url, { method: options.method || 'GET', headers, credentials: 'same-origin' });
    if (!res.ok) {
      const raw = await parseBody(res);
      if (res.status === 401) { clearSession(); unauthorizedHandler(); }
      throw new ApiError(raw?.message || `Download failed (${res.status})`, res.status, raw?.errors || null, raw);
    }
    const blob = await res.blob();
    const disposeUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = disposeUrl;
    a.download = filename || (res.headers.get('content-disposition')?.match(/filename="?([^";]+)"?/i)?.[1]) || 'download';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(disposeUrl), 4000);
    return blob;
  },
};

export function validationMessages(error) {
  if (!error) return [];
  if (error.errors && typeof error.errors === 'object') {
    return Object.entries(error.errors).flatMap(([field, msgs]) =>
      (Array.isArray(msgs) ? msgs : [msgs]).map((m) => `${field.replace(/_/g, ' ')}: ${m}`)
    );
  }
  return [error.message || 'Operation failed'];
}

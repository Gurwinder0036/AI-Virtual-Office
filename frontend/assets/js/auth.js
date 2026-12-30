import { api, setSession } from './api.js';
import { esc, showError } from './ui.js';
import { store } from './store.js';

export function renderLogin(mount, onSuccess) {
  const cfg = window.AIO_CONFIG || {};
  const demo = cfg.isLocal && cfg.demoCredentials;
  mount.innerHTML = `<div class="login-page min-vh-100 d-flex align-items-center justify-content-center p-3">
    <div class="login-card card border-0 shadow-lg overflow-hidden">
      <div class="row g-0">
        <div class="col-md-5 login-hero d-none d-md-flex flex-column justify-content-between p-4">
          <div class="d-flex align-items-center gap-2">
            <img src="/assets/office/images/logo.svg" alt="Logo" width="34" height="34">
            <span class="fw-bold text-white">AI Virtual Office</span>
          </div>
          <div>
            <h2 class="fw-bold text-white mb-3">Your AI company,<br>working in real time.</h2>
            <p class="text-white-50 small">Coordinate 20 specialized employees across departments, watch them work in an interactive 3D office, and approve real deliverables.</p>
          </div>
          <div class="small text-white-50"><i class="bi bi-shield-lock me-1"></i>CEO / Administrator access only</div>
        </div>
        <div class="col-md-7 p-4 p-lg-5 bg-white">
          <div class="d-flex align-items-center gap-2 mb-4 d-md-none">
            <img src="/assets/office/images/logo.svg" alt="Logo" width="32" height="32">
            <span class="fw-bold">AI Virtual Office</span>
          </div>
          <h4 class="fw-bold mb-1">Welcome back</h4>
          <p class="text-muted small mb-4">Sign in to control your virtual workforce</p>
          <form id="login-form" novalidate>
            <div class="mb-3">
              <label class="form-label small fw-semibold" for="login-email">Email address</label>
              <div class="input-group"><span class="input-group-text"><i class="bi bi-envelope"></i></span>
                <input id="login-email" name="email" type="email" class="form-control" placeholder="ceo@example.com" autocomplete="username" required></div>
            </div>
            <div class="mb-3">
              <label class="form-label small fw-semibold" for="login-password">Password</label>
              <div class="input-group"><span class="input-group-text"><i class="bi bi-lock"></i></span>
                <input id="login-password" name="password" type="password" class="form-control" placeholder="••••••••" autocomplete="current-password" required></div>
            </div>
            <div id="login-error" class="alert alert-danger py-2 small d-none"></div>
            <button class="btn btn-primary w-100 fw-semibold py-2" type="submit" id="login-submit">
              <i class="bi bi-box-arrow-in-right me-1"></i>Sign in
            </button>
          </form>
          ${demo ? `<div class="mt-4 pt-3 border-top d-flex align-items-center justify-content-between gap-2">
            <span class="small text-muted"><i class="bi bi-info-circle me-1"></i>Local development</span>
            <button type="button" class="btn btn-sm btn-outline-primary" id="fill-demo">Use local demo credentials</button>
          </div>` : ''}
          <p class="text-muted small mt-4 mb-0 text-center">All AI actions require CEO approval &amp; use local models by default.</p>
        </div>
      </div>
    </div>
  </div>`;

  const form = mount.querySelector('#login-form');
  const submit = mount.querySelector('#login-submit');
  const errorBox = mount.querySelector('#login-error');

  mount.querySelector('#fill-demo')?.addEventListener('click', () => {
    mount.querySelector('#login-email').value = demo.email || 'ceo@example.com';
    mount.querySelector('#login-password').value = demo.password || '';
    mount.querySelector('#login-submit').focus();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorBox.classList.add('d-none');
    const email = form.email.value.trim();
    const password = form.password.value;
    if (!email || !password) {
      errorBox.textContent = 'Please enter both email and password.';
      errorBox.classList.remove('d-none');
      return;
    }
    submit.disabled = true;
    submit.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Signing in…';
    try {
      const res = await api.post('/auth/login', { email, password });
      const token = res?.token;
      const user = res?.user || { email, role: 'ceo' };
      if (!token) throw new Error('Login succeeded but no token was returned.');
      setSession(token, user);
      store.patch({ token, user });
      onSuccess(user);
    } catch (err) {
      errorBox.textContent = err?.message || 'Invalid credentials';
      errorBox.classList.remove('d-none');
      showError(err, 'Login');
    } finally {
      submit.disabled = false;
      submit.innerHTML = '<i class="bi bi-box-arrow-in-right me-1"></i>Sign in';
    }
  });
}

export async function logout() {
  try { await api.post('/auth/logout', {}); } catch { /* ignore */ }
  const { clearSession } = await import('./api.js');
  clearSession();
  store.patch({ token: '', user: null });
}

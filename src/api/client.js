// Thin fetch wrapper around the portfolio API.
//
// Base URL comes from VITE_API_URL (set in .env / host env). In dev it defaults
// to the local Express server. `credentials: 'include'` sends the httpOnly auth
// cookie cross-site; we also keep a token in localStorage as a Bearer fallback
// for browsers that block third-party cookies.

const API_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:5000';

const TOKEN_KEY = 'portfolio_token';

export const tokenStore = {
  get: () => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set: (t) => {
    try {
      if (t) localStorage.setItem(TOKEN_KEY, t);
      else localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* ignore storage errors (private mode) */
    }
  },
};

async function request(path, { method = 'GET', body, isForm = false } = {}) {
  const headers = {};
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!isForm && body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${API_URL}/api${path}`, {
    method,
    headers,
    credentials: 'include',
    body: isForm ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  // Try to parse JSON; tolerate empty bodies.
  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }
  }

  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    // Per-field validation messages, so a form can show errors next to the
    // field that caused them instead of one generic banner.
    err.fields = data?.fields ?? null;
    throw err;
  }
  return data;
}

export const api = {
  // Auth
  login: (email, password) =>
    request('/login', { method: 'POST', body: { email, password } }),
  logout: () => request('/logout', { method: 'POST' }),
  me: () => request('/me'),

  // Portfolio
  getPortfolio: () => request('/portfolio'),
  updatePortfolio: (partial) => request('/portfolio', { method: 'PUT', body: partial }),

  // Projects
  createProject: (fields = {}) => request('/projects', { method: 'POST', body: fields }),
  updateProject: (id, fields) =>
    request(`/projects/${id}`, { method: 'PUT', body: fields }),
  deleteProject: (id) => request(`/projects/${id}`, { method: 'DELETE' }),
  reorderProjects: (order) =>
    request('/projects/reorder', { method: 'PUT', body: { order } }),

  // Contact — public; throws with err.fields on validation failure
  sendMessage: (payload) => request('/contact', { method: 'POST', body: payload }),
  listMessages: () => request('/contact'),

  // Upload — returns { url, publicId, ... }
  uploadImage: (file) => {
    const form = new FormData();
    form.append('image', file);
    return request('/upload-image', { method: 'POST', body: form, isForm: true });
  },
};

export { API_URL };

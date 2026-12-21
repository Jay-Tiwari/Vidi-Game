const API_BASE = '/api';

export async function fetchGames() {
  const res = await fetch(`${API_BASE}/games`);
  if (!res.ok) throw new Error('Failed to load games');
  return res.json();
}

export async function fetchGameBySlug(slug) {
  const res = await fetch(`${API_BASE}/games/${encodeURIComponent(slug)}`);
  if (!res.ok) throw new Error('Game not found');
  return res.json();
}

export async function submitAttempt({ gameSlug, won, scoreValue, resultSummary }) {
  const res = await fetch(`${API_BASE}/attempts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ gameSlug, won, scoreValue, resultSummary }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to record attempt');
  return data;
}

export async function adminLogin(username, password) {
  const res = await fetch(`${API_BASE}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login failed');
  return data;
}

export async function adminFetch(path, token, options = {}) {
  const res = await fetch(`${API_BASE}/admin${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Admin request failed');
  return data;
}

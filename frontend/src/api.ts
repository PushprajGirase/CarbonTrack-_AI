const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';

async function request(path: string, options?: RequestInit) {
  const res = await fetch(`${API}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'Request failed');
  }
  return res.json();
}

export const api = {
  // Auth
  register: (username: string, email: string, password: string, role: string) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify({ username, email, password, role }) }),

  login: (username: string, password: string) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),

  // Dashboard
  getDashboard: (username: string) =>
    request(`/dashboard/${username}`),

  // Activities
  logActivity: (username: string, activity_type: string, value: number) =>
    request('/activities/log', { method: 'POST', body: JSON.stringify({ username, activity_type, value }) }),

  // Marketplace
  getListings: () =>
    request('/marketplace/listings'),

  sellCredits: (username: string, amount: number, price: number) =>
    request('/marketplace/sell', { method: 'POST', body: JSON.stringify({ username, amount, price }) }),

  buyCredits: (listing_id: number, buyer_username: string) =>
    request('/marketplace/buy', { method: 'POST', body: JSON.stringify({ listing_id, buyer_username }) }),

  // Admin
  getAdminStats: () =>
    request('/admin/stats'),

  getFlagged: () =>
    request('/admin/flagged'),

  reviewActivity: (activity_id: number, action: string) =>
    request('/admin/review', { method: 'POST', body: JSON.stringify({ activity_id, action }) }),

  // Company
  getCompanyStats: (username: string) =>
    request(`/company/${username}/stats`),
};

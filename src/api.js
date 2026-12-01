// Saat build produksi untuk TWA/Android, set VITE_API_URL ke domain backend HTTPS Anda.
const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request gagal (${response.status})`);
  }
  return data;
}

export const api = {
  getItems: () => request('/items'),
  createItem: (payload) =>
    request('/items', { method: 'POST', body: JSON.stringify(payload) }),
  updateItem: (id, payload) =>
    request(`/items/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteItem: (id) => request(`/items/${id}`, { method: 'DELETE' }),

  getOrders: () => request('/orders'),
  getOrderDetail: (orderId) => request(`/orders/${orderId}`),
  createOrder: (payload) =>
    request('/orders', { method: 'POST', body: JSON.stringify(payload) }),

  toggleChecklistItem: (orderId, orderItemId, isLoaded) =>
    request(`/orders/${orderId}/checklist/${orderItemId}`, {
      method: 'PATCH',
      body: JSON.stringify({ is_loaded: isLoaded })
    }),

  toggleAllChecklist: (orderId, isLoaded) =>
    request(`/orders/${orderId}/checklist-all`, {
      method: 'PATCH',
      body: JSON.stringify({ is_loaded: isLoaded })
    }),

  updateOrderStatus: (orderId, status) =>
    request(`/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    })
};

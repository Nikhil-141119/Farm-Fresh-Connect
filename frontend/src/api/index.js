// Base API Client
const API_BASE = '/api';

export function getStoredToken() {
  return localStorage.getItem('ffc_token');
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem('ffc_token', token);
  } else {
    localStorage.removeItem('ffc_token');
  }
}

async function request(endpoint, options = {}) {
  const token = getStoredToken();
  const headers = {
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // If body is NOT FormData, default to application/json
  if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const config = {
    ...options,
    headers,
    credentials: 'include', // sends cookies
  };

  const response = await fetch(`${API_BASE}${endpoint}`, config);
  const data = await response.json().catch(() => ({ message: response.statusText }));

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}

// ----------------- AUTH API -----------------
export const authApi = {
  loginUser: (email, password) =>
    request('/auth/user/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  registerUser: (userData) =>
    request('/auth/user/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),

  loginFarmer: (email, password) =>
    request('/auth/farmer/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  registerFarmer: (farmerData) =>
    request('/auth/farmer/register', {
      method: 'POST',
      body: JSON.stringify(farmerData),
    }),

  logout: (role = 'user') =>
    request(`/auth/${role === 'farmer' ? 'farmer' : 'user'}/logout`, {
      method: 'POST',
    }),

  getMe: () => request('/auth/me'),

  updateProfile: (data) =>
    request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};

// ----------------- PRODUCE / VEGETABLE API -----------------
export const vegetableApi = {
  getAll: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, val);
      }
    });
    const qs = query.toString();
    return request(`/vegetables${qs ? `?${qs}` : ''}`);
  },

  getCategories: () => request('/vegetables/categories'),

  getById: (id) => request(`/vegetables/${id}`),

  getMyProduce: () => request('/vegetables/farmer/my-produce'),

  create: (formData) =>
    request('/vegetables', {
      method: 'POST',
      body: formData, // FormData or JSON
    }),

  update: (id, formData) =>
    request(`/vegetables/${id}`, {
      method: 'PUT',
      body: formData,
    }),

  delete: (id) =>
    request(`/vegetables/${id}`, {
      method: 'DELETE',
    }),
};

// ----------------- ORDER API -----------------
export const orderApi = {
  create: (orderData) =>
    request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    }),

  getMyOrders: () => request('/orders/my-orders'),

  getFarmerOrders: () => request('/orders/farmer-orders'),

  getById: (id) => request(`/orders/${id}`),

  getInvoice: (id) => request(`/orders/${id}/invoice`),

  getTracking: (id) => request(`/orders/${id}/track`),

  updateStatus: (id, orderStatus) =>
    request(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ orderStatus }),
    }),
};

// ----------------- FARMER DIRECTORY API -----------------
export const farmerApi = {
  getAll: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, val);
      }
    });
    const qs = query.toString();
    return request(`/farmers${qs ? `?${qs}` : ''}`);
  },

  getById: (id) => request(`/farmers/${id}`),
};

// ----------------- REVIEW & RATING API -----------------
export const reviewApi = {
  getReviews: (vegetableId) => request(`/reviews/vegetable/${vegetableId}`),

  createReview: (vegetableId, data) =>
    request(`/reviews/vegetable/${vegetableId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getFeaturedReviews: () => request('/reviews/featured'),
};

// ----------------- WISHLIST API -----------------
export const wishlistApi = {
  getWishlist: () => request('/wishlist'),

  toggle: (vegetableId) =>
    request('/wishlist/toggle', {
      method: 'POST',
      body: JSON.stringify({ vegetableId }),
    }),

  remove: (id) =>
    request(`/wishlist/${id}`, {
      method: 'DELETE',
    }),
};

// ----------------- CUSTOMER SUPPORT API -----------------
export const supportApi = {
  getFAQs: () => request('/support/faqs'),

  createTicket: (data) =>
    request('/support/tickets', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getMyTickets: (email) =>
    request(`/support/my-tickets${email ? `?email=${encodeURIComponent(email)}` : ''}`),

  getTicket: (ticketId) => request(`/support/tickets/${ticketId}`),

  replyTicket: (ticketId, data) =>
    request(`/support/tickets/${ticketId}/reply`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// ----------------- ADMIN API -----------------
export const adminApi = {
  getDashboard: () => request('/admin/dashboard'),

  // Users
  getUsers: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/admin/users${qs ? `?${qs}` : ''}`);
  },
  getUserById: (id) => request(`/admin/users/${id}`),
  updateUserStatus: (id, data) =>
    request(`/admin/users/${id}/status`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteUser: (id) => request(`/admin/users/${id}`, { method: 'DELETE' }),

  // Farmers
  getFarmers: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/admin/farmers${qs ? `?${qs}` : ''}`);
  },
  updateFarmerVerification: (id, isVerified) =>
    request(`/admin/farmers/${id}/verify`, { method: 'PATCH', body: JSON.stringify({ isVerified }) }),
  deleteFarmer: (id) => request(`/admin/farmers/${id}`, { method: 'DELETE' }),

  // Orders
  getOrders: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/admin/orders${qs ? `?${qs}` : ''}`);
  },
  updateOrderStatus: (id, status) =>
    request(`/admin/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  // Produce
  getProduce: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/admin/produce${qs ? `?${qs}` : ''}`);
  },
  deleteProduce: (id) => request(`/admin/produce/${id}`, { method: 'DELETE' }),

  // Reviews
  getReviews: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/admin/reviews${qs ? `?${qs}` : ''}`);
  },
  deleteReview: (id) => request(`/admin/reviews/${id}`, { method: 'DELETE' }),

  // Support
  getSupportTickets: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/admin/support${qs ? `?${qs}` : ''}`);
  },
  updateTicketStatus: (ticketId, status) =>
    request(`/admin/support/${ticketId}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  replyToTicket: (ticketId, message) =>
    request(`/admin/support/${ticketId}/reply`, { method: 'POST', body: JSON.stringify({ message }) }),

  // Revenue
  getRevenue: (range = 'monthly') => request(`/admin/revenue?range=${range}`),

  // Create admin
  createAdmin: (data) =>
    request('/admin/create-admin', { method: 'POST', body: JSON.stringify(data) }),
};

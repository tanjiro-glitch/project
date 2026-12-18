const BASE_URL = '/api';

function getHeaders(isFormData = false) {
  const token = localStorage.getItem('farmdirect_token');
  const headers = {};
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed with status ${res.status}`);
  }
  return data;
}

export const api = {
  // Auth
  login: (credentials) =>
    fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(credentials)
    }).then(handleResponse),

  register: (userData) =>
    fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(userData)
    }).then(handleResponse),

  demoLogin: (role) =>
    fetch(`${BASE_URL}/auth/demo-login`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ role })
    }).then(handleResponse),

  getProfile: () =>
    fetch(`${BASE_URL}/auth/profile`, {
      headers: getHeaders()
    }).then(handleResponse),

  updateProfile: (data) =>
    fetch(`${BASE_URL}/auth/profile`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    }).then(handleResponse),

  // Products
  getProducts: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetch(`${BASE_URL}/products?${query}`, {
      headers: getHeaders()
    }).then(handleResponse);
  },

  getProductById: (id) =>
    fetch(`${BASE_URL}/products/${id}`, {
      headers: getHeaders()
    }).then(handleResponse),

  getCategories: () =>
    fetch(`${BASE_URL}/products/categories`, {
      headers: getHeaders()
    }).then(handleResponse),

  createProduct: (data) =>
    fetch(`${BASE_URL}/products`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    }).then(handleResponse),

  updateProduct: (id, data) =>
    fetch(`${BASE_URL}/products/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    }).then(handleResponse),

  deleteProduct: (id) =>
    fetch(`${BASE_URL}/products/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    }).then(handleResponse),

  uploadCropImage: (formData) =>
    fetch(`${BASE_URL}/products/upload-image`, {
      method: 'POST',
      headers: getHeaders(true),
      body: formData
    }).then(handleResponse),

  // Orders
  createOrder: (orderData) =>
    fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(orderData)
    }).then(handleResponse),

  getUserOrders: () =>
    fetch(`${BASE_URL}/orders/my-orders`, {
      headers: getHeaders()
    }).then(handleResponse),

  getFarmerOrders: () =>
    fetch(`${BASE_URL}/orders/farmer-orders`, {
      headers: getHeaders()
    }).then(handleResponse),

  updateOrderStatus: (orderId, statusData) =>
    fetch(`${BASE_URL}/orders/${orderId}/status`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(statusData)
    }).then(handleResponse),

  getOrderTracking: (identifier) =>
    fetch(`${BASE_URL}/orders/track/${identifier}`, {
      headers: getHeaders()
    }).then(handleResponse),

  // Farmer
  getFarmerMetrics: () =>
    fetch(`${BASE_URL}/farmer/dashboard-metrics`, {
      headers: getHeaders()
    }).then(handleResponse),

  getFarmerPublicProfile: (id) =>
    fetch(`${BASE_URL}/farmer/${id}/public-profile`, {
      headers: getHeaders()
    }).then(handleResponse),

  // Market & Transparency
  getPriceTransparency: () =>
    fetch(`${BASE_URL}/market/transparency`, {
      headers: getHeaders()
    }).then(handleResponse),

  calculateEarnings: (calcData) =>
    fetch(`${BASE_URL}/market/calculate-earnings`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(calcData)
    }).then(handleResponse),

  getRecommendedPrice: (params) => {
    const query = new URLSearchParams(params).toString();
    return fetch(`${BASE_URL}/market/recommend-price?${query}`, {
      headers: getHeaders()
    }).then(handleResponse);
  },

  // Group Buying
  getGroupPools: () =>
    fetch(`${BASE_URL}/group-buy`, {
      headers: getHeaders()
    }).then(handleResponse),

  joinGroupPool: (poolId, qty) =>
    fetch(`${BASE_URL}/group-buy/${poolId}/join`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ quantity: qty })
    }).then(handleResponse),

  createGroupPool: (poolData) =>
    fetch(`${BASE_URL}/group-buy`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(poolData)
    }).then(handleResponse),

  // Reviews & Complaints
  addReview: (reviewData) =>
    fetch(`${BASE_URL}/reviews`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(reviewData)
    }).then(handleResponse),

  submitComplaint: (complaintData) =>
    fetch(`${BASE_URL}/reviews/complaint`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(complaintData)
    }).then(handleResponse),

  // Admin
  getAdminOverview: () =>
    fetch(`${BASE_URL}/admin/overview`, {
      headers: getHeaders()
    }).then(handleResponse),

  getAdminFarmers: () =>
    fetch(`${BASE_URL}/admin/farmers`, {
      headers: getHeaders()
    }).then(handleResponse),

  updateFarmerVerification: (userId, data) =>
    fetch(`${BASE_URL}/admin/farmers/${userId}/verification`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    }).then(handleResponse),

  getAdminComplaints: () =>
    fetch(`${BASE_URL}/admin/complaints`, {
      headers: getHeaders()
    }).then(handleResponse),

  resolveComplaint: (id, data) =>
    fetch(`${BASE_URL}/admin/complaints/${id}/resolve`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    }).then(handleResponse)
};

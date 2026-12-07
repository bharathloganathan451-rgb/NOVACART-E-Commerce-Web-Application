import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('novacart_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred.';
    return Promise.reject({
      ...error,
      message,
      status: error.response?.status,
      details: error.response?.data?.details,
    });
  }
);

export const authService = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  getMe: () => api.get('/auth/me').then((r) => r.data),
  forgotPassword: (payload) => api.post('/auth/forgot-password', payload).then((r) => r.data),
};

export const productService = {
  getAll: (params) => api.get('/products', { params }).then((r) => r.data),
  getBrands: () => api.get('/products/brands').then((r) => r.data),
  getById: (id) => api.get(`/products/${id}`).then((r) => r.data),
  getReviews: (id) => api.get(`/products/${id}/reviews`).then((r) => r.data),
  create: (data) => {
    const isFormData = data instanceof FormData;
    return api
      .post('/products', data, {
        headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
      })
      .then((r) => r.data);
  },
  update: (id, data) => {
    const isFormData = data instanceof FormData;
    return api
      .put(`/products/${id}`, data, {
        headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
      })
      .then((r) => r.data);
  },
  remove: (id) => api.delete(`/products/${id}`).then((r) => r.data),
};

export const categoryService = {
  getAll: (params) => api.get('/categories', { params }).then((r) => r.data),
  create: (data) => api.post('/categories', data).then((r) => r.data),
  update: (id, data) => api.put(`/categories/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/categories/${id}`).then((r) => r.data),
};

export const cartService = {
  get: () => api.get('/cart').then((r) => r.data),
  addItem: (payload) => api.post('/cart', payload).then((r) => r.data),
  updateItem: (itemId, quantity) => api.put(`/cart/${itemId}`, { quantity }).then((r) => r.data),
  removeItem: (itemId) => api.delete(`/cart/${itemId}`).then((r) => r.data),
  clear: () => api.delete('/cart').then((r) => r.data),
};

export const orderService = {
  create: (payload) => api.post('/orders', payload).then((r) => r.data),
  getMyOrders: () => api.get('/orders/my-orders').then((r) => r.data),
  getById: (id) => api.get(`/orders/${id}`).then((r) => r.data),
  cancel: (id, note) => api.patch(`/orders/${id}/cancel`, { note }).then((r) => r.data),
};

export const userService = {
  getProfile: () => api.get('/users/profile').then((r) => r.data),
  updateProfile: (payload) => api.put('/users/profile', payload).then((r) => r.data),
  changePassword: (payload) => api.put('/users/change-password', payload).then((r) => r.data),
  addAddress: (payload) => api.post('/users/addresses', payload).then((r) => r.data),
  updateAddress: (id, payload) => api.put(`/users/addresses/${id}`, payload).then((r) => r.data),
  deleteAddress: (id) => api.delete(`/users/addresses/${id}`).then((r) => r.data),
};

export const reviewService = {
  submit: (payload) => api.post('/reviews', payload).then((r) => r.data),
};

export const newsletterService = {
  subscribe: (email) => api.post('/newsletter/subscribe', { email }).then((r) => r.data),
};

export const adminService = {
  getDashboard: () => api.get('/admin/dashboard').then((r) => r.data),
  getProducts: (params) => api.get('/admin/products', { params }).then((r) => r.data),
  uploadImages: (formData) =>
    api
      .post('/admin/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),
  getOrders: (params) => api.get('/admin/orders', { params }).then((r) => r.data),
  updateOrderStatus: (id, payload) =>
    api.patch(`/admin/orders/${id}/status`, payload).then((r) => r.data),
  getCustomers: (params) => api.get('/admin/customers', { params }).then((r) => r.data),
  getCustomerDetails: (id) => api.get(`/admin/customers/${id}`).then((r) => r.data),
  updateCustomerStatus: (id, isActive) =>
    api.patch(`/admin/customers/${id}/status`, { isActive }).then((r) => r.data),
};

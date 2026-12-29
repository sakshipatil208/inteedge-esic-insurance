const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export function getStoredToken() {
  return localStorage.getItem('inteedge_token');
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem('inteedge_token', token);
  } else {
    localStorage.removeItem('inteedge_token');
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = { ...(options.headers || {}) };

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers
    });
  } catch (err) {
    throw new Error('Unable to connect to the backend server. Please verify the Spring Boot API is running on port 8080.');
  }

  const contentType = response.headers.get('content-type') || '';
  let data = null;
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const errMsg =
      (data && typeof data === 'object' && data.message) ||
      (typeof data === 'string' && data.trim()) ||
      `Request failed with status ${response.status}`;
    const error = new Error(errMsg);
    error.status = response.status;
    error.fieldErrors = data && typeof data === 'object' ? data.errors : null;
    throw error;
  }

  return data;
}

export const api = {
  // Health
  health: () => request('/health'),

  // Auth
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),

  // Policies
  getPolicies: () => request('/policies'),
  getPolicyById: (id) => request(`/policies/${id}`),
  createPolicy: (payload) => request('/policies', { method: 'POST', body: JSON.stringify(payload) }),
  updatePolicy: (id, payload) => request(`/policies/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  togglePolicyStatus: (id) => request(`/policies/${id}/toggle-status`, { method: 'PATCH' }),
  enrollPolicy: (id) => request(`/policies/${id}/enroll`, { method: 'POST' }),

  // Workers
  getWorkers: ({ keyword = '', page = 0, size = 10 } = {}) => {
    const q = new URLSearchParams({ page, size });
    if (keyword) q.set('keyword', keyword);
    return request(`/workers?${q.toString()}`);
  },
  getWorkerById: (id) => request(`/workers/${id}`),
  getMyWorkerProfile: () => request('/workers/profile/me'),
  getOfficers: () => request('/workers/officers'),
  registerWorkerByAdmin: (payload) => request('/workers', { method: 'POST', body: JSON.stringify(payload) }),
  updateWorker: (id, payload) => request(`/workers/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  toggleWorkerStatus: (id) => request(`/workers/${id}/toggle-status`, { method: 'PATCH' }),

  // Claims
  submitClaim: (claimData, files = [], docTypes = []) => {
    const fd = new FormData();
    fd.append('claimData', JSON.stringify(claimData));
    files.forEach((file) => fd.append('files', file));
    docTypes.forEach((type) => fd.append('docTypes', type));
    return request('/claims/submit', { method: 'POST', body: fd });
  },
  getClaimById: (id) => request(`/claims/${id}`),
  getMyClaims: ({ page = 0, size = 10 } = {}) => request(`/claims/my-claims?page=${page}&size=${size}`),
  getOfficerAssignedClaims: ({ page = 0, size = 10 } = {}) => request(`/claims/officer/assigned?page=${page}&size=${size}`),
  getAllClaims: ({ status = '', policyId = '', keyword = '', page = 0, size = 10 } = {}) => {
    const q = new URLSearchParams({ page, size });
    if (status) q.set('status', status);
    if (policyId) q.set('policyId', policyId);
    if (keyword) q.set('keyword', keyword);
    return request(`/claims/all?${q.toString()}`);
  },
  updateClaimStatus: (id, payload) => request(`/claims/${id}/status`, { method: 'PATCH', body: JSON.stringify(payload) }),
  assignClaimOfficer: (id, officerId) => request(`/claims/${id}/assign?officerId=${officerId}`, { method: 'PATCH' }),
  addClaimRemark: (id, remarks) => request(`/claims/${id}/remarks`, { method: 'POST', body: JSON.stringify({ remarks }) }),
  uploadAdditionalDocument: (claimId, file, docType) => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('docType', docType || 'Supplementary Document');
    return request(`/claims/${claimId}/documents`, { method: 'POST', body: fd });
  },

  // Documents
  verifyDocument: (docId, status, remarks = '') => {
    const q = new URLSearchParams({ status });
    if (remarks) q.set('remarks', remarks);
    return request(`/documents/${docId}/verify?${q.toString()}`, { method: 'PATCH' });
  },

  // Notifications
  getNotifications: () => request('/notifications'),
  getUnreadCount: () => request('/notifications/unread-count'),
  markNotificationRead: (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () => request('/notifications/mark-all-read', { method: 'PATCH' }),

  // Reports / Dashboards
  getWorkerDashboard: () => request('/reports/worker-dashboard'),
  getAdminDashboard: () => request('/reports/admin-dashboard'),
  getOfficerDashboard: () => request('/reports/officer-dashboard'),
  getAnalytics: () => request('/reports/analytics')
};

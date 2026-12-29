import { demoApi } from './demoStore';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';
const FORCE_STANDALONE =
  import.meta.env.VITE_STANDALONE === 'true' ||
  (typeof window !== 'undefined' && /\.github\.io$/i.test(window.location.hostname));

let usingFallback = FORCE_STANDALONE;

export function isStandaloneMode() {
  return usingFallback;
}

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

function shouldUseDemo() {
  const token = getStoredToken();
  return FORCE_STANDALONE || (token && token.startsWith('demo:'));
}

async function request(path, options = {}, demoFn) {
  if (shouldUseDemo()) {
    usingFallback = true;
    return demoFn();
  }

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
  } catch {
    // Backend unreachable — transparently run in standalone browser storage mode
    usingFallback = true;
    return demoFn();
  }

  // If Vite/proxy returned 502/503/504 because backend server is not running, fall back smoothly
  if (response.status === 502 || response.status === 503 || response.status === 504) {
    usingFallback = true;
    return demoFn();
  }

  usingFallback = false;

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
  health: () => request('/health', {}, () => demoApi.health()),

  // Auth
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }, () => demoApi.login(payload)),
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }, () => demoApi.register(payload)),
  me: () => request('/auth/me', {}, () => demoApi.me()),

  // Policies
  getPolicies: () => request('/policies', {}, () => demoApi.getPolicies()),
  getPolicyById: (id) => request(`/policies/${id}`, {}, () => demoApi.getPolicyById(id)),
  createPolicy: (payload) =>
    request('/policies', { method: 'POST', body: JSON.stringify(payload) }, () => demoApi.createPolicy(payload)),
  updatePolicy: (id, payload) =>
    request(`/policies/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, () => demoApi.updatePolicy(id, payload)),
  togglePolicyStatus: (id) =>
    request(`/policies/${id}/toggle-status`, { method: 'PATCH' }, () => demoApi.togglePolicyStatus(id)),
  enrollPolicy: (id) =>
    request(`/policies/${id}/enroll`, { method: 'POST' }, () => demoApi.enrollPolicy(id)),

  // Workers
  getWorkers: ({ keyword = '', page = 0, size = 10 } = {}) => {
    const q = new URLSearchParams({ page, size });
    if (keyword) q.set('keyword', keyword);
    return request(`/workers?${q.toString()}`, {}, () => demoApi.getWorkers({ keyword, page, size }));
  },
  getWorkerById: (id) => request(`/workers/${id}`, {}, () => demoApi.getWorkerById(id)),
  getMyWorkerProfile: () => request('/workers/profile/me', {}, () => demoApi.getMyWorkerProfile()),
  getOfficers: () => request('/workers/officers', {}, () => demoApi.getOfficers()),
  registerWorkerByAdmin: (payload) =>
    request('/workers', { method: 'POST', body: JSON.stringify(payload) }, () => demoApi.registerWorkerByAdmin(payload)),
  updateWorker: (id, payload) =>
    request(`/workers/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, () => demoApi.updateWorker(id, payload)),
  toggleWorkerStatus: (id) =>
    request(`/workers/${id}/toggle-status`, { method: 'PATCH' }, () => demoApi.toggleWorkerStatus(id)),

  // Claims
  submitClaim: (claimData, files = [], docTypes = []) => {
    const fd = new FormData();
    fd.append('claimData', JSON.stringify(claimData));
    files.forEach((file) => fd.append('files', file));
    docTypes.forEach((type) => fd.append('docTypes', type));
    return request('/claims/submit', { method: 'POST', body: fd }, () => demoApi.submitClaim(claimData, files, docTypes));
  },
  getClaimById: (id) => request(`/claims/${id}`, {}, () => demoApi.getClaimById(id)),
  getMyClaims: ({ page = 0, size = 10 } = {}) =>
    request(`/claims/my-claims?page=${page}&size=${size}`, {}, () => demoApi.getMyClaims({ page, size })),
  getOfficerAssignedClaims: ({ page = 0, size = 10 } = {}) =>
    request(`/claims/officer/assigned?page=${page}&size=${size}`, {}, () => demoApi.getOfficerAssignedClaims({ page, size })),
  getAllClaims: ({ status = '', policyId = '', keyword = '', page = 0, size = 10 } = {}) => {
    const q = new URLSearchParams({ page, size });
    if (status) q.set('status', status);
    if (policyId) q.set('policyId', policyId);
    if (keyword) q.set('keyword', keyword);
    return request(`/claims/all?${q.toString()}`, {}, () => demoApi.getAllClaims({ status, policyId, keyword, page, size }));
  },
  updateClaimStatus: (id, payload) =>
    request(`/claims/${id}/status`, { method: 'PATCH', body: JSON.stringify(payload) }, () => demoApi.updateClaimStatus(id, payload)),
  assignClaimOfficer: (id, officerId) =>
    request(`/claims/${id}/assign?officerId=${officerId}`, { method: 'PATCH' }, () => demoApi.assignClaimOfficer(id, officerId)),
  addClaimRemark: (id, remarks) =>
    request(`/claims/${id}/remarks`, { method: 'POST', body: JSON.stringify({ remarks }) }, () => demoApi.addClaimRemark(id, remarks)),
  uploadAdditionalDocument: (claimId, file, docType) => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('docType', docType || 'Supplementary Document');
    return request(`/claims/${claimId}/documents`, { method: 'POST', body: fd }, () => demoApi.uploadAdditionalDocument(claimId, file, docType));
  },

  // Documents
  verifyDocument: (docId, status, remarks = '') => {
    const q = new URLSearchParams({ status });
    if (remarks) q.set('remarks', remarks);
    return request(`/documents/${docId}/verify?${q.toString()}`, { method: 'PATCH' }, () => demoApi.verifyDocument(docId, status, remarks));
  },

  // Notifications
  getNotifications: () => request('/notifications', {}, () => demoApi.getNotifications()),
  getUnreadCount: () => request('/notifications/unread-count', {}, () => demoApi.getUnreadCount()),
  markNotificationRead: (id) =>
    request(`/notifications/${id}/read`, { method: 'PATCH' }, () => demoApi.markNotificationRead(id)),
  markAllNotificationsRead: () =>
    request('/notifications/mark-all-read', { method: 'PATCH' }, () => demoApi.markAllNotificationsRead()),

  // Reports / Dashboards
  getWorkerDashboard: () => request('/reports/worker-dashboard', {}, () => demoApi.getWorkerDashboard()),
  getAdminDashboard: () => request('/reports/admin-dashboard', {}, () => demoApi.getAdminDashboard()),
  getOfficerDashboard: () => request('/reports/officer-dashboard', {}, () => demoApi.getOfficerDashboard()),
  getAnalytics: () => request('/reports/analytics', {}, () => demoApi.getAnalytics())
};

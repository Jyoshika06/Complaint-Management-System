import api from './axios';

export const feedbackApi = {
  submit: (data) => api.post('/feedback', data),
  getAll: () => api.get('/feedback'),
  getByComplaint: (complaintId) => api.get(`/feedback/complaint/${complaintId}`)
};

export const userApi = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  update: (id, data) => api.put(`/users/${id}`, data),
  remove: (id) => api.delete(`/users/${id}`)
};

export const analyticsApi = {
  getOverview: () => api.get('/analytics/overview'),
  getAgentPerformance: () => api.get('/analytics/agent-performance')
};

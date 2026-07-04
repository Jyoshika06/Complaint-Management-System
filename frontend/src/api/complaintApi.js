import api from './axios';

export const complaintApi = {
  create: (data) => api.post('/complaints', data),
  getAll: (params) => api.get('/complaints', { params }),
  getById: (id) => api.get(`/complaints/${id}`),
  update: (id, data) => api.put(`/complaints/${id}`, data),
  remove: (id) => api.delete(`/complaints/${id}`),
  assign: (id, agentId) => api.put(`/complaints/${id}/assign`, { agentId }),
  updateStatus: (id, status, note) => api.put(`/complaints/${id}/status`, { status, note }),
  getAgentsList: () => api.get('/complaints/meta/agents'),
  getMessages: (id) => api.get(`/complaints/${id}/messages`),
  sendMessage: (id, text) => api.post(`/complaints/${id}/messages`, { text })
};

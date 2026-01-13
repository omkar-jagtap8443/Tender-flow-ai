import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4001/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
  
  register: (userData) =>
    api.post('/auth/register', userData),
};

// Tender APIs
export const tenderAPI = {
  discoverTenders: (params) =>
    api.get('/tenders/discover', { params }),
  
  getTenderDetails: (tenderId) =>
    api.get(`/tenders/${tenderId}/full-details`),
  
  analyzeTender: (data) =>
    api.post('/tenders/analyze', data),
  
  searchContent: (data) =>
    api.post('/tenders/search-content', data),
};

// Proposal APIs
export const proposalAPI = {
  createProposal: (tenderId) =>
    api.post('/proposals', { tenderId }),
  
  getMyProposals: (params) =>
    api.get('/proposals/my-proposals', { params }),
  
  getProposalById: (proposalId) =>
    api.get(`/proposals/${proposalId}`),
  
  updateSection: (sectionId, data) =>
    api.put(`/proposals/sections/${sectionId}`, data),
  
  checkCompliance: (sectionId) =>
    api.post(`/proposals/sections/${sectionId}/check-compliance`),
  
  submitProposal: (proposalId) =>
    api.post(`/proposals/${proposalId}/submit`),
  
  getAnalytics: () =>
    api.get('/proposals/analytics'),
};

// AI APIs
export const aiAPI = {
  chat: (message, context) =>
    api.post('/ai/chat', { message, context }),
};

export default api;

import axios from 'axios';

const API_BASE = 'http://localhost:8000';

const client = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses globally
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// ─── Auth/User API ───
export const authAPI = {
  login: (username, password) =>
    client.post('/api/auth/login', { username, password }),

  register: (username, password, full_name) =>
    client.post('/api/auth/register', { username, password, full_name }),
    
  getProfile: () => 
    client.get('/api/user/profile'),
    
  upgradeToPremium: () =>
    client.post('/api/user/upgrade'),
};

// ─── Lead API ───
export const leadAPI = {
  analyze: (company_name, save_to_db = true) =>
    client.post('/api/analyze', { company_name, save_to_db }),
    
  analyzeBulk: (companies, save_to_db = true) =>
    client.post('/api/analyze/bulk', { companies, save_to_db }),

  getLeads: (limit = 20) =>
    client.get('/api/leads', { params: { limit } }),

  getLeadCount: () =>
    client.get('/api/leads/count'),
};

// ─── Premium API ───
export const premiumAPI = {
  getContacts: (company) =>
    client.get('/api/premium/contacts', { params: { company } }),
    
  generateOutreach: (company_name, analysis) =>
    client.post('/api/premium/outreach', { company_name, analysis }),
    
  getRecommendations: (company_name, analysis) =>
    client.post('/api/premium/recommendations', { company_name, analysis }),
    
  getAnalytics: () =>
    client.get('/api/analytics'),
    
  track: (company_name) =>
    client.post('/api/track', { company_name }),
    
  untrack: (company) =>
    client.delete('/api/track', { params: { company } }),
    
  getTracked: () =>
    client.get('/api/track')
};

export default client;

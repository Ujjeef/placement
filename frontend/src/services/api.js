import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle global errors
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err.response?.data?.message;
    const url = err.config?.url || '';

    if (err.response?.status === 401) {
      // Don't redirect on /auth/me or /auth/login — these are called during
      // initial load and login attempt; redirecting causes the reload loop
      const isAuthCall = url.includes('/auth/me') || url.includes('/auth/login');
      if (!isAuthCall) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    else if (err.response?.status === 403) {
      toast.error(msg || 'Access denied.');
    }
    else if (err.response?.status >= 500) {
      toast.error('Server error. Please try again.');
    }

    return Promise.reject(err);
  }
);

export default api;

/* ── Auth ─────────────────────────────────────── */
export const authAPI = {
  registerStudent: (data) => api.post('/auth/register/student', data),
  registerCompany: (data) => api.post('/auth/register/company', data),
  registerAdmin:   (data) => api.post('/auth/register/admin', data),
  login:           (data) => api.post('/auth/login', data),
  getMe:           ()     => api.get('/auth/me'),
  logout:          ()     => api.post('/auth/logout'),
  changePassword:  (data) => api.put('/auth/change-password', data),
};

/* ── Student ──────────────────────────────────── */
export const studentAPI = {
  getProfile:       ()       => api.get('/student/profile'),
  updateProfile:    (data)   => api.put('/student/profile', data),
  getDashboard:     ()       => api.get('/student/dashboard'),
  getEligibleJobs:  ()       => api.get('/student/eligible-jobs'),
  getApplications:  ()       => api.get('/student/applications'),
  applyForJob:      (jobId)  => api.post(`/student/apply/${jobId}`),
  withdrawJob:      (jobId)  => api.put(`/student/withdraw/${jobId}`),
  uploadResume:     (formData) =>
    api.post('/student/upload-resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

/* ── Chat ─────────────────────────────────────── */
export const chatAPI = {
  sendMessage: (message) =>
    api.post('/student/chat', { message }),
};

/* ── Company ──────────────────────────────────── */
export const companyAPI = {
  getProfile:    ()                         => api.get('/companies/profile'),
  updateProfile: (data)                     => api.put('/companies/profile', data),
  getDashboard:  ()                         => api.get('/companies/dashboard'),
  postJob:       (data)                     => api.post('/companies/jobs', data),
  getJobs:       ()                         => api.get('/companies/jobs'),
  getApplicants: (jobId)                    => api.get(`/companies/jobs/${jobId}/applicants`),
  updateStatus:  (jobId, studentId, data)   => api.put(`/companies/jobs/${jobId}/applicants/${studentId}`, data),
};

/* ── Admin ────────────────────────────────────── */
export const adminAPI = {
  getDashboard:    ()           => api.get('/admin/dashboard'),
  getStatistics:   ()           => api.get('/admin/statistics'),
  getStudents:     (params)     => api.get('/admin/students', { params }),
  verifyStudent:   (id)         => api.put(`/admin/students/${id}/verify`),
  freezeStudent:   (id, data)   => api.put(`/admin/students/${id}/freeze`, data),
  getCompanies:    (params)     => api.get('/admin/companies', { params }),
  verifyCompany:   (id)         => api.put(`/admin/companies/${id}/verify`),
  getJobs:         (params)     => api.get('/admin/jobs', { params }),
  approveJob:      (id)         => api.put(`/admin/jobs/${id}/approve`),
};
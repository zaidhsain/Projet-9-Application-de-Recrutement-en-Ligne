import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    return Promise.reject(err);
  }
);

export const userApi = {
  register:      (data) => api.post('/users/register', data),
  login:         (data) => api.post('/users/login', data),
  getProfile:    (id)   => api.get(`/users/${id}`),
  updateProfile: (id, data) => api.put(`/users/${id}`, data),
};

export const jobApi = {
  getAll:          (params) => api.get('/jobs', { params }),
  search:          (params) => api.get('/jobs/search', { params }),
  getById:         (id)     => api.get(`/jobs/${id}`),
  create:          (data)   => api.post('/jobs', data),
  update:          (id, data) => api.put(`/jobs/${id}`, data),
  remove:          (id)     => api.delete(`/jobs/${id}`),
  getEmployerJobs: (empId)  => api.get(`/jobs/employer/${empId}`),
};

export const applicationApi = {
  apply:               (data)  => api.post('/applications', data),
  getById:             (id)    => api.get(`/applications/${id}`),
  getMyApplications:   ()      => api.get('/applications/my'),
  getJobApplications:  (jobId) => api.get(`/applications/job/${jobId}`),
  updateStatus:        (id, data) => api.put(`/applications/${id}/status`, data),
};

export const analyticsApi = {
  getFullReport:        () => api.get('/reports'),
  getJobsReport:        () => api.get('/reports/jobs'),
  getApplicationsReport:() => api.get('/reports/applications'),
  getUsersReport:       () => api.get('/reports/users'),
};

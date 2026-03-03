import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'https://hrms-backend-a451.onrender.com'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.detail ||
      err.response?.data?.message ||
      err.message ||
      'An unexpected error occurred'
    return Promise.reject(new Error(message))
  }
)

export const employeeService = {
  getAll:  ()     => api.get('/api/employees/').then(r => r.data),
  getOne:  (id)   => api.get(`/api/employees/${id}`).then(r => r.data),
  create:  (data) => api.post('/api/employees/', data).then(r => r.data),
  remove:  (id)   => api.delete(`/api/employees/${id}`),
}

export const attendanceService = {
  getAll:      (params = {}) => api.get('/api/attendance/', { params }).then(r => r.data),
  getByEmployee: (id, params = {}) => api.get(`/api/attendance/employee/${id}`, { params }).then(r => r.data),
  mark:        (data)        => api.post('/api/attendance/', data).then(r => r.data),
  remove:      (id)          => api.delete(`/api/attendance/${id}`),
}

export const dashboardService = {
  getStats: () => api.get('/api/dashboard/').then(r => r.data),
}

export default api

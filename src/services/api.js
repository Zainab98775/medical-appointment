import axios from 'axios';


// Create axios instance
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error);
  }
);

// Auth endpoints
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  doctorLogin: (data) => api.post('/auth/doctor-login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/update', data),
};

// Doctor endpoints

export const doctorAPI = {
  getMyProfile: () => api.get('/doctor/me'),             // GET doctor profile
  updateMyProfile: (data) => api.put('/doctor/me', data), // PUT update profile
  getAvailability: () => api.get('/doctor/availability'), // GET availability
  updateAvailability: (data) => api.put('/doctor/availability', data), // PUT availability
  getAppointments: () => api.get('/doctor/appointments'), // GET appointments
  updateAppointment: (id, data) =>
    api.patch(`/doctor/appointments/${id}`, data),        // PATCH appointment status
  savePrescription: (data) => api.post('/doctor/prescription', data), // POST prescription
  uploadPhoto: (formData) => api.post('/doctor/photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  uploadResource: (formData) => api.post('/doctor/resources', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getPatientHistory: (patientId) => api.get(`/doctor/patients/${patientId}/history`),
  markAppointmentComplete: (id) => api.patch(`/doctor/appointments/${id}/complete`),
  markAppointmentNoShow: (id) => api.patch(`/doctor/appointments/${id}/no-show`),
  getDoctorReviews: () => api.get('/doctor/reviews'),
};

// User endpoints
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
};

// Appointment endpoints
export const appointmentAPI = {
  createAppointment: (data) => api.post('/appointments', data),
  getUserAppointments: () => api.get('/appointments/user'),
  getDoctorAppointments: () => api.get('/appointments/doctor'),
  updateAppointment: (id, data) => api.put(`/appointments/${id}`, data),
  cancelAppointment: (id) => api.delete(`/appointments/${id}`),
};
//patient endpoints
export const patientAPI = {
  // browse doctors with filters
  getDoctors: (params) => api.get("/patient/doctors", { params }),

  // single doctor profile
  getDoctorProfile: (id) => api.get(`/patient/doctors/${id}`),

  // get available slots
  getDoctorSlots: (id, date) => api.get(`/patient/doctors/${id}/slots`, { params: { date } }),

  // appointment
  bookAppointment: (data) => api.post("/patient/appointments", data),
  getMyAppointments: () => api.get("/patient/appointments"),
  cancelAppointment: (id) =>
    api.patch(`/patient/appointments/${id}/cancel`),

  // documents & prescriptions
  uploadDocument: (data) =>
    api.post("/patient/documents", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  getPrescriptions: () => api.get("/patient/prescriptions"),
};

// Notification endpoints
export const notificationAPI = {
  getNotifications: (unreadOnly = false) =>
    api.get('/notifications', { params: { unreadOnly } }),
  markAsRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllAsRead: () => api.patch('/notifications/read-all'),
};

// Chat endpoints
export const chatAPI = {
  getUnreadCount: () => api.get('/chat/unread-count'),
  markAsRead: (appointmentId) => api.patch(`/chat/mark-as-read/${appointmentId}`),
  uploadDocument: (formData) => api.post('/chat/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

// Admin Management
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUserStatus: (id, isActive) => api.patch(`/admin/users/${id}/status`, { isActive }),
  approveDoctor: (id, isApproved) => api.patch(`/admin/doctors/${id}/approve`, { isApproved }),
  getAppointments: () => api.get('/admin/appointments'),
  getChatLogs: (appointmentId) => api.get(`/admin/appointments/${appointmentId}/chat-logs`),
  createAnnouncement: (data) => api.post('/admin/announcements', data),
  getAnnouncements: () => api.get('/admin/announcements'),
};

export default api;

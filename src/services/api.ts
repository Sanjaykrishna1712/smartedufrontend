// src/services/api.ts
import axios from 'axios';

const API_BASE_URL = 'https://smartedubackend-1.onrender.com/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    const schoolId = localStorage.getItem('school_id');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    if (schoolId) {
      config.headers['X-School-ID'] = schoolId;
      
      // Also add school_id to query params if not already present
      if (config.params) {
        config.params.school_id = config.params.school_id || schoolId;
      } else {
        config.params = { school_id: schoolId };
      }
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('token');
      localStorage.removeItem('school_id');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Dashboard API calls
export const dashboardAPI = {
  // Get dashboard overview
  getOverview: async (schoolId: string) => {
    const [teachers, students, classes, content, events] = await Promise.all([
      api.get(`/teachers/statistics?school_id=${schoolId}`),
      api.get(`/students/statistics?school_id=${schoolId}`),
      api.get(`/dashboard/stats?school_id=${schoolId}`),
      api.get(`/content/stats`),
      api.get(`/calendar/events/upcoming?school_id=${schoolId}`)
    ]);
    
    return {
      teachers: teachers.data,
      students: students.data,
      classes: classes.data,
      content: content.data,
      events: events.data
    };
  },

  // Get recent activities
  getRecentActivities: async (schoolId: string) => {
    try {
      const response = await api.get(`/calendar/events/upcoming?school_id=${schoolId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching recent activities:', error);
      return { events: [] };
    }
  },

  // Get school info
  getSchoolInfo: async (schoolId: string) => {
    try {
      const response = await api.get(`/admin/school-contacts?school_id=${schoolId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching school info:', error);
      return null;
    }
  },

  // Get quick stats
  getQuickStats: async (schoolId: string) => {
    try {
      const response = await api.get(`/dashboard/stats?school_id=${schoolId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching quick stats:', error);
      return { stats: {} };
    }
  }
};

export { api };
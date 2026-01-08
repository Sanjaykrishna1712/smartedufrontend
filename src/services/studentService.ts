// src/services/studentService.ts
import axios from 'axios';

const API_URL = 'https://smartedubackend-1.onrender.com';

// Configure axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Add request interceptor to include token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  // Add timestamp to avoid caching
  if (config.method === 'get') {
    config.params = {
      ...config.params,
      _t: Date.now()
    };
  }
  
  return config;
});

// Helper function to get school_id from various sources
const getSchoolId = (): string | null => {
  console.log('🔍 Looking for school_id...');
  
  // 1. Check localStorage
  const fromLocalStorage = localStorage.getItem('school_id');
  console.log('   localStorage.school_id:', fromLocalStorage);
  if (fromLocalStorage) {
    console.log('✅ Found school_id in localStorage');
    return fromLocalStorage;
  }
  
  // 2. Check user data
  const userData = localStorage.getItem('user');
  console.log('   localStorage.user exists:', !!userData);
  if (userData) {
    try {
      const user = JSON.parse(userData);
      console.log('   Parsed user data:', user);
      
      if (user.schoolId) {
        console.log('✅ Found schoolId in user data:', user.schoolId);
        // Store it in localStorage for future use
        localStorage.setItem('school_id', user.schoolId);
        return user.schoolId;
      }
      if (user.school_id) {
        console.log('✅ Found school_id in user data:', user.school_id);
        localStorage.setItem('school_id', user.school_id);
        return user.school_id;
      }
      if (user.school?.school_id) {
        console.log('✅ Found school.school_id in user data:', user.school.school_id);
        localStorage.setItem('school_id', user.school.school_id);
        return user.school.school_id;
      }
      console.log('❌ No school_id or schoolId found in user data');
    } catch (e) {
      console.error('Error parsing user data:', e);
    }
  }
  
  // 3. Check school data
  const schoolData = localStorage.getItem('school_data');
  console.log('   localStorage.school_data exists:', !!schoolData);
  if (schoolData) {
    try {
      const school = JSON.parse(schoolData);
      console.log('   Parsed school data:', school);
      
      if (school.school_id) {
        console.log('✅ Found school_id in school_data:', school.school_id);
        localStorage.setItem('school_id', school.school_id);
        return school.school_id;
      }
      if (school.id) {
        console.log('✅ Found id in school_data:', school.id);
        localStorage.setItem('school_id', school.id);
        return school.id;
      }
      console.log('❌ No school_id found in school_data');
    } catch (e) {
      console.error('Error parsing school data:', e);
    }
  }
  
  // 4. Check if there's a token at least
  const token = localStorage.getItem('token');
  console.log('   localStorage.token exists:', !!token);
  
  // 5. List all localStorage items for debugging
  console.log('📋 All localStorage items:');
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    const value = localStorage.getItem(key!);
    console.log(`   ${key}: ${value?.substring(0, 100)}...`);
  }
  
  console.log('❌ No school_id found anywhere');
  return null;
};

// Add a fallback mechanism to ensure school_id is always available
const ensureSchoolId = async (): Promise<string> => {
  let schoolId = getSchoolId();
  
  if (schoolId) {
    return schoolId;
  }
  
  // If no school_id found, try to fetch user info from API
  try {
    console.log('🔄 No school_id in localStorage, fetching user info from API...');
    
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('No authentication token found');
    }
    
    const response = await api.get('/api/auth/me');
    const userData = response.data;
    
    if (userData && userData.success !== false) {
      // Store user data
      localStorage.setItem('user', JSON.stringify(userData.data || userData));
      
      // Extract school_id from different possible locations
      const data = userData.data || userData;
      schoolId = data.schoolId || data.school_id || 
                 data.school?.school_id || data.school?.id ||
                 data.institutionId || data.institution_id;
      
      if (schoolId) {
        localStorage.setItem('school_id', schoolId.toString());
        console.log('✅ Retrieved and stored school_id from API:', schoolId);
        return schoolId.toString();
      }
    }
    
    throw new Error('No school_id found in user data from API');
  } catch (error: any) {
    console.error('Failed to fetch user info:', error);
    
    // If we have a token but can't get school_id, clear everything and redirect
    if (localStorage.getItem('token')) {
      console.log('⚠️ Token exists but cannot get school_id, clearing auth data');
      clearAuthData();
    }
    
    throw new Error('Unable to determine school. Please log in again.');
  }
};

// Function to clear all auth data
const clearAuthData = (): void => {
  console.log('🧹 Clearing authentication data...');
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('school_id');
  localStorage.removeItem('school_data');
};

// Function to handle login redirect
const redirectToLogin = (): void => {
  console.log('🔐 Redirecting to login...');
  clearAuthData();
  window.location.href = '/login';
};

// Utility function to set school data after login/signup
export const setSchoolData = (data: any): void => {
  console.log('🏫 Setting school data:', data);
  
  // Extract school_id from different possible locations
  let schoolId = data.school_id || data.schoolId || 
                 data.school?.school_id || data.school?.id ||
                 data.institutionId || data.institution_id;
  
  // Store school_id in localStorage
  if (schoolId) {
    localStorage.setItem('school_id', schoolId.toString());
    console.log('✅ Stored school_id:', schoolId);
  }
  
  // Store complete school data if available
  if (data.school) {
    localStorage.setItem('school_data', JSON.stringify(data.school));
  }
  
  // Store user data if available
  if (data.user || data) {
    const userData = data.user || data;
    localStorage.setItem('user', JSON.stringify(userData));
  }
  
  console.log('✅ School data stored successfully');
};

// Student service
export const studentService = {
  // Get all students with pagination
  getAllStudents: async (params?: {
    page?: number;
    limit?: number;
    class?: string;
    section?: string;
    status?: string;
    search?: string;
    school_id?: string;
  }) => {
    try {
      const queryParams: any = { ...params };
      
      // Get school_id - try to ensure it exists
      let schoolId = params?.school_id;
      
      if (!schoolId) {
        try {
          schoolId = await ensureSchoolId();
        } catch (error: any) {
          console.error('❌ Failed to get school_id:', error.message);
          
          return {
            success: false,
            error: 'School ID is required. Please log in first.',
            data: [],
            pagination: { page: 1, limit: 10, total: 0, pages: 1 },
            redirectToLogin: true
          };
        }
      }
      
      queryParams.school_id = schoolId;
      console.log('🔍 Fetching students for school:', schoolId, 'with params:', queryParams);
      
      const response = await api.get('/api/students', { params: queryParams });
      
      // Check if response indicates auth issue
      if (response.data.success === false && response.data.redirectToLogin) {
        redirectToLogin();
        return response.data;
      }
      
      return response.data;
    } catch (error: any) {
      console.error('Error fetching students:', error);
      
      // Check if it's an auth error
      if (error.response?.status === 401) {
        redirectToLogin();
        return {
          success: false,
          error: 'Your session has expired. Please log in again.',
          data: [],
          pagination: { page: 1, limit: 10, total: 0, pages: 1 },
          redirectToLogin: true
        };
      }
      
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Failed to fetch students',
        data: [],
        pagination: { page: 1, limit: 10, total: 0, pages: 1 }
      };
    }
  },

  // Add single student
  addStudent: async (studentData: any) => {
    try {
      // Ensure we have school_id
      if (!studentData.school_id) {
        const schoolId = await ensureSchoolId();
        studentData.school_id = schoolId;
      }
      
      console.log('📤 Adding student with data:', studentData);
      
      const response = await api.post('/api/students', studentData);
      return response.data;
    } catch (error: any) {
      console.error('Error adding student:', error);
      
      if (error.response?.status === 401) {
        redirectToLogin();
      }
      
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Failed to add student',
        status: error.response?.status || 500
      };
    }
  },

  // Update student
  updateStudent: async (studentId: string, studentData: any) => {
    try {
      // Add school_id if not provided
      if (!studentData.school_id) {
        const schoolId = await ensureSchoolId();
        studentData.school_id = schoolId;
      }
      
      const response = await api.put(`/api/students/${studentId}`, studentData);
      return response.data;
    } catch (error: any) {
      console.error('Error updating student:', error);
      
      if (error.response?.status === 401) {
        redirectToLogin();
      }
      
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Failed to update student'
      };
    }
  },

  // Delete student
  deleteStudent: async (studentId: string) => {
    try {
      // Get school_id for the request
      const schoolId = await ensureSchoolId();
      const response = await api.delete(`/api/students/${studentId}`, {
        params: { school_id: schoolId }
      });
      return response.data;
    } catch (error: any) {
      console.error('Error deleting student:', error);
      
      if (error.response?.status === 401) {
        redirectToLogin();
      }
      
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Failed to delete student'
      };
    }
  },

  // Bulk import students
  bulkImportStudents: async (file: File, schoolId?: string) => {
    try {
      console.log('📤 Starting import for file:', file.name, 'size:', file.size);
      
      const formData = new FormData();
      formData.append('file', file);
      
      // Use provided schoolId or get from storage
      const finalSchoolId = schoolId || await ensureSchoolId();
      
      if (!finalSchoolId) {
        console.error('❌ No school_id found');
        throw new Error('School ID is required for bulk import');
      }
      
      console.log('🏫 Using school_id:', finalSchoolId);
      formData.append('school_id', finalSchoolId);
      
      const response = await api.post('/api/students/bulk-import', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000, // 30 seconds timeout
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / (progressEvent.total || 1)
          );
          console.log(`📤 Upload progress: ${percentCompleted}%`);
        },
      });
      
      console.log('✅ Import response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Import error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      
      if (error.response?.status === 401) {
        redirectToLogin();
      }
      
      throw error;
    }
  },

  // Bulk delete students
  bulkDeleteStudents: async (studentIds: string[]) => {
    try {
      const schoolId = await ensureSchoolId();
      
      const response = await api.post('/api/students/bulk-delete', { 
        student_ids: studentIds,
        school_id: schoolId
      });
      
      return response.data;
    } catch (error: any) {
      console.error('Error bulk deleting students:', error);
      
      if (error.response?.status === 401) {
        redirectToLogin();
      }
      
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Failed to delete students'
      };
    }
  },

  // Get student statistics
  getStudentStatistics: async () => {
    try {
      const schoolId = await ensureSchoolId();
      
      if (!schoolId) {
        return {
          success: false,
          error: 'School ID is required',
          data: null
        };
      }
      
      const response = await api.get('/api/students/statistics', {
        params: { school_id: schoolId }
      });
      
      return response.data;
    } catch (error: any) {
      console.error('Error fetching statistics:', error);
      
      if (error.response?.status === 401) {
        redirectToLogin();
      }
      
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Failed to fetch statistics'
      };
    }
  },

  // Download template
  downloadTemplate: async () => {
    try {
      const response = await api.get('/api/students/template', {
        responseType: 'blob',
      });
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'students_import_template.xlsx');
      document.body.appendChild(link);
      link.click();
      
      // Clean up
      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }, 100);
      
      return { success: true, message: 'Template downloaded successfully' };
    } catch (error: any) {
      console.error('Error downloading template:', error);
      
      if (error.response?.status === 401) {
        redirectToLogin();
      }
      
      return { 
        success: false, 
        error: error.message || 'Failed to download template' 
      };
    }
  },

  // Get student by ID
  getStudentById: async (studentId: string) => {
    try {
      const schoolId = await ensureSchoolId();
      
      const response = await api.get(`/api/students/${studentId}`, {
        params: { school_id: schoolId }
      });
      
      return response.data;
    } catch (error: any) {
      console.error('Error fetching student:', error);
      
      if (error.response?.status === 401) {
        redirectToLogin();
      }
      
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Failed to fetch student'
      };
    }
  },

  // Utility function to validate school_id
  validateSchoolId: (): boolean => {
    const schoolId = getSchoolId();
    return !!schoolId;
  },

  // Debug function to check storage
  debugStorage: () => {
    console.group('🔍 Storage Debug Info');
    console.log('Token:', localStorage.getItem('token') ? 'Exists' : 'Missing');
    console.log('User Data:', localStorage.getItem('user'));
    console.log('School ID:', localStorage.getItem('school_id'));
    console.log('School Data:', localStorage.getItem('school_data'));
    
    const schoolId = getSchoolId();
    console.log('getSchoolId() result:', schoolId);
    console.groupEnd();
    
    return {
      token: !!localStorage.getItem('token'),
      user: localStorage.getItem('user'),
      school_id: localStorage.getItem('school_id'),
      school_data: localStorage.getItem('school_data'),
      getSchoolIdResult: schoolId
    };
  },

  // Force clear and redirect
  forceLogout: () => {
    redirectToLogin();
  }
};

// Error interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    
    if (error.response?.status === 401) {
      // Unauthorized - redirect to login
      console.log('🔒 401 Unauthorized, redirecting to login');
      setTimeout(() => {
        redirectToLogin();
      }, 100);
    } else if (error.response?.status === 403) {
      console.log('🚫 403 Forbidden');
      // You might want to show a permission denied message
    } else if (error.code === 'ECONNABORTED') {
      console.error('⏰ Request timeout');
    } else if (!error.response) {
      console.error('🌐 Network error - check if server is running');
    }
    
    return Promise.reject(error);
  }
);



export default studentService;
// src/services/teacherAPI.ts
const API_BASE = 'https://smartedubackend-1.onrender.com/api';

// Type definitions
export interface Teacher {
  _id: string;
  employee_id: string;
  name: string;
  email: string;
  subject: string;
  phone: string;
  classes: string[];
  status: 'active' | 'inactive';
  join_date: string;
  qualifications: string[];
  experience: number;
  address?: string;
  date_of_birth?: string;
  emergency_contact?: string;
  profile_image?: string;
  department?: string;
  designation?: string;
  school_id?: string;
  school_name?: string;
  gender?: string;
  blood_group?: string;
  salary?: number;
}

export interface PaginatedResponse {
  teachers: Teacher[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface QueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  subject?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  [key: string]: any;
}

// Helper function to clean parameters
const cleanParams = (params: QueryParams): Record<string, string> => {
  const clean: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== 'undefined' && value !== 'null') {
      clean[key] = String(value);
    }
  }
  return clean;
};

// Helper function to get schoolId from user data
// Helper function to get schoolId from user data
const getSchoolId = (): string => {
  try {
    const userData = localStorage.getItem('user_data');
    if (!userData) {
      console.warn('⚠️ No user_data found in localStorage');
      return '';
    }
    
    const user = JSON.parse(userData);
    
    // Try multiple possible field names for school_id
    const schoolId = user.school_id || 
                     user.schoolId || 
                     user.school?.school_id ||
                     user.school?.id ||
                     (user.role === 'principal' ? user.school_id : '');
    
    console.log('🔍 Extracted schoolId:', {
      schoolId,
      userRole: user.role,
      userName: user.fullName || user.name,
      userData: user // Log full user data for debugging
    });
    
    return schoolId || '';
  } catch (error) {
    console.error('❌ Error getting schoolId:', error);
    return '';
  }
};

// Debug function to check localStorage
const debugLocalStorage = () => {
  console.log('🔍 DEBUG LocalStorage:');
  console.log('  token:', localStorage.getItem('token'));
  console.log('  user_data:', localStorage.getItem('user_data'));
  console.log('  auth_token:', localStorage.getItem('auth_token'));
  
  try {
    const userData = localStorage.getItem('user_data');
    if (userData) {
      const user = JSON.parse(userData);
      console.log('  Parsed user data:', user);
      console.log('  School ID fields:', {
        schoolId: user.schoolId,
        school_id: user.school_id,
        school: user.school,
        role: user.role
      });
    }
  } catch (e) {
    console.error('  Error parsing user_data:', e);
  }
};

// Helper function for API requests
const apiRequest = async (endpoint: string, options: RequestInit = {}): Promise<any> => {
  const token = localStorage.getItem('auth_token') || localStorage.getItem('token') || sessionStorage.getItem('token') || '';
  
  const defaultOptions: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    },
    credentials: 'include' as RequestCredentials,
  };

  const mergedOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };

  // Remove Content-Type for FormData requests
  if (mergedOptions.body instanceof FormData) {
    delete mergedOptions.headers?.['Content-Type'];
  }

  console.log(`🌐 Making API request to: ${API_BASE}${endpoint}`);
  console.log('Options:', { 
    ...mergedOptions, 
    headers: { ...mergedOptions.headers, Authorization: token ? 'Bearer [TOKEN]' : 'No token' },
    body: mergedOptions.body instanceof FormData ? '[FormData]' : mergedOptions.body 
  });

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, mergedOptions);
    
    console.log(`📥 Response status: ${response.status} ${response.statusText}`);
    
    // Handle non-JSON responses (like file downloads)
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      const data = await response.json();
      console.log('📦 Response data:', data);
      
      if (!response.ok) {
        throw new Error(data.error || data.message || `HTTP error! status: ${response.status}`);
      }
      
      if (data.success === false) {
        throw new Error(data.error || data.message || 'Request failed');
      }
      
      return data;
    } else {
      // For non-JSON responses (like file downloads), return the response
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response;
    }
  } catch (error: any) {
    console.error('❌ API request failed:', error);
    throw error;
  }
};

// Test API connection
export const teacherAPI = {
  testConnection: async (): Promise<ApiResponse> => {
    return apiRequest('/teachers/test');
  },

  // Get all teachers
  // Get all teachers
getTeachers: async (params: QueryParams = {}): Promise<ApiResponse<PaginatedResponse>> => {
  try {
    debugLocalStorage(); // Debug localStorage
    
    // Get schoolId using helper
    const schoolId = getSchoolId();
    
    if (!schoolId) {
      console.error('❌ No schoolId found! Cannot fetch teachers.');
      return {
        success: false,
        error: 'School ID is required. Please log in again.'
      };
    }
    
    // Clean up parameters
    const cleanedParams: Record<string, string> = {};
    
    // ADD SCHOOL_ID FIRST - This is critical!
    cleanedParams.school_id = schoolId.trim();
    
    // Add all other parameters
    Object.keys(params).forEach(key => {
      const value = params[key];
      if (value !== undefined && value !== null && value !== '' && value !== 'undefined' && value !== 'null') {
        cleanedParams[key] = String(value);
      }
    });
    
    const query = new URLSearchParams(cleanedParams).toString();
    const url = `/teachers${query ? `?${query}` : ''}`;
    
    console.log('🔍 Fetching teachers with params:', cleanedParams);
    console.log('🔍 Full URL:', url);
    
    const data = await apiRequest(url);
    
    // Ensure the response has the expected structure
    if (data.data && data.data.teachers && data.data.pagination) {
      return {
        success: true,
        data: data.data
      };
    } else if (data.teachers && data.pagination) {
      // Handle if data is directly in response
      return {
        success: true,
        data: data
      };
    } else {
      throw new Error('Invalid response format from server');
    }
  } catch (error: any) {
    console.error('❌ Error in getTeachers:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch teachers'
    };
  }
},

  // Get teacher by ID
  getTeacherById: async (id: string): Promise<ApiResponse<Teacher>> => {
    try {
      const data = await apiRequest(`/teachers/${id}`);
      return {
        success: true,
        data: data.data
      };
    } catch (error: any) {
      console.error('❌ Error in getTeacherById:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch teacher'
      };
    }
  },

  // Add single teacher
  addTeacher: async (teacherData: Partial<Teacher>): Promise<ApiResponse> => {
    try {
      console.log('📝 Adding teacher with data:', teacherData);
      
      // Get schoolId for the new teacher
      const schoolId = getSchoolId();
      
      // Clean the data
      const cleanedData: any = {
        name: teacherData.name?.trim(),
        email: teacherData.email?.trim().toLowerCase(),
        phone: teacherData.phone?.trim() || '',
        subject: teacherData.subject?.trim(),
        classes: Array.isArray(teacherData.classes) 
          ? teacherData.classes 
          : typeof teacherData.classes === 'string'
            ? teacherData.classes.split(',').map(c => c.trim()).filter(c => c)
            : [],
        status: teacherData.status || 'active',
        qualifications: Array.isArray(teacherData.qualifications)
          ? teacherData.qualifications
          : typeof teacherData.qualifications === 'string'
            ? teacherData.qualifications.split(',').map(q => q.trim()).filter(q => q)
            : [],
        experience: teacherData.experience || 0,
        address: teacherData.address || '',
        date_of_birth: teacherData.date_of_birth || '',
        emergency_contact: teacherData.phone || '',
        gender: teacherData.gender || '',
        blood_group: teacherData.blood_group || '',
        designation: teacherData.designation || 'Teacher',
        department: teacherData.department || '',
        salary: teacherData.salary || 0,
        school_id: schoolId || teacherData.school_id || 'SCH001' // Use current user's school
      };
      
      console.log('📝 Prepared teacher data:', cleanedData);
      
      // Try both endpoints
      try {
        const data = await apiRequest('/teachers/register', {
          method: 'POST',
          body: JSON.stringify(cleanedData),
        });
        
        return {
          success: true,
          message: data.message || 'Teacher added successfully',
          data: data.data
        };
      } catch (registerError: any) {
        console.log('⚠️ Register endpoint failed, trying add endpoint...');
        
        // Fallback to simpler endpoint
        const data = await apiRequest('/teachers/add', {
          method: 'POST',
          body: JSON.stringify(cleanedData),
        });
        
        return {
          success: true,
          message: data.message || 'Teacher added successfully',
          data: data.data
        };
      }
    } catch (error: any) {
      console.error('❌ Error in addTeacher:', error);
      return {
        success: false,
        error: error.message || 'Failed to add teacher'
      };
    }
  },

  // Update teacher
  updateTeacher: async (id: string, teacherData: Partial<Teacher>): Promise<ApiResponse> => {
    try {
      console.log('📝 Updating teacher:', id, teacherData);
      
      const cleanedData: any = {};
      
      // Only include fields that are provided
      if (teacherData.name !== undefined) cleanedData.name = teacherData.name.trim();
      if (teacherData.email !== undefined) cleanedData.email = teacherData.email.trim().toLowerCase();
      if (teacherData.phone !== undefined) cleanedData.phone = teacherData.phone.trim();
      if (teacherData.subject !== undefined) cleanedData.subject = teacherData.subject.trim();
      if (teacherData.classes !== undefined) {
        cleanedData.classes = Array.isArray(teacherData.classes) 
          ? teacherData.classes 
          : typeof teacherData.classes === 'string'
            ? teacherData.classes.split(',').map(c => c.trim()).filter(c => c)
            : [];
      }
      if (teacherData.status !== undefined) cleanedData.status = teacherData.status;
      if (teacherData.qualifications !== undefined) {
        cleanedData.qualifications = Array.isArray(teacherData.qualifications)
          ? teacherData.qualifications
          : typeof teacherData.qualifications === 'string'
            ? teacherData.qualifications.split(',').map(q => q.trim()).filter(q => q)
            : [];
      }
      if (teacherData.experience !== undefined) cleanedData.experience = teacherData.experience;
      if (teacherData.address !== undefined) cleanedData.address = teacherData.address;
      if (teacherData.date_of_birth !== undefined) cleanedData.date_of_birth = teacherData.date_of_birth;
      if (teacherData.gender !== undefined) cleanedData.gender = teacherData.gender;
      if (teacherData.blood_group !== undefined) cleanedData.blood_group = teacherData.blood_group;
      if (teacherData.designation !== undefined) cleanedData.designation = teacherData.designation;
      if (teacherData.department !== undefined) cleanedData.department = teacherData.department;
      if (teacherData.salary !== undefined) cleanedData.salary = teacherData.salary;
      if (teacherData.school_id !== undefined) cleanedData.school_id = teacherData.school_id;
      
      const data = await apiRequest(`/teachers/${id}`, {
        method: 'PUT',
        body: JSON.stringify(cleanedData),
      });
      
      return {
        success: true,
        message: data.message || 'Teacher updated successfully',
        data: data.data
      };
    } catch (error: any) {
      console.error('❌ Error in updateTeacher:', error);
      return {
        success: false,
        error: error.message || 'Failed to update teacher'
      };
    }
  },

  // Delete teacher
  deleteTeacher: async (id: string): Promise<ApiResponse> => {
    try {
      console.log('🗑️ Deleting teacher:', id);
      
      const data = await apiRequest(`/teachers/${id}`, {
        method: 'DELETE',
      });
      
      return {
        success: true,
        message: data.message || 'Teacher deleted successfully'
      };
    } catch (error: any) {
      console.error('❌ Error in deleteTeacher:', error);
      return {
        success: false,
        error: error.message || 'Failed to delete teacher'
      };
    }
  },

  // Update teacher status
  updateTeacherStatus: async (id: string, status: 'active' | 'inactive'): Promise<ApiResponse> => {
    try {
      const data = await apiRequest(`/teachers/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      
      return {
        success: true,
        message: data.message || 'Status updated successfully'
      };
    } catch (error: any) {
      console.error('❌ Error in updateTeacherStatus:', error);
      return {
        success: false,
        error: error.message || 'Failed to update status'
      };
    }
  },

  // Reset teacher password
  resetPassword: async (id: string): Promise<ApiResponse> => {
    try {
      const data = await apiRequest(`/teachers/${id}/reset-password`, {
        method: 'POST',
      });
      
      return {
        success: true,
        message: data.message || 'Password reset successfully',
        data: data.data
      };
    } catch (error: any) {
      console.error('❌ Error in resetPassword:', error);
      return {
        success: false,
        error: error.message || 'Failed to reset password'
      };
    }
  },

  // Search teachers
  searchTeachers: async (query: string): Promise<ApiResponse<{ teachers: Teacher[]; count: number }>> => {
    try {
      // Get schoolId for search
      const schoolId = getSchoolId();
      
      if (!schoolId) {
        return {
          success: false,
          error: 'School ID is required. Please log in again.'
        };
      }
      
      const url = `/teachers/search?q=${encodeURIComponent(query)}&limit=20&school_id=${encodeURIComponent(schoolId)}`;
      const data = await apiRequest(url);
      
      return {
        success: true,
        data: data.data
      };
    } catch (error: any) {
      console.error('❌ Error in searchTeachers:', error);
      return {
        success: false,
        error: error.message || 'Failed to search teachers'
      };
    }
  },

  // Get teacher statistics
  getStatistics: async (): Promise<ApiResponse<any>> => {
    try {
      // Get schoolId for statistics
      const schoolId = getSchoolId();
      
      if (!schoolId) {
        return {
          success: false,
          error: 'School ID is required. Please log in again.'
        };
      }
      
      const url = `/teachers/statistics?school_id=${encodeURIComponent(schoolId)}`;
      const data = await apiRequest(url);
      
      return {
        success: true,
        data: data.data
      };
    } catch (error: any) {
      console.error('❌ Error in getStatistics:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch statistics'
      };
    }
  },

  // Bulk import teachers
  bulkImport: async (file: File): Promise<ApiResponse> => {
    try {
      console.log('📤 Bulk import with file:', file.name, file.size, file.type);
      
      // Get schoolId for bulk import
      const schoolId = getSchoolId();
      
      if (!schoolId) {
        return {
          success: false,
          error: 'School ID is required. Please log in again.'
        };
      }
      
      const formData = new FormData();
      formData.append('file', file);
      formData.append('school_id', schoolId); // Add school_id to form data
      
      const data = await apiRequest('/teachers/bulk-import', {
        method: 'POST',
        body: formData,
      });
      
      return {
        success: true,
        message: data.message || 'Bulk import completed',
        data: data.data
      };
    } catch (error: any) {
      console.error('❌ Error in bulkImport:', error);
      return {
        success: false,
        error: error.message || 'Failed to import teachers'
      };
    }
  },

  // Download template
  downloadTemplate: async (): Promise<ApiResponse> => {
    try {
      console.log('📥 Downloading template...');
      
      const response = await apiRequest('/teachers/bulk-import/template');
      
      if (response instanceof Response) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'teachers_import_template.xlsx';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        console.log('✅ Template downloaded successfully');
        return {
          success: true,
          message: 'Template downloaded successfully'
        };
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error: any) {
      console.error('❌ Error in downloadTemplate:', error);
      return {
        success: false,
        error: error.message || 'Failed to download template'
      };
    }
  },

  // Export teachers
  exportTeachers: async (params: QueryParams = {}): Promise<ApiResponse> => {
    try {
      // Get schoolId for export
      const schoolId = getSchoolId();
      
      if (!schoolId) {
        return {
          success: false,
          error: 'School ID is required. Please log in again.'
        };
      }
      
      const cleanedParams = cleanParams(params);
      
      // ADD SCHOOL_ID
      cleanedParams.school_id = schoolId;
      
      const query = new URLSearchParams(cleanedParams).toString();
      const url = `/teachers/export${query ? `?${query}` : ''}`;
      
      console.log('📤 Exporting teachers with params:', cleanedParams);
      
      const response = await apiRequest(url);
      
      if (response instanceof Response) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const timestamp = new Date().toISOString().split('T')[0];
        a.download = `teachers_export_${schoolId}_${timestamp}.xlsx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        console.log('✅ Export completed successfully');
        return {
          success: true,
          message: 'Export completed successfully'
        };
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error: any) {
      console.error('❌ Error in exportTeachers:', error);
      return {
        success: false,
        error: error.message || 'Failed to export teachers'
      };
    }
  },

  // Get teachers by school (alternative endpoint)
  getTeachersBySchool: async (schoolId: string, params: QueryParams = {}): Promise<ApiResponse<PaginatedResponse>> => {
    try {
      const cleanedParams: Record<string, string> = {};
      
      if (params.page) cleanedParams.page = String(params.page);
      if (params.limit) cleanedParams.limit = String(params.limit);
      if (params.status && params.status !== 'all') cleanedParams.status = params.status;
      
      const query = new URLSearchParams(cleanedParams).toString();
      const url = `/teachers/school/${schoolId}${query ? `?${query}` : ''}`;
      
      console.log('🔍 Fetching teachers for school:', schoolId);
      
      const data = await apiRequest(url);
      
      return {
        success: true,
        data: data.data
      };
    } catch (error: any) {
      console.error('❌ Error in getTeachersBySchool:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch school teachers'
      };
    }
  }
};
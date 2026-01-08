// src/contexts/AuthContext.tsx
import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

// Types
interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'student' | 'teacher' | 'principal' | 'superadmin' | 'admin' | 'parent';
  schoolId?: string;
  schoolName?: string;
  [key: string]: any;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string, role: string) => Promise<void>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
  hasRole: (roles: string | string[]) => boolean;
  hasPermission: (permission: string) => boolean;
  refreshAuth: () => Promise<void>;
}

interface DecodedToken {
  user_id: string;
  user_role: string;
  email?: string;
  name?: string;
  student_email?: string;
  teacher_email?: string;
  principal_email?: string;
  student_name?: string;
  teacher_name?: string;
  principal_name?: string;
  school_id?: string;
  school_name?: string;
  role?: string;
  id?: string;
  exp: number;
  iat: number;
  [key: string]: any;
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// API configuration
const API_URL = import.meta.env.VITE_API_URL || 'https://smartedubackend-1.onrender.com';
const TOKEN_KEY = 'auth_token';
const USER_KEY = 'user_data';

// Helper function to create user from token
const createUserFromToken = (decoded: DecodedToken): User | null => {
  try {
    console.log('🔧 Creating user from token:', decoded);
    
    const userRole = decoded.user_role || decoded.role;
    if (!userRole) {
      console.error('No role found in token');
      return null;
    }
    
    const user: User = {
      id: decoded.user_id || decoded.id || `user_${Date.now()}`,
      email: decoded.email || decoded.student_email || decoded.teacher_email || decoded.principal_email || 'unknown@example.com',
      fullName: decoded.name || decoded.student_name || decoded.teacher_name || decoded.principal_name || 'Unknown User',
      role: userRole as User['role'],
      schoolId: decoded.school_id,
      schoolName: decoded.school_name,
      ...decoded
    };
    
    console.log('✅ User created from token:', user);
    return user;
  } catch (error) {
    console.error('Error creating user from token:', error);
    return null;
  }
};

// Axios instance with interceptors
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token expiration
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (refreshToken) {
          const response = await axios.post(`${API_URL}/api/auth/refresh-token`, {
            refresh_token: refreshToken,
          });
          
          const { token, refresh_token } = response.data.data;
          
          localStorage.setItem(TOKEN_KEY, token);
          localStorage.setItem('refresh_token', refresh_token);
          
          originalRequest.headers.Authorization = `Bearer ${token}`;
          
          return api(originalRequest);
        }
      } catch (refreshError) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

// Auth Provider Component
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Update the useEffect that initializes auth
  useEffect(() => {
    const initAuth = () => {
      try {
        const storedToken = localStorage.getItem(TOKEN_KEY);
        const storedUser = localStorage.getItem(USER_KEY);
        
        console.log('🔐 AuthContext: Initializing auth...', {
          hasToken: !!storedToken,
          hasUser: !!storedUser,
          token: storedToken ? `${storedToken.substring(0, 50)}...` : 'none'
        });
        
        if (storedToken) {
          try {
            // Try to decode the token
            const decoded = jwtDecode<DecodedToken>(storedToken);
            const currentTime = Date.now() / 1000;
            
            console.log('🔍 Token decoded:', {
              decoded,
              exp: decoded.exp,
              currentTime,
              isExpired: decoded.exp < currentTime
            });
            
            if (decoded.exp < currentTime) {
              console.log('❌ Token expired');
              localStorage.removeItem(TOKEN_KEY);
              localStorage.removeItem(USER_KEY);
              setToken(null);
              setUser(null);
            } else {
              setToken(storedToken);
              
              // If we have stored user data, use it
              if (storedUser) {
                try {
                  const userData = JSON.parse(storedUser);
                  setUser(userData);
                  console.log('✅ User loaded from localStorage:', userData);
                } catch (e) {
                  console.error('Error parsing stored user:', e);
                  localStorage.removeItem(USER_KEY);
                }
              } else {
                console.log('⚠️ No user data in localStorage, trying to decode from token...');
                // Try to create user from token data
                const userFromToken = createUserFromToken(decoded);
                if (userFromToken) {
                  setUser(userFromToken);
                  localStorage.setItem(USER_KEY, JSON.stringify(userFromToken));
                }
              }
            }
          } catch (decodeError) {
            console.error('❌ Error decoding token:', decodeError);
            // Fallback: If token exists but can't decode, still keep it
            // User will be loaded from localStorage if available
            setToken(storedToken);
            if (storedUser) {
              try {
                setUser(JSON.parse(storedUser));
              } catch (e) {
                console.error('Error parsing user fallback:', e);
              }
            }
          }
        } else {
          console.log('❌ No token found');
          setToken(null);
          setUser(null);
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setToken(null);
        setUser(null);
      } finally {
        setIsLoading(false);
        console.log('✅ AuthContext initialized, isLoading:', false);
      }
    };

    initAuth();
    
    // Listen for storage events (e.g., when token changes in another tab)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === TOKEN_KEY || e.key === USER_KEY) {
        console.log('🔄 Storage changed, re-initializing auth...');
        initAuth();
      }
    };
    
    // Listen for custom auth events
    const handleAuthChange = () => {
      console.log('🔄 Auth change event received');
      initAuth();
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('authChange', handleAuthChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('authChange', handleAuthChange);
    };
  }, []);

  // Function to manually refresh authentication
  const refreshAuth = async () => {
    console.log('🔄 Refreshing authentication...');
    const storedToken = localStorage.getItem(TOKEN_KEY);
    
    if (!storedToken) {
      setToken(null);
      setUser(null);
      return;
    }
    
    try {
      const decoded = jwtDecode<DecodedToken>(storedToken);
      const currentTime = Date.now() / 1000;
      
      if (decoded.exp < currentTime) {
        console.log('❌ Token expired during refresh');
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setToken(null);
        setUser(null);
        return;
      }
      
      setToken(storedToken);
      
      // Try to load user from localStorage first
      const storedUser = localStorage.getItem(USER_KEY);
      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          setUser(userData);
          console.log('✅ User refreshed from localStorage:', userData);
        } catch (e) {
          console.error('Error parsing user during refresh:', e);
        }
      } else {
        // Create user from token
        const userFromToken = createUserFromToken(decoded);
        if (userFromToken) {
          setUser(userFromToken);
          localStorage.setItem(USER_KEY, JSON.stringify(userFromToken));
        }
      }
    } catch (error) {
      console.error('Error refreshing auth:', error);
    }
  };

  // Login function
  const login = async (email: string, password: string, role: string) => {
    setIsLoading(true);
    try {
      let endpoint = '';
      let payload: any = { email, password };
      
      switch (role) {
        case 'principal':
          endpoint = '/api/auth/principal-login';
          break;
        case 'teacher':
          endpoint = '/api/auth/teacher-login';
          break;
        case 'student':
          endpoint = '/api/auth/student-login';
          break;
        case 'superadmin':
          endpoint = '/api/auth/superadmin-login';
          break;
        default:
          throw new Error('Invalid role');
      }

      console.log(`🔐 Attempting login as ${role} to ${endpoint}`);
      
      const response = await api.post(endpoint, payload);
      
      if (response.data.success) {
        const { token: newToken, ...userData } = response.data.data;
        
        console.log('✅ Login successful, setting token and user');
        
        localStorage.setItem(TOKEN_KEY, newToken);
        setToken(newToken);
        
        let userObject: User;
        
        switch (role) {
          case 'principal':
            userObject = {
              id: userData.principal._id || `principal_${Date.now()}`,
              email: userData.principal.email,
              fullName: userData.principal.principal_name,
              role: 'principal',
              schoolId: userData.principal.school_id || userData.school?.school_id || userData.principal.school_id,
              schoolName: userData.school?.school_name || userData.principal.school_name,
              ...userData.principal,
              school: userData.school
            };
            break;
          case 'teacher':
            userObject = {
              id: userData.teacher._id || `teacher_${Date.now()}`,
              email: userData.teacher.email,
              fullName: userData.teacher.name,
              role: 'teacher',
              schoolId: userData.teacher.school_id || userData.school?.school_id || userData.teacher.school_id,
              schoolName: userData.school?.school_name || userData.teacher.school_name,
              ...userData.teacher,
              school: userData.school
            };
            break;
          case 'student':
            userObject = {
              id: userData.student._id || `student_${Date.now()}`,
              email: userData.student.email,
              fullName: userData.student.name,
              role: 'student',
              schoolId: userData.student.school_id || userData.school?.school_id || userData.student.school_id,
              schoolName: userData.school?.school_name || userData.student.school_name,
              ...userData.student,
              school: userData.school,
              academic: userData.academic
            };
            break;
          case 'superadmin':
            userObject = {
              id: `superadmin_${Date.now()}`,
              email: userData.superadmin.email,
              fullName: userData.superadmin.name,
              role: 'superadmin',
              schoolId: userData.superadmin.school_id || 'all',
              ...userData.superadmin
            };
            break;
          default:
            throw new Error('Unknown role');
        }
        
        // Ensure schoolId is set
        if (!userObject.schoolId && role !== 'superadmin') {
          console.warn('schoolId not found in user data');
          // Try to extract from token if available
          try {
            const decoded = jwtDecode<DecodedToken>(newToken);
            if (decoded.school_id) {
              userObject.schoolId = decoded.school_id;
            }
          } catch (e) {
            console.error('Error decoding token for schoolId:', e);
          }
        }
        
        localStorage.setItem(USER_KEY, JSON.stringify(userObject));
        setUser(userObject);
        
        console.log('👤 User object created:', {
          id: userObject.id,
          role: userObject.role,
          email: userObject.email,
          schoolId: userObject.schoolId
        });
        
        // Dispatch event for other tabs/windows
        window.dispatchEvent(new Event('authChange'));
        
      } else {
        throw new Error(response.data.error || 'Login failed');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      
      // Clear any partial authentication data
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      setToken(null);
      setUser(null);
      
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Logout function
  const logout = () => {
    console.log('🚪 Logging out...');
    
    if (token) {
      // Try to notify server about logout (but don't block if it fails)
      api.post('/api/auth/logout').catch(error => {
        console.warn('Logout API call failed:', error);
      });
    }
    
    // Clear all authentication data
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem('refresh_token');
    
    // Clear role-specific data
    localStorage.removeItem('student_data');
    localStorage.removeItem('academic_data');
    localStorage.removeItem('profile_data');
    localStorage.removeItem('onboarding_data');
    
    setToken(null);
    setUser(null);
    
    // Dispatch event for other tabs/windows
    window.dispatchEvent(new Event('authChange'));
    
    // Redirect to login
    window.location.href = '/login';
  };

  // Update user data
  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
      console.log('👤 User updated:', updatedUser);
      
      // Dispatch event for other tabs/windows
      window.dispatchEvent(new Event('authChange'));
    }
  };

  // Check if user has specific role(s)
  const hasRole = (roles: string | string[]) => {
    if (!user) return false;
    
    if (Array.isArray(roles)) {
      return roles.includes(user.role);
    }
    return user.role === roles;
  };

  // Check if user has specific permission
  const hasPermission = (permission: string) => {
    if (!user) return false;
    
    const rolePermissions: Record<string, string[]> = {
      superadmin: ['*'],
      principal: ['manage_school', 'manage_teachers', 'manage_students', 'view_reports'],
      teacher: ['manage_classes', 'manage_assignments', 'view_students', 'grade_students'],
      student: ['view_courses', 'submit_assignments', 'view_grades'],
      parent: ['view_child_progress', 'view_grades'],
    };

    const userPermissions = rolePermissions[user.role] || [];
    
    return userPermissions.includes('*') || userPermissions.includes(permission);
  };

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    isAuthenticated: !!token && !!user,
    login,
    logout,
    updateUser,
    hasRole,
    hasPermission,
    refreshAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Export the axios instance for use in other files
export { api };
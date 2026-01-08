// components/Auth/ProtectedRoute.tsx
import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
  requireOnboarding?: boolean;
  requireSchoolId?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  allowedRoles,
  requireOnboarding = false,
  requireSchoolId = false
}) => {
  const { user, isLoading, isAuthenticated, token } = useAuth();
  const location = useLocation();
  const [initialLoad, setInitialLoad] = useState(true);
  const [isCheckingQuizAccess, setIsCheckingQuizAccess] = useState(false);
  
  // Debug logging for development
  useEffect(() => {
    if (initialLoad) {
      console.log('🔐 ProtectedRoute Mounted:', {
        path: location.pathname,
        hasToken: !!token,
        isLoading,
        isAuthenticated,
        user: user ? { 
          id: user.id, 
          role: user.role, 
          email: user.email,
          name: user.fullName,
          schoolId: user.schoolId
        } : null,
        allowedRoles,
        requireOnboarding
      });
      setInitialLoad(false);
    }
  }, [location.pathname, user, isLoading, isAuthenticated, allowedRoles, requireOnboarding, token, initialLoad]);

  // Loading state
  if (isLoading) {
    console.log('🔄 ProtectedRoute: Loading...');
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">Verifying authentication...</p>
          <p className="text-sm text-gray-500 mt-2">Please wait</p>
        </div>
      </div>
    );
  }

  // Check if token exists
  const hasToken = !!token || !!localStorage.getItem('auth_token');
  
  // No token - redirect to login
  if (!hasToken) {
    console.log('❌ ProtectedRoute: No authentication token found');
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // Special handling for quiz routes - allow token-based access only
  const isQuizRoute = location.pathname.startsWith('/quiz/');
  const isQuizAttemptRoute = location.pathname.startsWith('/quiz/attempt/');
  
  // For quiz routes, we need special handling
  if (isQuizRoute && !isCheckingQuizAccess) {
    console.log('🎯 Quiz route detected - applying special access rules');
    
    // Don't show loading screen for quiz routes
    // Check token directly
    
    try {
      const storedToken = token || localStorage.getItem('auth_token');
      if (!storedToken) {
        return <Navigate to="/login" replace />;
      }
      
      // Decode token to check role and validity
      const parts = storedToken.split('.');
      if (parts.length !== 3) {
        console.error('Invalid token format');
        return <Navigate to="/login" replace />;
      }
      
      try {
        const payload = JSON.parse(atob(parts[1]));
        const userRole = payload.user_role || payload.role;
        
        console.log('🔍 Quiz route - Token payload:', {
          userRole,
          hasRole: payload.user_id ? 'Yes' : 'No',
          hasSchoolId: !!payload.school_id
        });
        
        // Check if token has expired
        const currentTime = Math.floor(Date.now() / 1000);
        if (payload.exp && payload.exp < currentTime) {
          console.log('❌ Token expired');
          return <Navigate to="/login" replace />;
        }
        
        // Check role if specified
        if (allowedRoles && userRole) {
          if (!allowedRoles.includes(userRole)) {
            console.log('🚫 Role mismatch for quiz:', { userRole, allowedRoles });
            return <Navigate to="/unauthorized" replace />;
          }
        }
        
        // For quiz routes, we can proceed without full user data
        console.log('✅ Quiz route access granted via token');
        setIsCheckingQuizAccess(true);
        
      } catch (decodeError) {
        console.error('Error decoding token:', decodeError);
        return <Navigate to="/login" replace />;
      }
      
    } catch (error) {
      console.error('Error checking quiz access:', error);
      return <Navigate to="/login" replace />;
    }
  }

  // For non-quiz routes or if we already checked quiz access, require user data
  if (!user && !isQuizRoute) {
    console.log('⚠️ ProtectedRoute: Token exists but user data not loaded for non-quiz route');
    
    // Try to get user from localStorage as fallback
    const storedUser = localStorage.getItem('user_data');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        console.log('📦 Using user data from localStorage fallback');
        
        // Check if user has required role
        if (allowedRoles && !allowedRoles.includes(userData.role)) {
          console.log('🚫 Role mismatch (from localStorage):', { userRole: userData.role, allowedRoles });
          return <Navigate to="/unauthorized" replace />;
        }
        
        // For quiz routes, we can proceed
        if (isQuizRoute) {
          console.log('✅ Quiz route access granted with localStorage user');
          return <>{children}</>;
        }
        
        // For non-quiz routes, we should still wait for proper auth context
        return (
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading user data...</p>
            </div>
          </div>
        );
        
      } catch (error) {
        console.error('Error parsing localStorage user:', error);
      }
    }
    
    // Show loading while user data loads (for non-quiz routes)
    if (!isQuizRoute) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading user data...</p>
          </div>
        </div>
      );
    }
  }

  // Check if user has required role (for non-quiz routes or when user is loaded)
  if (user && allowedRoles && !allowedRoles.includes(user.role)) {
    console.log('🚫 ProtectedRoute: Role mismatch', {
      userRole: user.role,
      allowedRoles,
      path: location.pathname
    });
    return <Navigate to="/unauthorized" replace />;
  }

  // Check if onboarding is required
  if (user && requireOnboarding && user.role === 'student') {
    const onboardingData = localStorage.getItem('onboarding_data');
    const isOnboardingComplete = onboardingData && JSON.parse(onboardingData).completed;
    
    if (!isOnboardingComplete) {
      console.log('📝 ProtectedRoute: Onboarding required, redirecting');
      return <Navigate to="/onboarding/student" replace />;
    }
  }

  // Check if schoolId is required
  if (user && requireSchoolId && !user.schoolId) {
    console.log('🏫 ProtectedRoute: School ID required but not found');
    return <Navigate to="/select-school" replace />;
  }

  console.log('✅ ProtectedRoute: Access granted to', location.pathname);
  return <>{children}</>;
};

export default ProtectedRoute;
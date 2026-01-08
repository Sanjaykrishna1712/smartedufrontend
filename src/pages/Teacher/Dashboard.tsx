import React, { lazy, Suspense } from 'react';
import { useAuth } from '../../contexts/AuthContext';

// Lazy load components for better performance
const DashboardOverview = lazy(() => import('./DashboardOverview'));

// Loading component
const LoadingSpinner = () => (
  <div className="flex items-center justify-center h-64">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
  </div>
);

// Protected Dashboard component
const Dashboard: React.FC = () => {
  const { user, isLoading: authLoading } = useAuth();

  // Check if user is a teacher
  React.useEffect(() => {
    if (!authLoading && (!user || user.role !== 'teacher')) {
      // Redirect to login if not authenticated as teacher
      window.location.href = '/login';
    }
  }, [user, authLoading]);

  // Show loading while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300">
            Verifying authentication...
          </h2>
        </div>
      </div>
    );
  }

  // If not a teacher, show nothing (will redirect in useEffect)
  if (!user || user.role !== 'teacher') {
    return null;
  }

  return (
    <Suspense fallback={<LoadingSpinner />}>
      <DashboardOverview teacherName={user.fullName} teacherId={user.id} />
    </Suspense>
  );
};

export default Dashboard;
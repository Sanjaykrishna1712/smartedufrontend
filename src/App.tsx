// src/App.tsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import ContactPage from './pages/ContactPage';
import IntelliLearnHomepage from './pages/IntelliLearnHomepage';
import LoginPage from './pages/Auth/LoginPage';
import SignupPage from './pages/Auth/SignupPage';
import RoleSelection from './pages/Auth/RoleSelection';
import StudentOnboarding from './pages/Auth/StudentOnboarding';
import StudentDashboard from './pages/Dashboard/StudentDashboard';
import AdaptiveLearningPath from './pages/AdaptiveLearning/AdaptiveLearningPath';
import AITutorInterface from './pages/AITutor/AITutorInterface';
import PerformanceAnalytics from './pages/Analytics/PerformanceAnalytics';
import GamificationSystem from './pages/Gamification/GamificationSystem';
import StudentUploadPage from './pages/Dashboard/StudentUploadPage';
import StudentSupportPage from './pages/Dashboard/StudentSupportPage';
import StudentCalendarPage from './pages/Dashboard/StudentCalendarPage';
import StudentCoursesPage from './pages/Dashboard/StudentCoursesPage';
import StudentAchievementsPage from './pages/Dashboard/StudentAchievementsPage';

import StudentStudyGroups from './pages/Dashboard/StudentStudyGroups';
import StudentAssignments from './pages/Dashboard/StudentAssignments';
import StudentGoals from './pages/Dashboard/StudentGoals';
import StudentLayout from './components/Layout/StudentLayout';
import TeacherDashboard from './pages/Teacher/Dashboard';
import SchoolCalendar from './pages/SchoolDashboard/SchoolCalendar';
import ParentDashboard from './pages/Parent/ParentDashboard';
import AdminDashboard from './pages/Admin/AdminDashboard';
import QuizAttempt from './pages/Quiz/QuizAttempt';
import QuizResults from './pages/Quiz/QuizResults';
import DashboardLayout from './pages/SchoolDashboard/DashboardLayout';
import OverviewPage from './pages/SchoolDashboard/OverviewPage';
import TeachersPage from './pages/SchoolDashboard/TeachersPage';
import StudentsPage from './pages/SchoolDashboard/StudentsPage';
import ClassesPage from './pages/SchoolDashboard/ClassesPage';
import AnalyticsPage from './pages/SchoolDashboard/AnalyticsPage';
import SettingsPage from './pages/SchoolDashboard/SettingsPage';
import TeacherRoutes from './pages/Teacher/TeacherRoutes';
import AIAssistant from './pages/SchoolDashboard/AIAssistant';
import StudentProfile from './pages/Dashboard/StudentProfile';
import QuizTest from './pages/Quiz/QuizTest';
// Add this at the top of App.tsx
import { useAuth } from './contexts/AuthContext';
function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<IntelliLearnHomepage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/contact" element={<ContactPage />} />
          
          {/* Role Selection */}
          <Route 
            path="/role-selection" 
            element={
              <ProtectedRoute>
                <RoleSelection />
              </ProtectedRoute>
            } 
          />
          
          {/* Student Routes */}
          <Route 
            path="/onboarding/student" 
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentOnboarding />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/dashboard/teacher/*" 
            element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <TeacherRoutes />
              </ProtectedRoute>
            } 
          />
          
          {/* Student Layout with Protected Routes */}
          <Route 
            path="/dashboard/student" 
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentLayout />
              </ProtectedRoute>
            } 
          >
            <Route index element={<StudentDashboard />} />
            <Route path="courses" element={<StudentCoursesPage />} />
            <Route path="learning-path" element={<AdaptiveLearningPath />} />
            <Route path="ai-tutor" element={<AITutorInterface />} />
            <Route path="analytics" element={<PerformanceAnalytics />} />
            <Route path="gamification" element={<GamificationSystem />} />
            <Route path="upload" element={<StudentUploadPage />} />
            <Route path="support" element={<StudentSupportPage />} />
            <Route path="calendar" element={<StudentCalendarPage />} />
            <Route path="achievements" element={<StudentAchievementsPage />} />
            
            <Route path="study-groups" element={<StudentStudyGroups />} />
            <Route path="assignments" element={<StudentAssignments />} />
            <Route path="goals" element={<StudentGoals />} />
            <Route path="profile" element={<StudentProfile />} />
          </Route>
          
          {/* Parent Routes */}
          <Route 
            path="/dashboard/parent" 
            element={
              <ProtectedRoute allowedRoles={['parent']}>
                <ParentDashboard />
              </ProtectedRoute>
            } 
          />
          
          {/* Admin Routes (System Admin) */}
          <Route 
            path="/dashboard/admin" 
            element={
              <ProtectedRoute allowedRoles={['superadmin', 'admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          
          {/* School Admin (Principal) Dashboard Routes */}
          <Route 
            path="/dashboard/school" 
            element={
              <ProtectedRoute allowedRoles={['principal']}>
                <DashboardLayout>
                  <OverviewPage />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/dashboard/school/teachers" 
            element={
              <ProtectedRoute allowedRoles={['principal']}>
                <DashboardLayout>
                  <TeachersPage />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/dashboard/school/calendar" 
            element={
              <ProtectedRoute allowedRoles={['principal']}>
                <DashboardLayout>
                  <SchoolCalendar />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/dashboard/school/students" 
            element={
              <ProtectedRoute allowedRoles={['principal']}>
                <DashboardLayout>
                  <StudentsPage />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/dashboard/school/classes" 
            element={
              <ProtectedRoute allowedRoles={['principal']}>
                <DashboardLayout>
                  <ClassesPage />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/dashboard/school/analytics" 
            element={
              <ProtectedRoute allowedRoles={['principal']}>
                <DashboardLayout>
                  <AnalyticsPage />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard/school/ai-assistant" 
            element={
              <ProtectedRoute allowedRoles={['principal']}>
                <DashboardLayout>
                  <AIAssistant />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          
          
          {/* Quiz Routes */}
     
{/* Quiz Routes */}
<Route 
  path="/quiz/attempt/:quizId" 
  element={
    <ProtectedRoute allowedRoles={['student']}>
      <QuizAttempt />
    </ProtectedRoute>
  } 
/>

<Route 
  path="/quiz/results/:resultId" 
  element={
    <ProtectedRoute allowedRoles={['student']}>
      <QuizResults />
    </ProtectedRoute>
  } 
/>
       <Route 
  path="/quiz/test/:quizId" 
  element={
    <ProtectedRoute allowedRoles={['student']}>
      <QuizTest />
    </ProtectedRoute>
  } 
/>   
          {/* Dashboard Redirects */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Navigate to="/dashboard/redirect" replace />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/dashboard/redirect" 
            element={
              <ProtectedRoute>
                <DashboardRedirect />
              </ProtectedRoute>
            } 
          />
          
          {/* School Dashboard Redirect (Alias) */}
          <Route 
            path="/school-dashboard" 
            element={
              <Navigate to="/dashboard/school" replace />
            } 
          />
          
          {/* Learning Redirect */}
          <Route 
            path="/learning" 
            element={
              <ProtectedRoute>
                <LearningRedirect />
              </ProtectedRoute>
            } 
          />
          
          {/* Unauthorized Page */}
          <Route 
            path="/unauthorized" 
            element={
              <UnauthorizedPage />
            } 
          />
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

// Helper components
const DashboardRedirect = () => {
  const { user } = useAuth();
  
  if (!user) return <Navigate to="/login" replace />;
  
  switch (user.role) {
    case 'student':
      return <Navigate to="/dashboard/student" replace />;
    case 'teacher':
      return <Navigate to="/dashboard/teacher" replace />;
    case 'principal':
      return <Navigate to="/dashboard/school" replace />;
    case 'superadmin':
    case 'admin':
      return <Navigate to="/dashboard/admin" replace />;
    case 'parent':
      return <Navigate to="/dashboard/parent" replace />;
    default:
      return <Navigate to="/role-selection" replace />;
  }
};

const LearningRedirect = () => {
  const { user } = useAuth();
  
  if (!user) return <Navigate to="/login" replace />;
  
  if (user.role === 'student') {
    return <Navigate to="/dashboard/student/learning-path" replace />;
  }
  
  return <Navigate to="/dashboard" replace />;
};

const UnauthorizedPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      <div className="text-center max-w-md mx-auto p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl">
        <div className="w-20 h-20 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Access Denied
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          You don't have permission to access this page. Please contact your administrator.
        </p>
        <button
          onClick={() => window.history.back()}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Go Back
        </button>
      </div>
    </div>
  );
};

export default App;
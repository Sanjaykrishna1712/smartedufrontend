import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import TeacherLayout from '../../components/Layout/TeacherLayout';

// Lazy load components
const Dashboard = lazy(() => import('./Dashboard'));
const StudentManagement = lazy(() => import('./StudentManagement'));
const ContentManagement = lazy(() => import('./ContentManagement'));
const QuizBuilder = lazy(() => import('./QuizBuilder'));
const PerformanceAnalytics = lazy(() => import('./PerformanceAnalytics'));
const AITeachingInsights = lazy(() => import('./AITeachingInsights'));
const CommunicationCenter = lazy(() => import('./CommunicationCenter'));
const CalendarView = lazy(() => import('./SchoolCalendar'));
const Profile = lazy(() => import('./Profile'));
const Settings = lazy(() => import('./Settings'));

// Loading component
const LoadingSpinner = () => (
  <div className="flex items-center justify-center h-screen">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
  </div>
);

const TeacherRoutes: React.FC = () => {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <TeacherLayout>
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="students" element={<StudentManagement />} />
          <Route path="students/:id" element={<StudentManagement />} />
          <Route path="students/new" element={<StudentManagement />} />
          <Route path="content" element={<ContentManagement />} />
          <Route path="quizzes" element={<QuizBuilder />} />
          <Route path="quizzes/:id" element={<QuizBuilder />} />
          <Route path="quizzes/new" element={<QuizBuilder />} />
          <Route path="analytics" element={<PerformanceAnalytics />} />
          <Route path="insights" element={<AITeachingInsights />} />
          <Route path="communication" element={<CommunicationCenter />} />
          <Route path="calendar" element={<CalendarView />} />
          <Route path="profile" element={<Profile />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="" replace />} />
        </Routes>
      </TeacherLayout>
    </Suspense>
  );
};

export default TeacherRoutes;
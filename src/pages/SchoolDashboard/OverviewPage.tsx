// src/pages/Dashboard/OverviewPage.tsx
import React, { useEffect, useState } from 'react';
import { 
  Users, 
  UserCircle, 
  BookOpen, 
  TrendingUp,
  Clock,
  Building,
  Calendar,
  GraduationCap,
  FileText,
  Video,
  Download,
  Eye
} from 'lucide-react';
import { Link } from 'react-router-dom';
import StatCard from '../SchoolDashboard/StatCard';
import QuickActions from '../SchoolDashboard/QuickActions';
import RecentActivity from '../SchoolDashboard/RecentActivity';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';

interface DashboardStats {
  teachers: {
    total: number;
    active: number;
    inactive: number;
  };
  students: {
    total: number;
    active: number;
    graduated: number;
  };
  classes: {
    total: number;
    averageStudents: number;
  };
  content: {
    total: number;
    views: number;
    downloads: number;
  };
}

interface RecentActivity {
  id: string;
  user: string;
  action: string;
  target: string;
  time: string;
  icon: any;
  type: 'teacher' | 'student' | 'class' | 'content' | 'event';
}

interface SchoolInfo {
  schoolName: string;
  schoolId: string;
  academicYear: string;
  totalStaff: number;
  address?: string;
  phone?: string;
  email?: string;
}

const OverviewPage: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    teachers: { total: 0, active: 0, inactive: 0 },
    students: { total: 0, active: 0, graduated: 0 },
    classes: { total: 0, averageStudents: 0 },
    content: { total: 0, views: 0, downloads: 0 }
  });
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [schoolInfo, setSchoolInfo] = useState<SchoolInfo>({
    schoolName: user?.schoolName || 'Loading...',
    schoolId: user?.schoolId || '',
    academicYear: '2024-2025',
    totalStaff: 0
  });
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 300000); // Refresh every 5 minutes
    return () => clearInterval(interval);
  }, [user?.schoolId]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const schoolId = user?.schoolId;
      
      if (!schoolId) {
        console.error('School ID not available');
        return;
      }

      // Fetch data in parallel
      const [
        teachersRes,
        studentsRes,
        classesRes,
        contentRes,
        eventsRes,
        schoolRes
      ] = await Promise.allSettled([
        api.get(`/teachers/statistics?school_id=${schoolId}`),
        api.get(`/students/statistics?school_id=${schoolId}`),
        api.get(`/dashboard/stats?school_id=${schoolId}`),
        api.get(`/content/stats`),
        api.get(`/calendar/events/upcoming?school_id=${schoolId}`),
        api.get(`/admin/school-contacts?school_id=${schoolId}`)
      ]);

      // Process teachers data
      if (teachersRes.status === 'fulfilled') {
        const teachersData = teachersRes.value.data;
        setStats(prev => ({
          ...prev,
          teachers: {
            total: teachersData.data?.total_teachers || 0,
            active: teachersData.data?.active_teachers || 0,
            inactive: teachersData.data?.inactive_teachers || 0
          }
        }));
      }

      // Process students data
      if (studentsRes.status === 'fulfilled') {
        const studentsData = studentsRes.value.data;
        setStats(prev => ({
          ...prev,
          students: {
            total: studentsData.data?.total_students || 0,
            active: studentsData.data?.status_counts?.active || 0,
            graduated: studentsData.data?.status_counts?.graduated || 0
          }
        }));
      }

      // Process classes data
      if (classesRes.status === 'fulfilled') {
        const classesData = classesRes.value.data;
        setStats(prev => ({
          ...prev,
          classes: {
            total: classesData.stats?.classes || 0,
            averageStudents: classesData.stats?.students 
              ? Math.round(classesData.stats.students / (classesData.stats.classes || 1))
              : 0
          }
        }));
      }

      // Process content data
      if (contentRes.status === 'fulfilled') {
        const contentData = contentRes.value.data;
        setStats(prev => ({
          ...prev,
          content: {
            total: contentData.total_content || 0,
            views: contentData.total_views || 0,
            downloads: contentData.total_downloads || 0
          }
        }));
      }

      // Process recent activities from events
      if (eventsRes.status === 'fulfilled') {
        const eventsData = eventsRes.value.data;
        const activities = eventsData.events?.slice(0, 3).map((event: any) => ({
          id: event.id || event._id,
          user: event.created_by?.name || 'System',
          action: event.type === 'exam' ? 'scheduled exam' : 
                 event.type === 'class' ? 'scheduled class' : 'created event',
          target: event.title,
          time: formatTimeAgo(event.start),
          icon: Calendar,
          type: 'event' as const
        })) || [];
        
        // Add sample activities if no events
        if (activities.length === 0) {
          activities.push(
            {
              id: '1',
              user: 'System',
              action: 'initialized dashboard',
              target: 'School Management System',
              time: 'Just now',
              icon: Building,
              type: 'event'
            }
          );
        }
        
        setRecentActivities(activities);
      }

      // Process school information
      if (schoolRes.status === 'fulfilled') {
        const schoolData = schoolRes.value.data;
        const school = Array.isArray(schoolData.data) 
          ? schoolData.data.find((s: any) => s.school_id === schoolId) || schoolData.data[0]
          : schoolData.data;
        
        if (school) {
          setSchoolInfo({
            schoolName: school.school_name || school.name || user?.schoolName || '',
            schoolId: school.school_id || user?.schoolId || '',
            academicYear: getAcademicYear(),
            totalStaff: stats.teachers.total,
            address: school.address,
            phone: school.phone,
            email: school.email
          });
        }
      }

      setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      
      // Set fallback data
      setRecentActivities([
        {
          id: '1',
          user: 'System',
          action: 'initialized dashboard',
          target: 'School Management System',
          time: 'Just now',
          icon: Building,
          type: 'event'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getAcademicYear = () => {
    const currentYear = new Date().getFullYear();
    const nextYear = currentYear + 1;
    return `${currentYear}-${nextYear}`;
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    if (diffHours > 0) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffMins > 0) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    return 'Just now';
  };

  const statCards = [
    {
      title: 'Total Teachers',
      value: loading ? '...' : stats.teachers.total.toString(),
      change: stats.teachers.active > 0 
        ? `+${Math.round((stats.teachers.active / stats.teachers.total) * 100)}% active` 
        : '+0%',
      icon: Users,
      color: 'bg-blue-500',
      trend: stats.teachers.active > 0 ? 'up' : 'neutral',
      description: `${stats.teachers.active} active, ${stats.teachers.inactive} inactive`
    },
    {
      title: 'Total Students',
      value: loading ? '...' : stats.students.total.toString(),
      change: stats.students.active > 0
        ? `+${Math.round((stats.students.active / stats.students.total) * 100)}% active`
        : '+0%',
      icon: UserCircle,
      color: 'bg-green-500',
      trend: stats.students.active > 0 ? 'up' : 'neutral',
      description: `${stats.students.active} active, ${stats.students.graduated} graduated`
    },
    {
      title: 'Active Classes',
      value: loading ? '...' : stats.classes.total.toString(),
      change: stats.classes.averageStudents > 0
        ? `Avg ${stats.classes.averageStudents} students`
        : 'No data',
      icon: BookOpen,
      color: 'bg-purple-500',
      trend: stats.classes.total > 0 ? 'up' : 'neutral',
      description: `${stats.classes.averageStudents * stats.classes.total} total students`
    },
    {
      title: 'Learning Content',
      value: loading ? '...' : stats.content.total.toString(),
      change: stats.content.views > 0
        ? `${stats.content.views} views`
        : 'No views',
      icon: FileText,
      color: 'bg-amber-500',
      trend: stats.content.total > 0 ? 'up' : 'neutral',
      description: `${stats.content.downloads} downloads`
    }
  ];

  const quickActions = [
    {
      title: 'Add Teacher',
      description: 'Register new teaching',
      icon: Users,
      href: '/dashboard/school/teachers',
      color: 'bg-blue-500'
    },
    {
      title: 'Add Student',
      description: 'Register new student',
      icon: UserCircle,
      href: '/dashboard/school/students',
      color: 'bg-green-500'
    },
    {
      title: 'Create Class',
      description: 'Setup new class',
      icon: BookOpen,
      href: '/dashboard/school/classes',
      color: 'bg-purple-500'
    },
    {
      title: 'AI assistant',
      description: 'Document analysis',
      icon: FileText,
      href: '/dashboard/school/ai-assistant',
      color: 'bg-amber-500'
    },
    {
      title: 'Schedule Event',
      description: 'Add to calendar',
      icon: Calendar,
      href: '/dashboard/school/calendar',
      color: 'bg-red-500'
    },
    {
      title: 'View Analytics',
      description: 'See detailed reports',
      icon: TrendingUp,
      href: '/dashboard/school/analytics',
      color: 'bg-indigo-500'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">
              Welcome back, {user?.fullName || user?.name || 'Administrator'}!
            </h1>
            <p className="text-blue-100 mt-2 text-sm md:text-base">
              Here's what's happening at {schoolInfo.schoolName} today.
            </p>
            <div className="mt-4 flex flex-wrap gap-4">
              <div className="flex items-center space-x-2">
                <Building className="h-4 w-4" />
                <span className="text-sm">{schoolInfo.schoolId}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4" />
                <span className="text-sm">{schoolInfo.academicYear}</span>
              </div>
            </div>
          </div>
          <div className="mt-4 md:mt-0 flex items-center space-x-2 text-sm">
            <Clock className="h-4 w-4" />
            <span>Last updated: {lastUpdated || 'Today'}</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {statCards.map((stat, index) => (
          <div key={index} className="h-full">
            <StatCard 
              {...stat}
              loading={loading}
            />
          </div>
        ))}
      </div>

      {/* Quick Actions & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 md:p-6">
            <div className="flex items-center justify-between mb-4 md:mb-6">
              <h2 className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white">
                Quick Actions
              </h2>
              <Link
                to="/dashboard"
                className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700"
              >
                View all
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
              {quickActions.map((action, index) => (
                <div key={index} className="h-full">
                  <QuickActions {...action} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 md:p-6">
          <div className="flex items-center justify-between mb-4 md:mb-6">
            <h2 className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white">
              Recent Activity
            </h2>
            <Link
              to="/dashboard/activity"
              className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700"
            >
              View all
            </Link>
          </div>
          <div className="space-y-3 md:space-y-4">
            {recentActivities.map((activity) => (
              <RecentActivity key={activity.id} {...activity} />
            ))}
            {recentActivities.length === 0 && !loading && (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No recent activities</p>
                <p className="text-sm mt-2">Schedule events to see activities here</p>
              </div>
            )}
            {loading && (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-16 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* School Information */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 md:p-6">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <h2 className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white">
            School Information
          </h2>
          <Link
            to="/SchoolDashboard/school/settings"
            className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700"
          >
            Edit Profile
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <div className="space-y-2">
            <p className="text-sm text-gray-500 dark:text-gray-400">School Name</p>
            <p className="font-medium text-gray-900 dark:text-white truncate">
              {schoolInfo.schoolName}
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-gray-500 dark:text-gray-400">School Code</p>
            <p className="font-medium text-gray-900 dark:text-white">
              {schoolInfo.schoolId}
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-gray-500 dark:text-gray-400">Academic Year</p>
            <p className="font-medium text-gray-900 dark:text-white">
              {schoolInfo.academicYear}
            </p>
          </div>
          
          {schoolInfo.address && (
            <div className="space-y-2 lg:col-span-2">
              <p className="text-sm text-gray-500 dark:text-gray-400">Address</p>
              <p className="font-medium text-gray-900 dark:text-white">
                {schoolInfo.address}
              </p>
            </div>
          )}
          {schoolInfo.phone && (
            <div className="space-y-2">
              <p className="text-sm text-gray-500 dark:text-gray-400">Phone</p>
              <p className="font-medium text-gray-900 dark:text-white">
                {schoolInfo.phone}
              </p>
            </div>
          )}
          {schoolInfo.email && (
            <div className="space-y-2">
              <p className="text-sm text-gray-500 dark:text-gray-400">Email</p>
              <p className="font-medium text-gray-900 dark:text-white truncate">
                {schoolInfo.email}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Performance Overview */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 md:p-6">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <h2 className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white">
            Performance Overview
          </h2>
          <Link
            to="/dashboard/school/analytics"
            className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700"
          >
            View Details
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-900/10 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-300">Content Views</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {loading ? '...' : stats.content.views.toLocaleString()}
                </p>
              </div>
              <Eye className="h-8 w-8 text-blue-500" />
            </div>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-900/10 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-300">Content Downloads</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {loading ? '...' : stats.content.downloads.toLocaleString()}
                </p>
              </div>
              <Download className="h-8 w-8 text-green-500" />
            </div>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-900/10 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-300">Student-Teacher Ratio</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {loading ? '...' : stats.students.total > 0 && stats.teachers.total > 0
                    ? `${Math.round(stats.students.total / stats.teachers.total)}:1`
                    : 'N/A'}
                </p>
              </div>
              <GraduationCap className="h-8 w-8 text-purple-500" />
            </div>
          </div>
          <div className="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-900/10 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-300">Class Occupancy</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {loading ? '...' : stats.classes.total > 0
                    ? `${Math.round((stats.students.total / (stats.classes.total * 30)) * 100)}%`
                    : '0%'}
                </p>
              </div>
              <Building className="h-8 w-8 text-amber-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="fixed inset-0 bg-black/10 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-300">Loading dashboard data...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default OverviewPage;
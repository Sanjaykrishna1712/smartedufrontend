import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Users, BookOpen, BarChart3, AlertCircle, Calendar, Plus, Brain,
  TrendingUp, TrendingDown, Clock, Award,
  Target, Zap, Shield, MessageSquare,
  RefreshCw, PieChart, Mail, Phone, GraduationCap,
  FileText, CheckCircle, XCircle, MoreVertical,
  Home,Download, User
} from 'lucide-react';

// Types
interface StatCard {
  id: string;
  title: string;
  value: number;
  change: number;
  icon: React.ReactNode;
  color: string;
  description: string;
  trend: 'up' | 'down';
  target: number;
}

interface UpcomingItem {
  id: string;
  type: 'class' | 'meeting' | 'deadline' | 'event';
  title: string;
  time: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  attendees?: number;
}

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  link: string;
}

interface PerformanceMetric {
  subject: string;
  score: number;
  trend: number;
  students: number;
  target: number;
}

interface RecentActivity {
  id: string;
  type: 'assignment' | 'message' | 'login' | 'update';
  title: string;
  description: string;
  time: string;
  user: string;
  avatar: string;
}

interface Teacher {
  _id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  classes: string[];
  status: 'active' | 'inactive';
  experience: number;
  designation: string;
  join_date: string;
  qualifications: string[];
  school_id?: string;
  school_name?: string;
}

interface DashboardStats {
  total_teachers: number;
  active_teachers: number;
  inactive_teachers: number;
  subjects_distribution: { _id: string; count: number }[];
  designation_distribution: { _id: string; count: number }[];
  experience_stats: {
    avg_experience: number;
    max_experience: number;
    min_experience: number;
    total_experience: number;
  };
  monthly_growth: { _id: number; count: number }[];
}

// API Configuration
const API_BASE_URL = 'https://smartedubackend-1.onrender.com/api';

// Create axios instance with auth headers
const createApiInstance = () => {
  const instance = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Add token interceptor
  instance.interceptors.request.use((config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  // Add response interceptor for error handling
  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        // Token expired or invalid
        console.log('❌ Token expired, logging out...');
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_data');
        localStorage.removeItem('teacher_id');
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }
  );

  return instance;
};

interface DashboardOverviewProps {
  teacherName?: string;
  teacherId?: string;
}

const DashboardOverview: React.FC<DashboardOverviewProps> = ({ 
  teacherName: propTeacherName = 'Teacher', 
  teacherId = '' 
}) => {
  // State for dynamic data
  const [stats, setStats] = useState<StatCard[]>([]);
  const [upcomingItems, setUpcomingItems] = useState<UpcomingItem[]>([]);
  const [quickActions] = useState(QUICK_ACTIONS);
  const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetric[]>([]);
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [greeting, setGreeting] = useState('');
  const [currentTime, setCurrentTime] = useState('');
  const [activeCard, setActiveCard] = useState<string | null>(null);
  const [showNotification, setShowNotification] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [teacherName, setTeacherName] = useState(propTeacherName);
  const [apiInstance, setApiInstance] = useState(() => createApiInstance());

  // Set greeting based on time of day
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');

    // Update current time
    const updateTime = () => {
      setCurrentTime(new Date().toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      }));
    };
    
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  // Fetch initial dashboard data
  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Refresh API instance when token might change
  useEffect(() => {
    setApiInstance(createApiInstance());
  }, [localStorage.getItem('auth_token')]);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Fetch teacher's own data first
      const currentTeacherId = teacherId || localStorage.getItem('teacher_id');
      let currentTeacherName = teacherName;
      
      if (currentTeacherId) {
        try {
          const teacherResponse = await apiInstance.get(`/teachers/${currentTeacherId}`);
          if (teacherResponse.data.success) {
            const teacherData = teacherResponse.data.data;
            currentTeacherName = teacherData.name;
            setTeacherName(currentTeacherName);
            localStorage.setItem('teacher_id', teacherData._id);
          }
        } catch (teacherErr) {
          console.warn('Could not fetch teacher details:', teacherErr);
        }
      }
      
      // Fetch teachers list (for recent teachers section)
      const teachersResponse = await apiInstance.get('/teachers?limit=5&page=1');
      const teachersData = teachersResponse.data.data?.teachers || [];
      setTeachers(teachersData);
      
      // Fetch dashboard statistics
      const statsResponse = await apiInstance.get('/teachers/statistics');
      const statsData = statsResponse.data.data || {
        total_teachers: 0,
        active_teachers: 0,
        inactive_teachers: 0,
        subjects_distribution: [],
        designation_distribution: [],
        experience_stats: { avg_experience: 0 },
        monthly_growth: []
      };
      
      setDashboardStats(statsData);
      
      // Transform API data to dashboard format
      transformDataToDashboard(teachersData, statsData, currentTeacherName);
      
    } catch (err: any) {
      console.error('❌ Error fetching dashboard data:', err);
      
      if (err.response?.status === 401) {
        setError('Session expired. Please login again.');
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
      } else {
        setError(err.response?.data?.error || 'Failed to load dashboard data');
        
        // Fallback to dummy data if API fails
        loadFallbackData();
      }
    } finally {
      setIsLoading(false);
    }
  };

  const transformDataToDashboard = (teachersData: Teacher[], statsData: DashboardStats, currentTeacherName: string) => {
    setTeacherName(currentTeacherName);
    
    // Transform stats data
    const transformedStats: StatCard[] = [
      {
        id: '1',
        title: 'Total Teachers',
        value: statsData.total_teachers || 0,
        change: calculateGrowth(statsData.monthly_growth),
        icon: <Users className="w-6 h-6" />,
        color: 'blue',
        description: 'All teaching staff',
        trend: 'up',
        target: Math.round((statsData.total_teachers || 0) * 1.1) // 10% growth target
      },
      {
        id: '2',
        title: 'Active Teachers',
        value: statsData.active_teachers || 0,
        change: calculateActiveChange(statsData),
        icon: <BookOpen className="w-6 h-6" />,
        color: 'green',
        description: 'Currently teaching',
        trend: (statsData.active_teachers || 0) > ((statsData.total_teachers || 0) - (statsData.active_teachers || 0)) ? 'up' : 'down',
        target: statsData.total_teachers || 0
      },
      {
        id: '3',
        title: 'Avg Experience',
        value: Math.round(statsData.experience_stats?.avg_experience || 0),
        change: 0,
        icon: <BarChart3 className="w-6 h-6" />,
        color: 'purple',
        description: 'Years of experience',
        trend: 'up',
        target: 10
      },
      {
        id: '4',
        title: 'Subjects',
        value: statsData.subjects_distribution?.length || 0,
        change: 0,
        icon: <AlertCircle className="w-6 h-6" />,
        color: 'red',
        description: 'Different subjects taught',
        trend: 'up',
        target: 15
      },
      {
        id: '5',
        title: 'Recent Activities',
        value: teachersData.length,
        change: 8,
        icon: <Clock className="w-6 h-6" />,
        color: 'yellow',
        description: 'Recently added/updated',
        trend: 'up',
        target: 10
      },
      {
        id: '6',
        title: 'Pending Actions',
        value: teachersData.filter(t => t.status === 'inactive').length,
        change: -2,
        icon: <MessageSquare className="w-6 h-6" />,
        color: 'indigo',
        description: 'Require attention',
        trend: 'down',
        target: 0
      }
    ];
    
    setStats(transformedStats);
    
    // Transform teachers to upcoming items (simulating schedule)
    const transformedUpcoming: UpcomingItem[] = teachersData.slice(0, 5).map((teacher, index) => ({
      id: teacher._id,
      type: 'class',
      title: `${teacher.subject} Class`,
      time: getUpcomingTime(index),
      description: `Taught by ${teacher.name}`,
      priority: index === 0 ? 'high' : index < 3 ? 'medium' : 'low',
      attendees: Math.floor(Math.random() * 30) + 20
    }));
    
    setUpcomingItems(transformedUpcoming);
    
    // Transform subjects to performance metrics
    const transformedPerformance: PerformanceMetric[] = 
      (statsData.subjects_distribution || []).slice(0, 5).map((subject, index) => ({
        subject: subject._id,
        score: Math.floor(Math.random() * 30) + 70, // Simulated scores
        trend: Math.floor(Math.random() * 20) - 5,
        students: subject.count * 25, // Estimated students per subject
        target: 85
      }));
    
    setPerformanceMetrics(transformedPerformance);
    
    // Generate recent activities from teacher updates
    const transformedActivities: RecentActivity[] = teachersData.slice(0, 5).map((teacher, index) => ({
      id: teacher._id,
      type: index % 2 === 0 ? 'update' : 'login',
      title: index % 2 === 0 ? 'Profile Updated' : 'Teacher Login',
      description: index % 2 === 0 
        ? `${teacher.name} updated their profile`
        : `${teacher.name} accessed the system`,
      time: getRecentTime(index),
      user: teacher.name,
      avatar: teacher.name.split(' ').map(n => n[0]).join('').toUpperCase()
    }));
    
    setRecentActivities(transformedActivities);
  };

  const loadFallbackData = () => {
    // Load dummy data when API fails
    const dummyStats: StatCard[] = [
      {
        id: '1',
        title: 'Total Teachers',
        value: 26,
        change: 12,
        icon: <Users className="w-6 h-6" />,
        color: 'blue',
        description: 'All teaching staff',
        trend: 'up',
        target: 30
      },
      {
        id: '2',
        title: 'Active Teachers',
        value: 24,
        change: 5,
        icon: <BookOpen className="w-6 h-6" />,
        color: 'green',
        description: 'Currently teaching',
        trend: 'up',
        target: 26
      },
      {
        id: '3',
        title: 'Avg Experience',
        value: 8,
        change: 0,
        icon: <BarChart3 className="w-6 h-6" />,
        color: 'purple',
        description: 'Years of experience',
        trend: 'up',
        target: 10
      },
      {
        id: '4',
        title: 'Subjects',
        value: 12,
        change: 2,
        icon: <AlertCircle className="w-6 h-6" />,
        color: 'red',
        description: 'Different subjects taught',
        trend: 'up',
        target: 15
      },
      {
        id: '5',
        title: 'Recent Activities',
        value: 5,
        change: 8,
        icon: <Clock className="w-6 h-6" />,
        color: 'yellow',
        description: 'Recently added/updated',
        trend: 'up',
        target: 10
      },
      {
        id: '6',
        title: 'Pending Actions',
        value: 2,
        change: -2,
        icon: <MessageSquare className="w-6 h-6" />,
        color: 'indigo',
        description: 'Require attention',
        trend: 'down',
        target: 0
      }
    ];
    
    const dummyTeachers: Teacher[] = [
      {
        _id: '1',
        name: 'John Smith',
        email: 'john@school.edu',
        phone: '1234567890',
        subject: 'Mathematics',
        classes: ['10A', '10B'],
        status: 'active',
        experience: 8,
        designation: 'Senior Teacher',
        join_date: '2020-01-15',
        qualifications: ['M.Sc', 'B.Ed'],
        school_id: 'SCH001',
        school_name: 'Springfield High'
      },
      {
        _id: '2',
        name: 'Sarah Johnson',
        email: 'sarah@school.edu',
        phone: '9876543210',
        subject: 'Physics',
        classes: ['11A', '11B'],
        status: 'active',
        experience: 6,
        designation: 'Teacher',
        join_date: '2021-03-20',
        qualifications: ['M.Phil', 'B.Ed'],
        school_id: 'SCH001',
        school_name: 'Springfield High'
      }
    ];
    
    const dummyDashboardStats: DashboardStats = {
      total_teachers: 26,
      active_teachers: 24,
      inactive_teachers: 2,
      subjects_distribution: [
        { _id: 'Mathematics', count: 8 },
        { _id: 'Physics', count: 6 },
        { _id: 'Chemistry', count: 5 },
        { _id: 'Biology', count: 4 },
        { _id: 'English', count: 3 }
      ],
      designation_distribution: [
        { _id: 'Senior Teacher', count: 8 },
        { _id: 'Teacher', count: 12 },
        { _id: 'Assistant Teacher', count: 6 }
      ],
      experience_stats: {
        avg_experience: 7.8,
        max_experience: 20,
        min_experience: 1,
        total_experience: 202
      },
      monthly_growth: [
        { _id: 1, count: 24 },
        { _id: 2, count: 25 },
        { _id: 3, count: 26 }
      ]
    };
    
    setStats(dummyStats);
    setTeachers(dummyTeachers);
    setDashboardStats(dummyDashboardStats);
    transformDataToDashboard(dummyTeachers, dummyDashboardStats, teacherName);
  };

  const calculateGrowth = (monthlyGrowth: any[] = []) => {
    if (!monthlyGrowth || monthlyGrowth.length < 2) return 0;
    const currentMonth = monthlyGrowth[monthlyGrowth.length - 1]?.count || 0;
    const previousMonth = monthlyGrowth[monthlyGrowth.length - 2]?.count || 1;
    return Math.round(((currentMonth - previousMonth) / previousMonth) * 100);
  };

  const calculateActiveChange = (statsData: DashboardStats) => {
    const total = statsData.total_teachers || 1;
    const active = statsData.active_teachers || 0;
    const activeRate = (active / total) * 100;
    return Math.round(activeRate - 90); // Assuming 90% as baseline
  };

  const getUpcomingTime = (index: number) => {
    const times = [
      'Today, 10:00 AM',
      'Today, 2:00 PM',
      'Tomorrow, 11:59 PM',
      'Wed, 3:00 PM',
      'Thu, 1:00 PM'
    ];
    return times[index] || 'Today, 9:00 AM';
  };

  const getRecentTime = (index: number) => {
    const times = [
      '10 min ago',
      '25 min ago',
      '1 hour ago',
      '2 hours ago',
      '3 hours ago'
    ];
    return times[index] || 'Just now';
  };

  // Simulate data refresh
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await fetchDashboardData();
      
      // Add a refresh activity
      const refreshActivity: RecentActivity = {
        id: Date.now().toString(),
        type: 'update',
        title: 'Data Refreshed',
        description: 'Dashboard updated with latest information',
        time: 'Just now',
        user: 'System',
        avatar: 'SYS'
      };
      
      setRecentActivities(prev => [refreshActivity, ...prev.slice(0, 4)]);
    } catch (err) {
      console.error('Refresh failed:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const getPriorityColor = (priority: UpcomingItem['priority']) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'low': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const getActivityIcon = (type: RecentActivity['type']) => {
    switch (type) {
      case 'assignment': return <BookOpen className="w-4 h-4 text-blue-500" />;
      case 'message': return <MessageSquare className="w-4 h-4 text-green-500" />;
      case 'login': return <User className="w-4 h-4 text-purple-500" />;
      case 'update': return <RefreshCw className="w-4 h-4 text-yellow-500" />;
      default: return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getActivityColor = (type: RecentActivity['type']) => {
    switch (type) {
      case 'assignment': return 'bg-blue-100 dark:bg-blue-900/30';
      case 'message': return 'bg-green-100 dark:bg-green-900/30';
      case 'login': return 'bg-purple-100 dark:bg-purple-900/30';
      case 'update': return 'bg-yellow-100 dark:bg-yellow-900/30';
      default: return 'bg-gray-100 dark:bg-gray-900/30';
    }
  };

  const handleQuickAction = (action: QuickAction) => {
    // In a real app, this would navigate to the link
    alert(`Navigating to: ${action.title}`);
  };

  const dismissNotification = () => {
    setShowNotification(false);
  };

  const calculateOverallProgress = () => {
    if (!stats.length) return 0;
    const total = stats.reduce((sum, stat) => sum + stat.value, 0);
    const target = stats.reduce((sum, stat) => sum + stat.target, 0);
    return Math.round((total / target) * 100);
  };

  const handleViewTeachers = () => {
    window.location.href = '/dashboard/teacher/students';
  };

  const handleViewTeacher = (teacherId: string) => {
    window.location.href = `/dashboard/teacher/students/${teacherId}`;
  };

  const handleAddTeacher = () => {
    window.location.href = '/dashboard/teacher/students/new';
  };

  const overallProgress = calculateOverallProgress();

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300">Loading Dashboard...</h2>
          <p className="text-gray-500 dark:text-gray-400">Fetching real-time data from server</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">Failed to Load Dashboard</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">{error}</p>
          <button
            onClick={handleRefresh}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Teacher Dashboard</h1>
            <div className="px-3 py-1 bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-sm font-medium rounded-full flex items-center gap-2">
              <Shield className="w-3 h-3" />
              Live Data
            </div>
          </div>
          <div className="flex items-center gap-4">
            <p className="text-gray-600 dark:text-gray-400">
              {greeting}, <span className="font-semibold text-gray-900 dark:text-white">{teacherName}</span>
            </p>
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <Clock className="w-4 h-4" />
              {currentTime}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Data from: {teachers.length} teachers
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
          >
            {isRefreshing ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            {isRefreshing ? 'Refreshing...' : 'Refresh'}
          </button>
          <button 
            onClick={handleViewTeachers}
            className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <Users className="w-4 h-4" />
            View Students
          </button>
          <button 
            onClick={handleAddTeacher}
            className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg flex items-center gap-2 hover:opacity-90 transition-opacity"
          >
            <Plus className="w-4 h-4" />
            Add Student
          </button>
        </div>
      </div>

      {/* AI Notification Banner */}
      {showNotification && (
        <div className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Live Data Insights</h3>
                  <span className="px-3 py-1 bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-xs font-medium rounded-full">
                    Connected
                  </span>
                </div>
                <p className="text-gray-700 dark:text-gray-300">
                  Dashboard is showing live data from <span className="font-semibold">{dashboardStats?.total_teachers || 0} teachers</span>. 
                  {dashboardStats?.inactive_teachers ? ` ${dashboardStats.inactive_teachers} require attention.` : ' All systems are active.'}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={dismissNotification}
                className="px-3 py-1 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
              >
                Dismiss
              </button>
              <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                View Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        {stats.map((stat) => (
          <div 
            key={stat.id}
            onMouseEnter={() => setActiveCard(stat.id)}
            onMouseLeave={() => setActiveCard(null)}
            className={`bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border transition-all duration-300 ${
              activeCard === stat.id 
                ? 'border-blue-300 dark:border-blue-600 shadow-lg transform scale-[1.02]' 
                : 'border-gray-200 dark:border-gray-700'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg ${
                stat.color === 'blue' ? 'bg-blue-100 dark:bg-blue-900/30' :
                stat.color === 'green' ? 'bg-green-100 dark:bg-green-900/30' :
                stat.color === 'purple' ? 'bg-purple-100 dark:bg-purple-900/30' :
                stat.color === 'red' ? 'bg-red-100 dark:bg-red-900/30' :
                stat.color === 'yellow' ? 'bg-yellow-100 dark:bg-yellow-900/30' :
                'bg-indigo-100 dark:bg-indigo-900/30'
              }`}>
                <div className={
                  stat.color === 'blue' ? 'text-blue-600 dark:text-blue-400' :
                  stat.color === 'green' ? 'text-green-600 dark:text-green-400' :
                  stat.color === 'purple' ? 'text-purple-600 dark:text-purple-400' :
                  stat.color === 'red' ? 'text-red-600 dark:text-red-400' :
                  stat.color === 'yellow' ? 'text-yellow-600 dark:text-yellow-400' :
                  'text-indigo-600 dark:text-indigo-400'
                }>
                  {stat.icon}
                </div>
              </div>
              <div className={`text-sm font-medium px-3 py-1 rounded-full flex items-center gap-1 ${
                stat.trend === 'up'
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                  : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
              }`}>
                {stat.trend === 'up' ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                {stat.change > 0 ? '+' : ''}{stat.change}%
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {stat.value}
              {stat.title.includes('Experience') ? ' yrs' : ''}
            </div>
            <div className="text-gray-600 dark:text-gray-400 mb-3">{stat.title}</div>
            
            {/* Progress Bar */}
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-2">
              <div 
                className={`h-full rounded-full ${
                  stat.color === 'blue' ? 'bg-blue-500' :
                  stat.color === 'green' ? 'bg-green-500' :
                  stat.color === 'purple' ? 'bg-purple-500' :
                  stat.color === 'red' ? 'bg-red-500' :
                  stat.color === 'yellow' ? 'bg-yellow-500' :
                  'bg-indigo-500'
                }`}
                style={{ width: `${Math.min((stat.value / stat.target) * 100, 100)}%` }}
              />
            </div>
            
            <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400">
              <span>{stat.description}</span>
              <span>Target: {stat.target}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
     

      {/* Bottom Banner - Data Source Info */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-xl p-6 text-white">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Live Data Dashboard</h3>
              <p className="text-gray-300">
                Connected to {dashboardStats?.total_teachers || 0} teacher records • 
                Last updated: {new Date().toLocaleTimeString()}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => window.location.href = '/dashboard/teacher/export'}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
            >
              Export Data
            </button>
            <button 
              onClick={() => window.location.href = '/dashboard/teacher/analytics'}
              className="px-4 py-2 bg-white text-gray-900 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
            >
              View Analytics
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Quick Actions
const QUICK_ACTIONS: QuickAction[] = [
  {
    id: '1',
    title: 'Add Student',
    description: 'Register new student',
    icon: <Plus className="w-5 h-5" />,
    color: 'blue',
    link: '/students/new'
  },
  {
    id: '2',
    title: 'Bulk Import',
    description: 'Import from Excel/CSV',
    icon: <FileText className="w-5 h-5" />,
    color: 'green',
    link: '/students/import'
  },
  {
    id: '3',
    title: 'Send Announcement',
    description: 'Class-wide message',
    icon: <MessageSquare className="w-5 h-5" />,
    color: 'purple',
    link: '/announcements'
  },
  {
    id: '4',
    title: 'View Reports',
    description: 'Analytics & insights',
    icon: <Award className="w-5 h-5" />,
    color: 'yellow',
    link: '/reports'
  },
  {
    id: '5',
    title: 'View Analytics',
    description: 'Performance reports',
    icon: <BarChart3 className="w-5 h-5" />,
    color: 'indigo',
    link: '/analytics'
  },
  {
    id: '6',
    title: 'Data Export',
    description: 'Export student data',
    icon: <Download className="w-5 h-5" />,
    color: 'pink',
    link: '/export'
  }
];

export default DashboardOverview;
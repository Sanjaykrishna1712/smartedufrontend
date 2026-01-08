// src/pages/Dashboard/StudentCoursesPage.tsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  BookOpen, 
  Clock, 
  Users, 
  TrendingUp, 
  PlayCircle, 
  CheckCircle, 
  Star, 
  Target,
  BarChart3,
  Calendar,
  Download,
  Share2,
  MoreVertical,
  Filter,
  Search,
  Bookmark,
  Award,
  Brain,
  Video,
  FileText,
  ChevronRight,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../contexts/AuthContext';

interface Course {
  id: string;
  title: string;
  subject: string;
  instructor: string;
  progress: number;
  duration: string;
  modules: number;
  completedModules: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  rating: number;
  enrolledDate: string;
  nextLesson?: string;
  status: 'active' | 'completed' | 'upcoming';
  thumbnailColor: string;
  description: string;
  course_code: string;
  teacher_id?: string;
}

interface Module {
  id: string;
  title: string;
  description: string;
  type: 'video' | 'reading' | 'quiz' | 'assignment';
  duration: string;
  completed: boolean;
  score?: number;
  dueDate?: string;
  content_url?: string;
  resources: any[];
}

interface Stats {
  total_courses: number;
  active_courses: number;
  completed_courses: number;
  total_progress: number;
  total_hours_spent: number;
  average_gpa: number;
}

interface Performance {
  attendance_percentage: number;
  average_score: number;
  average_gpa: number;
  total_assignments: number;
  subject_performance: Array<{
    subject: string;
    average_score: number;
    total_assignments: number;
  }>;
}

const StudentCoursesPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [courses, setCourses] = useState<Course[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [performance, setPerformance] = useState<Performance | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  useEffect(() => {
    fetchCourses();
    fetchPerformance();
  }, []);

  // In StudentCoursesPage.tsx, add this to fetchCourses()
// In StudentCoursesPage.tsx, modify the fetchCourses function:
const fetchCourses = async () => {
  try {
    setIsLoading(true);
    setError(null);
    
    // Get token safely
    const token = localStorage.getItem('auth_token');
    console.log('🔑 Token from localStorage:', token ? 'Exists' : 'Missing');
    
    if (!token) {
      throw new Error('No authentication token found. Please login again.');
    }
    
    // Debug: Check user context
    console.log('👤 User from context:', user);
    
    const response = await api.get('/api/student/courses', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (response.data.success) {
      console.log('✅ Courses fetched successfully:', response.data.courses.length);
      console.log('📊 Debug info:', response.data.debug_info);
      
      setCourses(response.data.courses);
      setStats(response.data.stats);
      
      if (response.data.courses.length > 0) {
        setSelectedCourse(response.data.courses[0]);
        fetchModules(response.data.courses[0].id);
      }
    } else {
      setError(response.data.error || 'Failed to fetch courses');
    }
  } catch (err: any) {
    console.error('❌ Error fetching courses:', err);
    console.error('📄 Response data:', err.response?.data);
    
    // Better error handling
    if (err.code === 'ERR_NETWORK') {
      setError('Network error. Please check if the server is running.');
    } else if (err.response?.status === 401) {
      setError('Session expired. Please login again.');
    } else if (err.response?.status === 404) {
      setError('No courses found for your class.');
    } else {
      setError(err.response?.data?.error || 'Failed to load courses. Please try again.');
    }
    
    // Remove the problematic fetch test that causes "token is not defined"
  } finally {
    setIsLoading(false);
  }
};
  const fetchModules = async (courseId: string) => {
    try {
      const response = await api.get(`/api/student/courses/${courseId}/modules`);
      
      if (response.data.success) {
        const modulesData = response.data.modules.map((module: any) => ({
          id: module.id,
          title: module.title,
          description: module.description,
          type: module.type,
          duration: module.duration,
          completed: module.completed,
          score: module.score,
          dueDate: module.due_date ? new Date(module.due_date).toLocaleDateString() : undefined,
          content_url: module.content_url,
          resources: module.resources
        }));
        setModules(modulesData);
      }
    } catch (err) {
      console.error('Error fetching modules:', err);
    }
  };

  const fetchPerformance = async () => {
    try {
      const response = await api.get('/api/student/performance');
      
      if (response.data.success) {
        setPerformance(response.data.performance);
      }
    } catch (err) {
      console.error('Error fetching performance:', err);
    }
  };

  const handleCourseClick = (course: Course) => {
    setSelectedCourse(course);
    fetchModules(course.id);
  };

  const handleModuleComplete = async (moduleId: string) => {
    try {
      await api.post(`/api/student/modules/${moduleId}/complete`, {
        time_spent_minutes: 45
      });
      
      // Refresh data
      fetchCourses();
      if (selectedCourse) {
        fetchModules(selectedCourse.id);
      }
      fetchPerformance();
    } catch (err) {
      console.error('Error marking module complete:', err);
    }
  };

  const filteredCourses = courses.filter(course => {
    const matchesTab = activeTab === 'all' || course.status === activeTab;
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         course.subject.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const getDifficultyColor = (difficulty: string) => {
    switch(difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'advanced': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch(type) {
      case 'video': return <Video className="w-4 h-4" />;
      case 'reading': return <FileText className="w-4 h-4" />;
      case 'quiz': return <Brain className="w-4 h-4" />;
      case 'assignment': return <Award className="w-4 h-4" />;
      default: return <BookOpen className="w-4 h-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <RefreshCw className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading your courses...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-6">
          <div className="flex items-center space-x-3">
            <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
            <div>
              <h3 className="font-semibold text-red-800 dark:text-red-300">Error Loading Courses</h3>
              <p className="text-red-600 dark:text-red-400 mt-1">{error}</p>
            </div>
          </div>
          <button
            onClick={fetchCourses}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">My Courses</h1>
            <p className="text-gray-600 dark:text-gray-400">
              Welcome back, {user?.fullName}! Here are your courses for {user?.class || 'your class'}
            </p>
          </div>
          <button
            onClick={fetchCourses}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm font-medium text-green-600">
                {stats.active_courses > 0 ? `+${stats.active_courses} active` : 'No active courses'}
              </span>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white">{stats.total_courses}</div>
            <div className="text-gray-600 dark:text-gray-400">Total Courses</div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm font-medium text-green-600">{stats.average_gpa.toFixed(1)} GPA</span>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white">{stats.average_gpa.toFixed(2)}</div>
            <div className="text-gray-600 dark:text-gray-400">Avg. GPA</div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm font-medium text-blue-600">{stats.total_hours_spent.toFixed(0)}h</span>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white">{stats.total_hours_spent.toFixed(0)}</div>
            <div className="text-gray-600 dark:text-gray-400">Hours Completed</div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                <Target className="w-6 h-6 text-white" />
              </div>
              <span className={`text-sm font-medium ${
                stats.total_progress > 70 ? 'text-green-600' : 
                stats.total_progress > 40 ? 'text-yellow-600' : 'text-red-600'
              }`}>
                {stats.total_progress > 70 ? 'On track' : 
                 stats.total_progress > 40 ? 'Needs improvement' : 'Behind schedule'}
              </span>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white">{stats.total_progress}%</div>
            <div className="text-gray-600 dark:text-gray-400">Overall Progress</div>
          </div>
        </div>
      )}

      {/* Filters and Search */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex space-x-2 overflow-x-auto">
            {['all', 'active', 'completed', 'upcoming'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                  activeTab === tab
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses..."
                className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="recent">Recently Added</option>
              <option value="progress">Progress</option>
              <option value="title">Title</option>
              <option value="difficulty">Difficulty</option>
            </select>
            
            <button className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
              <Filter className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Courses List */}
        <div className="lg:col-span-2">
          {filteredCourses.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 text-center">
              <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No courses found</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {searchQuery ? 'No courses match your search.' : 'You are not enrolled in any courses yet.'}
              </p>
              {!searchQuery && (
                <button className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-md">
                  Browse Available Courses
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {filteredCourses.map((course) => (
                <div 
                  key={course.id} 
                  className={`bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden border transition-all cursor-pointer hover:shadow-xl ${
                    selectedCourse?.id === course.id 
                      ? 'border-blue-500 dark:border-blue-500' 
                      : 'border-gray-200 dark:border-gray-700'
                  }`}
                  onClick={() => handleCourseClick(course)}
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start space-x-4">
                        <div className={`w-16 h-16 ${course.thumbnailColor} rounded-xl flex items-center justify-center`}>
                          <BookOpen className="w-8 h-8 text-white" />
                        </div>
                        
                        <div>
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">{course.title}</h3>
                            <span className={`px-3 py-1 text-sm font-medium rounded-full ${getDifficultyColor(course.difficulty)}`}>
                              {course.difficulty}
                            </span>
                          </div>
                          
                          <p className="text-gray-600 dark:text-gray-400 mb-3">
                            {course.subject} • {course.instructor} • {course.course_code}
                          </p>
                          
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <div className="flex items-center">
                              <Clock className="w-4 h-4 mr-1" />
                              {course.duration}
                            </div>
                            <div className="flex items-center">
                              <Users className="w-4 h-4 mr-1" />
                              {course.completedModules}/{course.modules} modules
                            </div>
                            <div className="flex items-center">
                              <Star className="w-4 h-4 mr-1 text-yellow-500" />
                              {course.rating}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end space-y-3">
                        <div className="flex items-center space-x-2">
                          <span className="text-2xl font-bold text-gray-900 dark:text-white">{course.progress}%</span>
                          <span className={`text-sm px-3 py-1 rounded-full ${
                            course.status === 'active' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' :
                            course.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                            'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                          }`}>
                            {course.status}
                          </span>
                        </div>
                        
                        <div className="w-32">
                          <div className="flex justify-between text-xs text-gray-500 mb-1">
                            <span>Progress</span>
                            <span>{course.progress}%</span>
                          </div>
                          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${
                                course.progress === 100 ? 'bg-green-500' :
                                course.progress >= 50 ? 'bg-blue-500' :
                                'bg-yellow-500'
                              }`}
                              style={{ width: `${course.progress}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {course.nextLesson && course.status === 'active' && (
                      <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-gray-800 dark:to-gray-900 rounded-xl">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="flex items-center text-blue-600 dark:text-blue-400 font-medium mb-1">
                              <Clock className="w-4 h-4 mr-2" />
                              Next Lesson
                            </div>
                            <p className="text-gray-900 dark:text-white">{course.nextLesson}</p>
                          </div>
                          <Link
                            to={`/dashboard/student/courses/${course.id}`}
                            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-md transition-all flex items-center"
                          >
                            <PlayCircle className="w-4 h-4 mr-2" />
                            Continue
                          </Link>
                        </div>
                      </div>
                    )}
                    
                    <p className="text-gray-600 dark:text-gray-400 mt-4 text-sm">
                      {course.description}
                    </p>
                  </div>
                  
                  <div className="px-6 py-4 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Enrolled on {formatDate(course.enrolledDate)}
                    </div>
                    <div className="flex items-center space-x-2">
                      <button className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg">
                        <Bookmark className="w-5 h-5" />
                      </button>
                      <button className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg">
                        <Share2 className="w-5 h-5" />
                      </button>
                      <Link
                        to={`/dashboard/student/courses/${course.id}`}
                        className="px-3 py-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg text-sm hover:shadow-md"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar - Course Details & Modules */}
        <div className="space-y-8">
          {/* Selected Course Stats */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Course Insights</h2>
            
            {selectedCourse ? (
              <>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
                      <span>Completion Rate</span>
                      <span>{selectedCourse.progress}%</span>
                    </div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full" style={{ width: `${selectedCourse.progress}%` }} />
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
                      <span>Modules Completed</span>
                      <span>{selectedCourse.completedModules}/{selectedCourse.modules}</span>
                    </div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full" 
                           style={{ width: `${(selectedCourse.completedModules / selectedCourse.modules) * 100}%` }} />
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Course Information</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-700 dark:text-gray-300">Subject</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{selectedCourse.subject}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-700 dark:text-gray-300">Instructor</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{selectedCourse.instructor}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-700 dark:text-gray-300">Duration</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{selectedCourse.duration}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-700 dark:text-gray-300">Difficulty</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{selectedCourse.difficulty}</span>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">Select a course to view details</p>
              </div>
            )}
          </div>

          {/* Current Module Progress */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Modules</h2>
              {selectedCourse && (
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {modules.filter(m => m.completed).length}/{modules.length} completed
                </span>
              )}
            </div>
            
            <div className="space-y-4">
              {selectedCourse ? (
                modules.length > 0 ? (
                  modules.map((module) => (
                    <div key={module.id} className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            module.completed 
                              ? 'bg-green-100 text-green-600 dark:bg-green-900/30' 
                              : 'bg-blue-100 text-blue-600 dark:bg-blue-900/30'
                          }`}>
                            {getTypeIcon(module.type)}
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900 dark:text-white">{module.title}</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">{module.description}</p>
                          </div>
                        </div>
                        {module.completed && module.score && (
                          <div className="text-lg font-bold text-green-600">{module.score}%</div>
                        )}
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center text-gray-600 dark:text-gray-400">
                            <Clock className="w-4 h-4 mr-1" />
                            {module.duration}
                          </div>
                          {module.dueDate && !module.completed && (
                            <div className="flex items-center text-red-600 dark:text-red-400">
                              <Calendar className="w-4 h-4 mr-1" />
                              Due: {module.dueDate}
                            </div>
                          )}
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {module.completed ? (
                            <div className="flex items-center text-green-600 dark:text-green-400">
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Completed
                            </div>
                          ) : (
                            <button 
                              onClick={() => handleModuleComplete(module.id)}
                              className="px-3 py-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-md text-sm"
                            >
                              Mark Complete
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">No modules available for this course</p>
                  </div>
                )
              ) : (
                <div className="text-center py-8">
                  <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">Select a course to view modules</p>
                </div>
              )}
            </div>
          </div>

          {/* Performance Statistics */}
          {performance && (
            <div className="bg-gradient-to-br from-blue-600 via-purple-600 to-cyan-500 rounded-2xl p-6 text-white">
              <h3 className="text-xl font-bold mb-4">Your Performance</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Attendance</span>
                  <span className="text-2xl font-bold">{performance.attendance_percentage}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Average Score</span>
                  <span className="text-2xl font-bold">{performance.average_score}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>GPA</span>
                  <span className="text-2xl font-bold">{performance.average_gpa.toFixed(2)}</span>
                </div>
                
                <div className="mt-4 pt-4 border-t border-white/20">
                  <h4 className="font-semibold mb-2">Subject Performance</h4>
                  <div className="space-y-2">
                    {performance.subject_performance.map((subject, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span>{subject.subject}</span>
                        <span className="font-semibold">{subject.average_score}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentCoursesPage;
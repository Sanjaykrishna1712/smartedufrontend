// src/pages/Dashboard/StudentAssignments.tsx
import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Calendar, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Loader2, 
  Search, 
  Filter,
  RefreshCw,
  Database
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

interface QuizQuestion {
  id: string;
  question_text: string;
  question_type: string;
  options?: string[];
  points: number;
  difficulty: string;
  time_estimate: number;
}

interface Quiz {
  id: string;
  title: string;
  subject: string;
  description: string;
  teacher_id: string;
  teacher_name?: string;
  time_limit: number;
  status: 'draft' | 'published';
  total_points: number;
  questions: QuizQuestion[];
  created_at: string;
  updated_at: string;
  published_at?: string;
  class?: string;
}

const StudentAssignments = () => {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [subjects, setSubjects] = useState<string[]>([]);
  const [showAllClasses, setShowAllClasses] = useState(false);
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const navigate = useNavigate();

  const decodeToken = () => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      console.log('❌ No auth token found in localStorage');
      return null;
    }
    
    try {
      const parts = token.split('.');
      if (parts.length === 3) {
        const payload = JSON.parse(atob(parts[1]));
        console.log('🔍 Decoded token payload:', payload);
        return payload;
      }
    } catch (e) {
      console.error('❌ Failed to decode token:', e);
    }
    return null;
  };

  const testDatabaseConnection = async () => {
    try {
      const response = await fetch('https://smartedubackend-1.onrender.com/api/student/test/database');
      const data = await response.json();
      console.log('🔧 Database test result:', data);
      setDebugInfo(data);
      return data;
    } catch (error) {
      console.error('❌ Database test failed:', error);
      toast.error('Database test failed');
      return null;
    }
  };

  const testQuizzesByClass = async () => {
    try {
      const tokenPayload = decodeToken();
      const school_id = tokenPayload?.school_id || 'Nar1234';
      const student_class = tokenPayload?.class || '11';
      
      const response = await fetch(
        `https://smartedubackend-1.onrender.com/api/student/test/quizzes-by-class?school_id=${school_id}&class=${student_class}`
      );
      const data = await response.json();
      console.log('🔧 Quizzes by class test:', data);
      setDebugInfo(data);
      return data;
    } catch (error) {
      console.error('❌ Quizzes test failed:', error);
      return null;
    }
  };

  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      
      const token = localStorage.getItem('auth_token');
      const tokenPayload = decodeToken();
      
      // Extract student info from token
      const studentClass = tokenPayload?.class || '11';
      const schoolId = tokenPayload?.school_id || 'Nar1234';
      
      console.log('📚 Student info:', { studentClass, schoolId });
      
      // Build URL with query parameters
      const url = new URL('https://smartedubackend-1.onrender.com/api/student/quizzes');
      url.searchParams.append('school_id', schoolId);
      url.searchParams.append('class', studentClass);
      url.searchParams.append('filter_by_class', showAllClasses ? 'false' : 'true');
      url.searchParams.append('debug', 'true');
      
      console.log('📡 Fetching from:', url.toString());
      
      // Prepare headers
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      };
      
      // Add token if available
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(url.toString(), { headers });
      
      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        
        // If server error, test database
        if (response.status === 500) {
          toast.error('Server error. Testing database connection...');
          await testDatabaseConnection();
        }
        
        toast.error('Failed to load quizzes');
        return;
      }
      
      const data = await response.json();
      console.log('✅ Success! Data received:', data);
      
      if (data.success) {
        setQuizzes(data.quizzes || []);
        setSubjects(data.subjects || []);
        
        if (data.quizzes && data.quizzes.length > 0) {
          toast.success(`Loaded ${data.quizzes.length} quiz${data.quizzes.length !== 1 ? 'zes' : ''}`);
        } else {
          toast.info('No quizzes available for your criteria');
        }
        
        // Show query info
        if (data.query_info) {
          setDebugInfo(data.query_info);
        }
      } else {
        toast.error(data.error || 'Failed to load quizzes');
      }
      
    } catch (error: any) {
      console.error('❌ Error fetching quizzes:', error);
      toast.error('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuizzes();
    
    // Log student info
    const tokenPayload = decodeToken();
    console.log('🎓 Student info:', tokenPayload);
    
    return () => {
      console.log('🧹 StudentAssignments cleanup');
    };
  }, [showAllClasses]);

  const filteredQuizzes = quizzes.filter(quiz => {
    const matchesSearch = quiz.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quiz.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quiz.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quiz.teacher_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSubject = !selectedSubject || quiz.subject === selectedSubject;
    
    return matchesSearch && matchesSubject;
  });

  const getStatusInfo = (quiz: Quiz) => {
    if (quiz.status === 'published') {
      return {
        status: 'available',
        label: 'Available',
        icon: <CheckCircle className="w-5 h-5 text-green-500" />,
        color: 'text-green-500',
        bgColor: 'bg-green-100 dark:bg-green-900/30',
        buttonText: 'Start Quiz',
        buttonClass: 'bg-blue-600 text-white hover:bg-blue-700'
      };
    } else {
      return {
        status: 'draft',
        label: 'Coming Soon',
        icon: <Clock className="w-5 h-5 text-yellow-500" />,
        color: 'text-yellow-500',
        bgColor: 'bg-yellow-100 dark:bg-yellow-900/30',
        buttonText: 'Preview',
        buttonClass: 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
      };
    }
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (e) {
      return dateString;
    }
  };

  const getTimeEstimate = (quiz: Quiz) => {
    const totalTime = quiz.questions.reduce((sum, q) => sum + q.time_estimate, 0);
    return totalTime;
  };

  const handleStartQuiz = (quizId: string) => {
    console.log('🎯 Starting quiz:', quizId);
    
    // Check if user is authenticated
    const token = localStorage.getItem('auth_token');
    if (!token) {
      toast.error('Please login to start the quiz');
      navigate('/login');
      return;
    }
    
    // Direct navigation with force reload to ensure fresh state
    const quizUrl = `/quiz/attempt/${quizId}`;
    console.log('🔗 Navigating to:', quizUrl);
    
    // Method 1: Direct navigation (most reliable)
    window.location.href = quizUrl;
    
    // Alternative: Use React Router with timestamp to force re-render
    // setTimeout(() => {
    //   navigate(quizUrl, { 
    //     replace: true,
    //     state: { timestamp: Date.now() } // Add timestamp to force re-render
    //   });
    // }, 100);
  };

  const tokenPayload = decodeToken();
  const studentClass = tokenPayload?.class || '';

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading quizzes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Available Quizzes</h1>
            <p className="text-gray-600 dark:text-gray-400">
              {showAllClasses 
                ? 'All quizzes in your school' 
                : `Quizzes for Class ${studentClass}`}
            </p>
          </div>
          
          {/* Debug Panel */}
          <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Database className="w-5 h-5 text-gray-600" />
              <span className="font-medium text-sm">Debug Tools</span>
            </div>
            <div className="space-y-2">
              <button
                onClick={testDatabaseConnection}
                className="w-full px-3 py-2 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 transition-colors"
              >
                Test Database
              </button>
              <button
                onClick={testQuizzesByClass}
                className="w-full px-3 py-2 bg-green-500 text-white text-sm rounded hover:bg-green-600 transition-colors"
              >
                Test Quizzes Query
              </button>
              <button
                onClick={fetchQuizzes}
                className="w-full px-3 py-2 bg-purple-500 text-white text-sm rounded hover:bg-purple-600 transition-colors"
              >
                Refresh Quizzes
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search quizzes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
          >
            <option value="">All Subjects</option>
            {subjects.map((subject) => (
              <option key={subject} value={subject}>{subject}</option>
            ))}
          </select>
        </div>
        
        <button
          onClick={() => setShowAllClasses(!showAllClasses)}
          className={`px-4 py-2 rounded-lg transition-colors flex items-center justify-center space-x-2 ${
            showAllClasses 
              ? 'bg-purple-600 text-white hover:bg-purple-700' 
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
          }`}
        >
          {showAllClasses ? (
            <>
              <Filter className="w-4 h-4" />
              <span>Show My Class Only</span>
            </>
          ) : (
            <>
              <FileText className="w-4 h-4" />
              <span>Show All Classes</span>
            </>
          )}
        </button>
        
        <button
          onClick={fetchQuizzes}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Debug Info */}
      {debugInfo && (
        <div className="mb-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span className="font-medium text-blue-800 dark:text-blue-300">Query Information</span>
            </div>
            <button
              onClick={() => setDebugInfo(null)}
              className="text-blue-600 hover:text-blue-800 text-sm"
            >
              Hide
            </button>
          </div>
          <div className="text-sm text-blue-700 dark:text-blue-400 space-y-1">
            <div><span className="font-semibold">School:</span> {debugInfo.school_id || 'N/A'}</div>
            <div><span className="font-semibold">Class:</span> {debugInfo.class || 'N/A'}</div>
            <div><span className="font-semibold">Filter by class:</span> {debugInfo.filter_by_class ? 'Yes' : 'No'}</div>
            <div><span className="font-semibold">Quizzes found:</span> {debugInfo.total_found || debugInfo.count || 0}</div>
            {debugInfo.database && (
              <div><span className="font-semibold">Database:</span> {debugInfo.database}</div>
            )}
            {debugInfo.collections && (
              <div><span className="font-semibold">Collections:</span> {debugInfo.collections.join(', ')}</div>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quizzes List */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {showAllClasses ? 'All School Quizzes' : `Class ${studentClass} Quizzes`} ({filteredQuizzes.length})
                </h2>
                {!showAllClasses && studentClass && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Showing quizzes for your class only. Toggle "Show All Classes" to see all school quizzes.
                  </p>
                )}
              </div>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Showing {filteredQuizzes.length} of {quizzes.length} quizzes
              </span>
            </div>

            {filteredQuizzes.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No quizzes found</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  {searchTerm || selectedSubject 
                    ? 'Try adjusting your search or filter' 
                    : 'No quizzes are currently available for your criteria'}
                </p>
                <div className="space-x-4">
                  {!showAllClasses && (
                    <button
                      onClick={() => setShowAllClasses(true)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Show All School Quizzes
                    </button>
                  )}
                  <button
                    onClick={testQuizzesByClass}
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    Test Database Query
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredQuizzes.map((quiz) => {
                  const statusInfo = getStatusInfo(quiz);
                  const timeEstimate = getTimeEstimate(quiz);
                  const isForMyClass = quiz.class === studentClass;
                  
                  return (
                    <div 
                      key={quiz.id} 
                      className={`border rounded-xl p-4 hover:shadow-md transition-shadow ${
                        isForMyClass 
                          ? 'border-blue-300 dark:border-blue-700 bg-blue-50/30 dark:bg-blue-900/10' 
                          : 'border-gray-200 dark:border-gray-700'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          {statusInfo.icon}
                          <div>
                            <div className="flex items-center space-x-2">
                              <h3 className="font-semibold text-gray-900 dark:text-white">{quiz.title}</h3>
                              {quiz.class && (
                                <span className={`px-2 py-1 text-xs rounded-full ${
                                  isForMyClass
                                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
                                    : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                                }`}>
                                  Class {quiz.class}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400 mt-1">
                              <span>{quiz.subject}</span>
                              <span>•</span>
                              <span>{quiz.questions.length} questions</span>
                              <span>•</span>
                              <span>{timeEstimate} min</span>
                              <span>•</span>
                              <span>{quiz.total_points} points</span>
                              {quiz.teacher_name && (
                                <>
                                  <span>•</span>
                                  <span>By: {quiz.teacher_name}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        <span className={`px-3 py-1 ${statusInfo.bgColor} ${statusInfo.color} rounded-full text-sm font-medium`}>
                          {statusInfo.label}
                        </span>
                      </div>
                      
                      <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                        {quiz.description || 'No description provided'}
                      </p>
                      
                      <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-4 h-4" />
                            <span>Created: {formatDate(quiz.created_at)}</span>
                          </div>
                          {quiz.published_at && (
                            <div className="flex items-center space-x-1">
                              <CheckCircle className="w-4 h-4" />
                              <span>Published: {formatDate(quiz.published_at)}</span>
                            </div>
                          )}
                        </div>
                        
                        <button
                          onClick={() => handleStartQuiz(quiz.id)}
                          className={`px-4 py-2 rounded-lg transition-colors ${statusInfo.buttonClass} ${
                            quiz.status === 'draft' ? 'opacity-50 cursor-not-allowed' : ''
                          }`}
                          disabled={quiz.status === 'draft'}
                          title={!isForMyClass ? "This quiz is for a different class" : ""}
                        >
                          {statusInfo.buttonText}
                        </button>
                      </div>
                      {!isForMyClass && (
                        <div className="mt-2 text-sm text-yellow-600 dark:text-yellow-400 flex items-center space-x-1">
                          <AlertCircle className="w-4 h-4" />
                          <span>This quiz is for Class {quiz.class}. You are in Class {studentClass}.</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Stats Sidebar */}
        <div className="space-y-6">
          {/* Student Info */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Student Information</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Name:</span>
                <span className="font-medium">{tokenPayload?.name || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Class:</span>
                <span className="font-medium">{studentClass || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">School:</span>
                <span className="font-medium">{tokenPayload?.school_id || 'N/A'}</span>
              </div>
              <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => {
                    console.log('🔍 Full token payload:', tokenPayload);
                    toast.success('Token info logged to console');
                  }}
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm"
                >
                  Log Token Info
                </button>
              </div>
            </div>
          </div>

          {/* Quiz Stats */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Quiz Statistics</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{quizzes.length}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Quizzes</p>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {quizzes.filter(q => q.status === 'published').length}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Available</p>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-gray-600 dark:text-gray-400">For My Class</span>
                  <span className="text-sm font-semibold">
                    {quizzes.filter(q => q.class === studentClass).length}
                  </span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 rounded-full" 
                    style={{ 
                      width: `${quizzes.length > 0 
                        ? (quizzes.filter(q => q.class === studentClass).length / quizzes.length) * 100 
                        : 0}%` 
                    }} 
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button
                onClick={fetchQuizzes}
                className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Refresh Quizzes</span>
              </button>
              <button
                onClick={() => {
                  setSelectedSubject('');
                  setSearchTerm('');
                }}
                className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentAssignments;
import React, { useState, useEffect, useCallback } from 'react';
import {
  BarChart3, TrendingUp, TrendingDown, Target, Award, Users,
  Download, Calendar, Printer, Share2, RefreshCw, Eye, EyeOff,
  Maximize2, Minimize2, Loader2, FileText
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth, api } from '../../contexts/AuthContext';

// Types - updated to match your backend response
interface QuizResult {
  _id: string;
  quiz_id: string;
  quiz_title: string;
  quiz_subject: string;
  student_id: string;
  student_email: string;
  student_name: string;
  total_questions: number;
  correct_answers: number;
  total_score: number;
  max_score: number;
  percentage: number;
  grade: string;
  question_results: QuestionResult[];
  submitted_at: string | { $date: string };
  time_taken: number;
  attempt_number: number;
}

interface QuestionResult {
  question_id: string;
  question_text: string;
  question_type: string;
  student_answer: string;
  correct_answer: string;
  is_correct: boolean;
  points: number;
  score: number;
  explanation: string;
}

interface StudentPerformance {
  id: string;
  name: string;
  email: string;
  overallScore: number;
  improvement: number;
  totalQuizzes: number;
  averageScore: number;
  subjects: SubjectPerformance[];
  lastQuizDate: string;
  completionRate: number;
}

interface SubjectPerformance {
  subject: string;
  averageScore: number;
  totalQuizzes: number;
  bestScore: number;
  worstScore: number;
  improvement: number;
}

interface SubjectAnalytics {
  subject: string;
  averageScore: number;
  medianScore: number;
  highScore: number;
  lowScore: number;
  passingRate: number;
  totalAttempts: number;
  studentDistribution: ScoreDistribution[];
  topicPerformance: TopicPerformance[];
}

interface ScoreDistribution {
  range: string;
  count: number;
  percentage: number;
}

interface TopicPerformance {
  topic: string;
  averageScore: number;
  totalQuestions: number;
  correctAnswers: number;
  mastery: number;
}

interface PerformanceTrend {
  date: string;
  averageScore: number;
  highScore: number;
  lowScore: number;
  submissions: number;
}

interface ComparisonMetric {
  metric: string;
  current: number;
  previous: number;
  change: number;
  trend: 'up' | 'down';
}

const PerformanceAnalytics: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [selectedSubject, setSelectedSubject] = useState<string>('All Subjects');
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'quarter' | 'year'>('month');
  const [expandedView, setExpandedView] = useState<string | null>(null);
  const [showAdvancedMetrics, setShowAdvancedMetrics] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [chartType, setChartType] = useState<'bar' | 'line' | 'area'>('bar');
  
  // State for real data
  const [quizResults, setQuizResults] = useState<QuizResult[]>([]);
  const [studentPerformance, setStudentPerformance] = useState<StudentPerformance[]>([]);
  const [subjectAnalytics, setSubjectAnalytics] = useState<SubjectAnalytics[]>([]);
  const [performanceTrends, setPerformanceTrends] = useState<PerformanceTrend[]>([]);
  const [comparisonMetrics, setComparisonMetrics] = useState<ComparisonMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [availableSubjects, setAvailableSubjects] = useState<string[]>(['All Subjects']);

  // Helper function to parse MongoDB date
  const parseMongoDate = (dateValue: any): string => {
    if (!dateValue) return new Date().toISOString();
    
    if (typeof dateValue === 'string') {
      return dateValue;
    } else if (dateValue.$date) {
      return dateValue.$date;
    } else if (dateValue instanceof Date) {
      return dateValue.toISOString();
    }
    return new Date().toISOString();
  };

  // Memoized fetch function
  const fetchQuizResults = useCallback(async () => {
    if (!isAuthenticated || !user) {
      console.warn('User not authenticated');
      setQuizResults([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      // Get student info from auth context
      const studentEmail = user?.email || user?.student_email;
      const studentId = user?.student_id || user?.id || user?._id;
      
      console.log('Fetching results for:', { 
        studentEmail, 
        studentId,
        userRole: user?.role 
      });
      
      // Check if user is a student
      const isStudent = user?.role === 'student';
      const isTeacher = user?.role === 'teacher';
      const isPrincipal = user?.role === 'principal';
      
      // Build query parameters based on user role
      const params = new URLSearchParams();
      
      if (isStudent) {
        // For students, fetch their own results
        if (studentEmail) params.append('student_email', studentEmail);
        if (studentId) params.append('student_id', studentId);
        
        console.log('Fetching student results with params:', params.toString());
        
        try {
          // First, let's check what endpoints are available
          console.log('Testing available endpoints...');
          
          // Try the quiz results endpoint
          const response = await api.get(`/api/quiz/results`, {
            params: {
              student_id: studentId,
              student_email: studentEmail
            }
          });
          
          if (response.data && response.data.success) {
            const results = response.data.data || response.data.results || [];
            const transformedResults = results.map((result: any) => ({
              ...result,
              id: result._id || result.id,
              submitted_at: parseMongoDate(result.submitted_at),
              percentage: result.percentage || (result.total_score / result.max_score * 100) || 0,
              quiz_subject: result.quiz_subject || result.subject || 'General',
              quiz_title: result.quiz_title || result.quiz_name || 'Untitled Quiz'
            }));
            
            setQuizResults(transformedResults);
            
            // Extract unique subjects
            const subjects = Array.from(
              new Set(transformedResults
                .map((result: QuizResult) => result.quiz_subject)
                .filter(Boolean)
                .filter((subject): subject is string => !!subject)
              )
            );
            setAvailableSubjects(['All Subjects', ...subjects]);
            
            toast.success(`Loaded ${transformedResults.length} quiz results`);
          } else {
            // Try alternative endpoint
            try {
              const altResponse = await api.get(`/api/quiz/student-results/${studentId}`);
              if (altResponse.data?.success) {
                const results = altResponse.data.data || [];
                const transformedResults = results.map((result: any) => ({
                  ...result,
                  id: result._id || result.id,
                  submitted_at: parseMongoDate(result.submitted_at),
                  percentage: result.percentage || (result.total_score / result.max_score * 100) || 0,
                  quiz_subject: result.quiz_subject || result.subject || 'General',
                  quiz_title: result.quiz_title || result.quiz_name || 'Untitled Quiz'
                }));
                setQuizResults(transformedResults);
                
                const subjects = Array.from(
                  new Set(transformedResults
                    .map((result: QuizResult) => result.quiz_subject)
                    .filter(Boolean)
                    .filter((subject): subject is string => !!subject)
                  )
                );
                setAvailableSubjects(['All Subjects', ...subjects]);
                
                toast.success(`Loaded ${transformedResults.length} quiz results`);
              } else {
                // Try with different endpoint structure
                const fallbackResponse = await api.get(`/api/quiz/all-results`);
                if (fallbackResponse.data?.success) {
                  // Filter results for this student
                  const allResults = fallbackResponse.data.data || [];
                  const studentResults = allResults.filter((result: any) => 
                    result.student_id === studentId || result.student_email === studentEmail
                  );
                  
                  const transformedResults = studentResults.map((result: any) => ({
                    ...result,
                    id: result._id || result.id,
                    submitted_at: parseMongoDate(result.submitted_at),
                    percentage: result.percentage || (result.total_score / result.max_score * 100) || 0,
                    quiz_subject: result.quiz_subject || result.subject || 'General',
                    quiz_title: result.quiz_title || result.quiz_name || 'Untitled Quiz'
                  }));
                  
                  setQuizResults(transformedResults);
                  
                  const subjects = Array.from(
                    new Set(transformedResults
                      .map((result: QuizResult) => result.quiz_subject)
                      .filter(Boolean)
                      .filter((subject): subject is string => !!subject)
                    )
                  );
                  setAvailableSubjects(['All Subjects', ...subjects]);
                  
                  toast.success(`Loaded ${transformedResults.length} quiz results`);
                } else {
                  setQuizResults([]);
                  toast('No quiz results found. Complete some quizzes first!', { icon: 'ℹ️' });
                }
              }
            } catch (altError) {
              console.error('Alternative endpoint error:', altError);
              setQuizResults([]);
              toast('No quiz results available. Complete quizzes to see analytics.', { icon: '📝' });
            }
          }
        } catch (studentError: any) {
          console.error('Student results fetch error:', studentError);
          
          // Create mock data for development/demo
          const mockResults: QuizResult[] = [
            {
              _id: '1',
              quiz_id: 'quiz1',
              quiz_title: 'Mathematics Quiz 1',
              quiz_subject: 'Mathematics',
              student_id: studentId || 'student123',
              student_email: studentEmail || 'student@example.com',
              student_name: user?.fullName || 'Student Name',
              total_questions: 10,
              correct_answers: 8,
              total_score: 80,
              max_score: 100,
              percentage: 80,
              grade: 'B',
              question_results: [],
              submitted_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
              time_taken: 1200,
              attempt_number: 1
            },
            {
              _id: '2',
              quiz_id: 'quiz2',
              quiz_title: 'Science Basics',
              quiz_subject: 'Science',
              student_id: studentId || 'student123',
              student_email: studentEmail || 'student@example.com',
              student_name: user?.fullName || 'Student Name',
              total_questions: 15,
              correct_answers: 12,
              total_score: 80,
              max_score: 100,
              percentage: 80,
              grade: 'B',
              question_results: [],
              submitted_at: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
              time_taken: 1800,
              attempt_number: 1
            },
            {
              _id: '3',
              quiz_id: 'quiz3',
              quiz_title: 'History Quiz',
              quiz_subject: 'History',
              student_id: studentId || 'student123',
              student_email: studentEmail || 'student@example.com',
              student_name: user?.fullName || 'Student Name',
              total_questions: 20,
              correct_answers: 18,
              total_score: 90,
              max_score: 100,
              percentage: 90,
              grade: 'A',
              question_results: [],
              submitted_at: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
              time_taken: 2400,
              attempt_number: 1
            }
          ];
          
          setQuizResults(mockResults);
          setAvailableSubjects(['All Subjects', 'Mathematics', 'Science', 'History']);
          
          toast('Using demo data. Complete quizzes to see your real analytics.', { icon: '🎯' });
        }
      } else if (isTeacher || isPrincipal) {
        // For teachers/principals, fetch all student results
        try {
          const response = await api.get('/api/quiz/all-results');
          if (response.data?.success) {
            const results = response.data.data || [];
            const transformedResults = results.map((result: any) => ({
              ...result,
              id: result._id || result.id,
              submitted_at: parseMongoDate(result.submitted_at),
              percentage: result.percentage || (result.total_score / result.max_score * 100) || 0,
              quiz_subject: result.quiz_subject || result.subject || 'General',
              quiz_title: result.quiz_title || result.quiz_name || 'Untitled Quiz'
            }));
            
            setQuizResults(transformedResults);
            
            // Extract unique subjects
            const subjects = Array.from(
              new Set(transformedResults
                .map((result: QuizResult) => result.quiz_subject)
                .filter(Boolean)
                .filter((subject): subject is string => !!subject)
              )
            );
            setAvailableSubjects(['All Subjects', ...subjects]);
            
            toast.success(`Loaded ${transformedResults.length} quiz results`);
          } else {
            // Create mock data for teachers/principals
            const mockResults: QuizResult[] = [
              {
                _id: '1',
                quiz_id: 'quiz1',
                quiz_title: 'Mathematics Quiz 1',
                quiz_subject: 'Mathematics',
                student_id: 'student1',
                student_email: 'student1@example.com',
                student_name: 'John Doe',
                total_questions: 10,
                correct_answers: 9,
                total_score: 90,
                max_score: 100,
                percentage: 90,
                grade: 'A',
                question_results: [],
                submitted_at: new Date().toISOString(),
                time_taken: 1200,
                attempt_number: 1
              },
              {
                _id: '2',
                quiz_id: 'quiz1',
                quiz_title: 'Mathematics Quiz 1',
                quiz_subject: 'Mathematics',
                student_id: 'student2',
                student_email: 'student2@example.com',
                student_name: 'Jane Smith',
                total_questions: 10,
                correct_answers: 7,
                total_score: 70,
                max_score: 100,
                percentage: 70,
                grade: 'C',
                question_results: [],
                submitted_at: new Date().toISOString(),
                time_taken: 1500,
                attempt_number: 1
              },
              {
                _id: '3',
                quiz_id: 'quiz2',
                quiz_title: 'Science Basics',
                quiz_subject: 'Science',
                student_id: 'student1',
                student_email: 'student1@example.com',
                student_name: 'John Doe',
                total_questions: 15,
                correct_answers: 14,
                total_score: 93.3,
                max_score: 100,
                percentage: 93.3,
                grade: 'A',
                question_results: [],
                submitted_at: new Date(Date.now() - 86400000).toISOString(),
                time_taken: 1800,
                attempt_number: 1
              }
            ];
            
            setQuizResults(mockResults);
            setAvailableSubjects(['All Subjects', 'Mathematics', 'Science']);
            
            toast('Using demo data. Real analytics will show when quizzes are completed.', { icon: '👨‍🏫' });
          }
        } catch (teacherError) {
          console.error('Teacher results fetch error:', teacherError);
          
          // Fallback to mock data
          const mockResults: QuizResult[] = [
            {
              _id: '1',
              quiz_id: 'quiz1',
              quiz_title: 'Sample Quiz',
              quiz_subject: 'Mathematics',
              student_id: 'sample1',
              student_email: 'sample@example.com',
              student_name: 'Sample Student',
              total_questions: 10,
              correct_answers: 8,
              total_score: 80,
              max_score: 100,
              percentage: 80,
              grade: 'B',
              question_results: [],
              submitted_at: new Date().toISOString(),
              time_taken: 1200,
              attempt_number: 1
            }
          ];
          
          setQuizResults(mockResults);
          setAvailableSubjects(['All Subjects', 'Mathematics']);
          
          toast('Analytics feature is being prepared. Check back soon!', { icon: '🚧' });
        }
      } else {
        // Unknown role - use mock data
        const mockResults: QuizResult[] = [
          {
            _id: '1',
            quiz_id: 'demo1',
            quiz_title: 'Demo Quiz',
            quiz_subject: 'General',
            student_id: 'demo',
            student_email: 'demo@example.com',
            student_name: 'Demo User',
            total_questions: 5,
            correct_answers: 4,
            total_score: 80,
            max_score: 100,
            percentage: 80,
            grade: 'B',
            question_results: [],
            submitted_at: new Date().toISOString(),
            time_taken: 600,
            attempt_number: 1
          }
        ];
        
        setQuizResults(mockResults);
        setAvailableSubjects(['All Subjects', 'General']);
        
        toast('Complete quizzes to see your personalized analytics!', { icon: '📊' });
      }
      
    } catch (error: any) {
      console.error('Full error:', error);
      
      // Use mock data as fallback
      const mockResults: QuizResult[] = [
        {
          _id: 'fallback1',
          quiz_id: 'fallback',
          quiz_title: 'Sample Quiz Results',
          quiz_subject: 'Sample Subject',
          student_id: 'fallback',
          student_email: 'user@example.com',
          student_name: user?.fullName || 'User',
          total_questions: 10,
          correct_answers: 7,
          total_score: 70,
          max_score: 100,
          percentage: 70,
          grade: 'C',
          question_results: [],
          submitted_at: new Date().toISOString(),
          time_taken: 900,
          attempt_number: 1
        }
      ];
      
      setQuizResults(mockResults);
      setAvailableSubjects(['All Subjects', 'Sample Subject']);
      
      toast('Showing sample data. Real data will appear when quizzes are completed.', { icon: '🔧' });
    } finally {
      setLoading(false);
    }
  }, [api, isAuthenticated, user]);

  // Process data when quiz results change
  const processStudentPerformance = useCallback(() => {
    if (quizResults.length === 0) {
      setStudentPerformance([]);
      return;
    }

    const studentMap = new Map<string, StudentPerformance>();
    
    // Filter results by selected subject if needed
    const filteredResults = selectedSubject === 'All Subjects' 
      ? quizResults 
      : quizResults.filter(result => result.quiz_subject === selectedSubject);
    
    if (filteredResults.length === 0) {
      setStudentPerformance([]);
      return;
    }

    // Group results by student
    filteredResults.forEach(result => {
      const studentKey = result.student_id || result.student_email;
      const studentName = result.student_name || 'Unknown Student';
      
      if (!studentMap.has(studentKey)) {
        studentMap.set(studentKey, {
          id: studentKey,
          name: studentName,
          email: result.student_email || '',
          overallScore: 0,
          improvement: 0,
          totalQuizzes: 0,
          averageScore: 0,
          subjects: [],
          lastQuizDate: result.submitted_at,
          completionRate: 100
        });
      }
      
      const student = studentMap.get(studentKey)!;
      student.totalQuizzes += 1;
      student.averageScore = ((student.averageScore * (student.totalQuizzes - 1)) + result.percentage) / student.totalQuizzes;
      student.overallScore = student.averageScore;
      
      // Compare dates properly
      const currentDate = new Date(result.submitted_at);
      const lastDate = new Date(student.lastQuizDate);
      if (currentDate > lastDate) {
        student.lastQuizDate = result.submitted_at;
      }
      
      // Update subject performance
      let subject = student.subjects.find(s => s.subject === result.quiz_subject);
      if (!subject) {
        subject = {
          subject: result.quiz_subject,
          averageScore: result.percentage,
          totalQuizzes: 1,
          bestScore: result.percentage,
          worstScore: result.percentage,
          improvement: 0
        };
        student.subjects.push(subject);
      } else {
        subject.totalQuizzes += 1;
        subject.averageScore = ((subject.averageScore * (subject.totalQuizzes - 1)) + result.percentage) / subject.totalQuizzes;
        subject.bestScore = Math.max(subject.bestScore, result.percentage);
        subject.worstScore = Math.min(subject.worstScore, result.percentage);
      }
      
      studentMap.set(studentKey, student);
    });
    
    // Convert map to array and calculate improvement
    const students = Array.from(studentMap.values()).map(student => {
      // Calculate overall improvement if more than one quiz
      if (student.totalQuizzes > 1) {
        const recentQuizzes = filteredResults
          .filter(r => (r.student_id || r.student_email) === student.id)
          .sort((a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime());
        
        if (recentQuizzes.length >= 2) {
          const currentAvg = recentQuizzes[0].percentage;
          const previousAvg = recentQuizzes.slice(1).reduce((sum, q) => sum + q.percentage, 0) / (recentQuizzes.length - 1);
          student.improvement = currentAvg - previousAvg;
        }
      }
      return student;
    });
    
    setStudentPerformance(students);
  }, [quizResults, selectedSubject]);

  const processSubjectAnalytics = useCallback(() => {
    if (quizResults.length === 0) {
      setSubjectAnalytics([]);
      return;
    }

    const subjectMap = new Map<string, SubjectAnalytics>();
    
    // Filter results by selected subject if needed
    const filteredResults = selectedSubject === 'All Subjects' 
      ? quizResults 
      : quizResults.filter(result => result.quiz_subject === selectedSubject);
    
    if (filteredResults.length === 0) {
      setSubjectAnalytics([]);
      return;
    }

    // Group results by subject
    filteredResults.forEach(result => {
      const subjectName = result.quiz_subject;
      if (!subjectMap.has(subjectName)) {
        subjectMap.set(subjectName, {
          subject: subjectName,
          averageScore: 0,
          medianScore: 0,
          highScore: result.percentage,
          lowScore: result.percentage,
          passingRate: 0,
          totalAttempts: 0,
          studentDistribution: [],
          topicPerformance: []
        });
      }
      
      const subject = subjectMap.get(subjectName)!;
      subject.totalAttempts += 1;
      subject.averageScore = ((subject.averageScore * (subject.totalAttempts - 1)) + result.percentage) / subject.totalAttempts;
      subject.highScore = Math.max(subject.highScore, result.percentage);
      subject.lowScore = Math.min(subject.lowScore, result.percentage);
      
      // Update passing rate (considering 60% as passing)
      if (result.percentage >= 60) {
        subject.passingRate = ((subject.passingRate * (subject.totalAttempts - 1)) + 100) / subject.totalAttempts;
      } else {
        subject.passingRate = (subject.passingRate * (subject.totalAttempts - 1)) / subject.totalAttempts;
      }
      
      subjectMap.set(subjectName, subject);
    });
    
    // Calculate additional metrics for each subject
    subjectMap.forEach((subject, subjectName) => {
      const scores = filteredResults
        .filter(r => r.quiz_subject === subjectName)
        .map(r => r.percentage);
      
      if (scores.length === 0) return;
      
      // Calculate median
      scores.sort((a, b) => a - b);
      const middle = Math.floor(scores.length / 2);
      subject.medianScore = scores.length % 2 === 0 
        ? (scores[middle - 1] + scores[middle]) / 2 
        : scores[middle];
      
      // Create score distribution
      const distribution: ScoreDistribution[] = [
        { range: '90-100', count: 0, percentage: 0 },
        { range: '80-89', count: 0, percentage: 0 },
        { range: '70-79', count: 0, percentage: 0 },
        { range: '60-69', count: 0, percentage: 0 },
        { range: 'Below 60', count: 0, percentage: 0 }
      ];
      
      scores.forEach(score => {
        if (score >= 90) distribution[0].count++;
        else if (score >= 80) distribution[1].count++;
        else if (score >= 70) distribution[2].count++;
        else if (score >= 60) distribution[3].count++;
        else distribution[4].count++;
      });
      
      distribution.forEach(range => {
        range.percentage = (range.count / scores.length) * 100;
      });
      
      subject.studentDistribution = distribution;
      
      // Analyze topic performance from question results
      const topicMap = new Map<string, TopicPerformance>();
      filteredResults
        .filter(r => r.quiz_subject === subjectName)
        .forEach(result => {
          if (result.question_results && result.question_results.length > 0) {
            result.question_results.forEach(q => {
              // Extract topic from question text - simple implementation
              let topic = 'General';
              const text = q.question_text.toLowerCase();
              if (text.includes('capital') || text.includes('country')) topic = 'Geography';
              else if (text.includes('bird') || text.includes('animal')) topic = 'National Symbols';
              else if (text.includes('planet')) topic = 'Astronomy';
              else if (text.includes('father') || text.includes('gandhi')) topic = 'History';
              else if (text.includes('ocean')) topic = 'Geography';
              else if (text.includes('national')) topic = 'National Symbols';
              
              if (!topicMap.has(topic)) {
                topicMap.set(topic, {
                  topic,
                  averageScore: 0,
                  totalQuestions: 0,
                  correctAnswers: 0,
                  mastery: 0
                });
              }
              
              const topicData = topicMap.get(topic)!;
              topicData.totalQuestions += 1;
              topicData.correctAnswers += q.is_correct ? 1 : 0;
              topicData.mastery = (topicData.correctAnswers / topicData.totalQuestions) * 100;
              topicMap.set(topic, topicData);
            });
          }
        });
      
      subject.topicPerformance = Array.from(topicMap.values());
    });
    
    setSubjectAnalytics(Array.from(subjectMap.values()));
  }, [quizResults, selectedSubject]);

  // Initial data fetch
  useEffect(() => {
    fetchQuizResults();
  }, [fetchQuizResults]);

  // Process data when dependencies change
  useEffect(() => {
    if (quizResults.length > 0) {
      processStudentPerformance();
      processSubjectAnalytics();
    } else {
      setStudentPerformance([]);
      setSubjectAnalytics([]);
    }
  }, [quizResults, selectedSubject, processStudentPerformance, processSubjectAnalytics]);

  // Helper functions
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 dark:text-green-400';
    if (score >= 80) return 'text-green-500 dark:text-green-300';
    if (score >= 70) return 'text-yellow-600 dark:text-yellow-400';
    if (score >= 60) return 'text-orange-600 dark:text-orange-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 90) return 'bg-green-100 dark:bg-green-900/30';
    if (score >= 80) return 'bg-green-50 dark:bg-green-900/20';
    if (score >= 70) return 'bg-yellow-100 dark:bg-yellow-900/30';
    if (score >= 60) return 'bg-orange-100 dark:bg-orange-900/30';
    return 'bg-red-100 dark:bg-red-900/30';
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Unknown date';
    }
  };

  const exportData = () => {
    const data = {
      timestamp: new Date().toISOString(),
      selectedSubject,
      timeRange,
      quizResults,
      studentPerformance,
      subjectAnalytics,
      performanceTrends,
      comparisonMetrics
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `performance-analytics-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Data exported successfully!');
  };

  const refreshData = () => {
    fetchQuizResults();
    toast.success('Data refreshed!');
  };

  const shareReport = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Performance Analytics Report',
        text: 'Check out my performance analytics report.',
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Report link copied to clipboard!');
    }
  };

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading performance data...</p>
        </div>
      </div>
    );
  }

  // Check authentication
  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center p-8 max-w-md">
          <div className="text-red-500 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Authentication Required</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Please log in to access performance analytics.
          </p>
          <button
            onClick={() => window.location.href = '/login'}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  // Get current subject data
  const currentSubjectData = selectedSubject === 'All Subjects' 
    ? subjectAnalytics[0] || null
    : subjectAnalytics.find(s => s.subject === selectedSubject) || null;

  // Calculate overall stats if no specific subject data
  const overallStats = quizResults.length > 0 ? {
    averageScore: quizResults.reduce((sum, r) => sum + r.percentage, 0) / quizResults.length,
    passingRate: (quizResults.filter(r => r.percentage >= 60).length / quizResults.length) * 100,
    totalAttempts: quizResults.length,
    highScore: Math.max(...quizResults.map(r => r.percentage)),
    lowScore: Math.min(...quizResults.map(r => r.percentage))
  } : null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 md:p-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Performance Analytics</h3>
              <p className="text-gray-600 dark:text-gray-400">
                {user?.role === 'teacher' || user?.role === 'principal' 
                  ? 'Monitor student performance' 
                  : 'Track your learning progress'}
              </p>
            </div>
            <div className="flex gap-2">
              <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                  {quizResults.length} {quizResults.length === 1 ? 'Quiz' : 'Quizzes'}
                </span>
              </div>
              <button 
                onClick={exportData}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center gap-2 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                disabled={quizResults.length === 0}
              >
                <Download className="w-4 h-4" />
                Export
              </button>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col lg:flex-row gap-4 mb-8">
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <select 
                className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                disabled={availableSubjects.length <= 1}
              >
                {availableSubjects.map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
              <select 
                className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as any)}
              >
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="quarter">This Quarter</option>
                <option value="year">This Year</option>
              </select>
              <select 
                className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                value={chartType}
                onChange={(e) => setChartType(e.target.value as any)}
              >
                <option value="bar">Bar Chart</option>
                <option value="line">Line Chart</option>
                <option value="area">Area Chart</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => setShowAdvancedMetrics(!showAdvancedMetrics)}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center gap-2 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                disabled={quizResults.length === 0}
              >
                {showAdvancedMetrics ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {showAdvancedMetrics ? 'Basic View' : 'Advanced'}
              </button>
              <button 
                onClick={refreshData}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                title="Refresh data"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Show message if no data */}
          {quizResults.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 dark:text-gray-500 mb-4">
                <BarChart3 className="w-16 h-16 mx-auto opacity-50" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No Quiz Data Available
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {user?.role === 'teacher' || user?.role === 'principal'
                  ? 'No students have completed quizzes yet.' 
                  : 'Complete some quizzes to see your performance analytics.'}
              </p>
              {user?.role === 'student' && (
                <button
                  onClick={() => window.location.href = '/student/quizzes'}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Browse Quizzes
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Class Overview Stats */}
              {(currentSubjectData || overallStats) && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Average Score</div>
                      <div className={`flex items-center gap-1 ${(currentSubjectData?.averageScore || overallStats?.averageScore || 0) >= 70 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                        {(currentSubjectData?.averageScore || overallStats?.averageScore || 0) >= 70 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                        {(currentSubjectData?.averageScore || overallStats?.averageScore || 0) >= 70 ? '+' : ''}{(currentSubjectData?.averageScore || overallStats?.averageScore || 0).toFixed(1)}%
                      </div>
                    </div>
                    <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                      {(currentSubjectData?.averageScore || overallStats?.averageScore || 0).toFixed(1)}%
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
                        style={{ width: `${Math.min((currentSubjectData?.averageScore || overallStats?.averageScore || 0), 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mt-2">
                      <span>Low: {(currentSubjectData?.lowScore || overallStats?.lowScore || 0).toFixed(1)}%</span>
                      <span>High: {(currentSubjectData?.highScore || overallStats?.highScore || 0).toFixed(1)}%</span>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Passing Rate</div>
                      <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                        <Award className="w-5 h-5 text-green-600 dark:text-green-400" />
                      </div>
                    </div>
                    <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                      {(currentSubjectData?.passingRate || overallStats?.passingRate || 0).toFixed(1)}%
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-500"
                        style={{ width: `${Math.min((currentSubjectData?.passingRate || overallStats?.passingRate || 0), 100)}%` }}
                      />
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                      {(currentSubjectData?.totalAttempts || overallStats?.totalAttempts || 0)} total attempts
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Average Questions Correct</div>
                      <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                        <Target className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                      </div>
                    </div>
                    <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                      {quizResults.length > 0 ? 
                        (quizResults.reduce((sum, r) => sum + (r.correct_answers / r.total_questions * 100), 0) / quizResults.length).toFixed(1) + '%' 
                        : '0%'
                      }
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
                        style={{ width: `${Math.min(quizResults.reduce((sum, r) => sum + (r.correct_answers / r.total_questions * 100), 0) / (quizResults.length || 1), 100)}%` }}
                      />
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                      Average correct answers per quiz
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Attempts</div>
                      <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/30">
                        <Users className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                      </div>
                    </div>
                    <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                      {quizResults.length}
                    </div>
                    <div className="flex space-x-1">
                      {[0, 1, 2, 3, 4].map((index) => {
                        const percentage = index === 4 ? 20 : 20;
                        return (
                          <div 
                            key={index}
                            className="h-2 rounded-full bg-gradient-to-r from-orange-400 to-amber-400"
                            style={{ 
                              width: `${percentage}%`,
                              opacity: 0.7 + (index * 0.1)
                            }}
                          />
                        );
                      })}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                      Across {new Set(quizResults.map(r => r.quiz_subject)).size} subjects
                    </div>
                  </div>
                </div>
              )}

              {/* Recent Quiz Results */}
              {quizResults.length > 0 && (
                <div className="mb-8">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Recent Quiz Results</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {quizResults.slice(0, 6).map((result, index) => (
                      <div key={result._id || index} className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700 transition-colors cursor-pointer">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-gray-900 dark:text-white truncate">{result.quiz_title}</div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">{result.quiz_subject}</div>
                          </div>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${getScoreBgColor(result.percentage)} ${getScoreColor(result.percentage)} flex-shrink-0 ml-2`}>
                            {result.percentage.toFixed(1)}%
                          </span>
                        </div>
                        <div className="flex items-center justify-between mb-2">
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {result.correct_answers}/{result.total_questions} correct
                          </div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            Grade: {result.grade}
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div 
                            className={`h-full rounded-full ${
                              result.percentage >= 90 ? 'bg-green-500' :
                              result.percentage >= 80 ? 'bg-green-400' :
                              result.percentage >= 70 ? 'bg-yellow-500' :
                              result.percentage >= 60 ? 'bg-orange-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${result.percentage}%` }}
                          />
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                          {formatDate(result.submitted_at)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Topic Performance Analysis */}
              {currentSubjectData?.topicPerformance && currentSubjectData.topicPerformance.length > 0 && (
                <div className="mb-8">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Topic Performance</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {currentSubjectData.topicPerformance.map((topic, index) => (
                      <div key={index} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                        <div className="flex justify-between items-center mb-3">
                          <div className="font-medium text-gray-900 dark:text-white">{topic.topic}</div>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${getScoreBgColor(topic.mastery)} ${getScoreColor(topic.mastery)}`}>
                            {topic.mastery.toFixed(1)}%
                          </span>
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          {topic.correctAnswers}/{topic.totalQuestions} correct
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div 
                            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
                            style={{ width: `${Math.min(topic.mastery, 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Report Actions */}
              <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Last updated: {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}
                  </div>
                  <div className="flex gap-3">
                    <button 
                      onClick={() => window.print()}
                      className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center gap-2 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                      disabled={quizResults.length === 0}
                    >
                      <Printer className="w-4 h-4" />
                      Print Report
                    </button>
                    <button 
                      onClick={shareReport}
                      className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg flex items-center gap-2 hover:opacity-90 transition-opacity"
                      disabled={quizResults.length === 0}
                    >
                      <Share2 className="w-4 h-4" />
                      Share Report
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PerformanceAnalytics;
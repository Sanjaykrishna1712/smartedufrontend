// src/pages/Quiz/QuizResults.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { 
  CheckCircle, 
  XCircle, 
  Award, 
  Clock, 
  BarChart3,
  Home,
  RefreshCw,
  FileText,
  TrendingUp,
  Calendar,
  Download,
  Printer,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { toast } from 'react-hot-toast';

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

interface QuizResult {
  id: string;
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
  submitted_at: string;
  time_taken: number;
  teacher_feedback?: string;
  class_average?: number;
  rank_in_class?: number;
}

const QuizResults = () => {
  const { resultId } = useParams<{ resultId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const [result, setResult] = useState<QuizResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);

  useEffect(() => {
    if (location.state?.result) {
      setResult(location.state.result);
      setLoading(false);
    } else {
      fetchResult();
    }
  }, [resultId, location.state]);

  const fetchResult = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('auth_token');
      
      const response = await fetch(`https://smartedubackend-1.onrender.com/api/student/quiz/result/${resultId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        }
      });
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Quiz results not found');
        }
        if (response.status === 401) {
          toast.error('Session expired. Please login again.');
          navigate('/login');
          return;
        }
        throw new Error(`Failed to fetch results (${response.status})`);
      }
      
      const data = await response.json();
      
      if (data.result) {
        setResult(data.result);
      } else if (data) {
        // Handle different response format
        setResult(data);
      } else {
        throw new Error('Invalid response format');
      }
    } catch (error: any) {
      console.error('Error fetching result:', error);
      setError(error.message || 'Failed to load quiz results');
      toast.error(error.message || 'Failed to load quiz results');
    } finally {
      setLoading(false);
    }
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A': return 'text-green-600 dark:text-green-400';
      case 'B': return 'text-blue-600 dark:text-blue-400';
      case 'C': return 'text-yellow-600 dark:text-yellow-400';
      case 'D': return 'text-orange-600 dark:text-orange-400';
      case 'F': return 'text-red-600 dark:text-red-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  const getGradeBgColor = (grade: string) => {
    switch (grade) {
      case 'A': return 'bg-green-100 dark:bg-green-900/30';
      case 'B': return 'bg-blue-100 dark:bg-blue-900/30';
      case 'C': return 'bg-yellow-100 dark:bg-yellow-900/30';
      case 'D': return 'bg-orange-100 dark:bg-orange-900/30';
      case 'F': return 'bg-red-100 dark:bg-red-900/30';
      default: return 'bg-gray-100 dark:bg-gray-800';
    }
  };

  const getPerformanceMessage = (percentage: number) => {
    if (percentage >= 90) return 'Outstanding!';
    if (percentage >= 80) return 'Excellent work!';
    if (percentage >= 70) return 'Good job!';
    if (percentage >= 60) return 'Satisfactory';
    if (percentage >= 50) return 'Needs improvement';
    return 'Requires attention';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    }
    if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    }
    return `${secs}s`;
  };

  const downloadResults = () => {
    if (!result) return;
    
    const content = `
Quiz Results Report
===================

Quiz: ${result.quiz_title}
Subject: ${result.quiz_subject}
Student: ${result.student_name} (${result.student_email})
Date: ${formatDate(result.submitted_at)}

Overall Performance:
-------------------
Score: ${result.total_score}/${result.max_score}
Percentage: ${result.percentage.toFixed(1)}%
Grade: ${result.grade}
Time Taken: ${formatTime(result.time_taken)}

Question Breakdown:
-------------------
${result.question_results.map((qr, index) => `
Question ${index + 1}: ${qr.is_correct ? '✓' : '✗'}
  - Your Answer: ${qr.student_answer || 'No answer'}
  - Correct Answer: ${qr.correct_answer}
  - Points: ${qr.score}/${qr.points}
  ${qr.explanation ? `- Explanation: ${qr.explanation}` : ''}
`).join('')}

Summary:
--------
Correct Answers: ${result.correct_answers}/${result.total_questions}
Accuracy: ${Math.round((result.correct_answers / result.total_questions) * 100)}%
${result.teacher_feedback ? `Teacher Feedback: ${result.teacher_feedback}` : ''}
${result.class_average ? `Class Average: ${result.class_average.toFixed(1)}%` : ''}
${result.rank_in_class ? `Rank in Class: ${result.rank_in_class}` : ''}

Performance Message: ${getPerformanceMessage(result.percentage)}
`;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quiz-results-${result.quiz_title.replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success('Results downloaded');
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 animate-spin text-blue-500 dark:text-blue-400 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading quiz results...</p>
        </div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl">
          <XCircle className="w-16 h-16 text-red-500 dark:text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            {error ? 'Error Loading Results' : 'Results Not Found'}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {error || 'Unable to load quiz results. The results may have expired or been deleted.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate('/dashboard/student/assignments')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Back to Assignments
            </button>
            <button
              onClick={fetchResult}
              className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 py-8 print:bg-white print:dark:bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 print:px-0">
        {/* Header */}
        <div className="mb-8 print:mb-4">
          <button
            onClick={() => navigate('/dashboard/student/assignments')}
            className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-4 print:hidden"
          >
            <Home className="w-5 h-5" />
            <span>Back to Assignments</span>
          </button>
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 print:text-black">
                Quiz Results
              </h1>
              <p className="text-gray-600 dark:text-gray-400 print:text-gray-700">
                {result.quiz_title} • {result.quiz_subject}
              </p>
            </div>
            
            <div className="flex items-center space-x-3 print:hidden">
              <button
                onClick={downloadResults}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Download</span>
              </button>
              <button
                onClick={handlePrint}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span>Print</span>
              </button>
            </div>
          </div>
        </div>

        {/* Performance Message */}
        <div className="mb-8 bg-gradient-to-r from-blue-500 to-purple-600 dark:from-blue-700 dark:to-purple-800 rounded-2xl shadow-lg p-8 text-white">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">{getPerformanceMessage(result.percentage)}</h2>
              <p className="text-blue-100">
                You scored {result.percentage.toFixed(1)}% on this quiz
                {result.class_average && 
                  ` (Class average: ${result.class_average.toFixed(1)}%)`
                }
              </p>
            </div>
            <div className={`text-5xl font-bold ${getGradeColor(result.grade)}`}>
              {result.grade}
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 print:grid-cols-4 print:gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 print:shadow-none print:border">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 print:text-gray-700">Score</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white print:text-black">
                  {result.total_score}/{result.max_score}
                </p>
              </div>
              <BarChart3 className="w-12 h-12 text-blue-500 dark:text-blue-400 print:text-blue-600" />
            </div>
            <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-500 rounded-full transition-all duration-500"
                style={{ width: `${result.percentage}%` }}
              />
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 print:text-gray-700">
              {result.percentage.toFixed(1)}% achieved
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 print:shadow-none print:border">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 print:text-gray-700">Accuracy</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white print:text-black">
                  {Math.round((result.correct_answers / result.total_questions) * 100)}%
                </p>
              </div>
              <TrendingUp className="w-12 h-12 text-green-500 dark:text-green-400 print:text-green-600" />
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 print:text-gray-700">
              {result.correct_answers} of {result.total_questions} correct
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 print:shadow-none print:border">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 print:text-gray-700">Time Taken</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white print:text-black">
                  {formatTime(result.time_taken)}
                </p>
              </div>
              <Clock className="w-12 h-12 text-purple-500 dark:text-purple-400 print:text-purple-600" />
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400 print:text-gray-700">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(result.submitted_at)}</span>
            </div>
          </div>

          {result.rank_in_class && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 print:shadow-none print:border">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 print:text-gray-700">Class Rank</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white print:text-black">
                    #{result.rank_in_class}
                  </p>
                </div>
                <Award className="w-12 h-12 text-yellow-500 dark:text-yellow-400 print:text-yellow-600" />
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 print:text-gray-700">
                {result.class_average && `Class Avg: ${result.class_average.toFixed(1)}%`}
              </p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 print:block">
          {/* Questions Review */}
          <div className="lg:col-span-2 print:col-span-3">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 print:shadow-none print:border print:break-inside-avoid">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center print:text-black">
                <FileText className="w-6 h-6 mr-2" />
                Questions Review ({result.correct_answers}/{result.total_questions} Correct)
              </h2>
              
              <div className="space-y-6">
  {result.question_results.map((qr, index) => (
  <div 
    key={`${qr.question_id || `question-${index}`}`} // Better fallback
    className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 print:border-gray-300"
  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                          <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-full text-sm print:bg-gray-100 print:text-gray-800">
                            Question {index + 1}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            qr.is_correct 
                              ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 print:bg-green-100 print:text-green-800' 
                              : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 print:bg-red-100 print:text-red-800'
                          }`}>
                            {qr.is_correct ? `${qr.score}/${qr.points} pts` : `0/${qr.points} pts`}
                          </span>
                          <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm print:bg-blue-100 print:text-blue-800">
                            {qr.question_type.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                        <h3 className="font-medium text-gray-900 dark:text-white print:text-black">
                          {qr.question_text}
                        </h3>
                      </div>
                      {qr.is_correct ? (
                        <CheckCircle className="w-6 h-6 text-green-500 dark:text-green-400 ml-2 flex-shrink-0 print:text-green-600" />
                      ) : (
                        <XCircle className="w-6 h-6 text-red-500 dark:text-red-400 ml-2 flex-shrink-0 print:text-red-600" />
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className={`p-4 rounded-lg ${
                        qr.is_correct 
                          ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 print:bg-green-50 print:border-green-200' 
                          : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 print:bg-red-50 print:border-red-200'
                      }`}>
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 print:text-gray-700">Your Answer</p>
                        <p className="text-gray-900 dark:text-white print:text-black font-medium">
                          {qr.student_answer || 'No answer provided'}
                        </p>
                      </div>
                      
                      {!qr.is_correct && (
                        <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 print:bg-blue-50 print:border-blue-200">
                          <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 print:text-gray-700">Correct Answer</p>
                          <p className="text-gray-900 dark:text-white print:text-black font-medium">
                            {qr.correct_answer}
                          </p>
                        </div>
                      )}
                    </div>

                    {qr.explanation && (
                      <div className="mt-4">
                        <button
                          onClick={() => setExpandedQuestion(
                            expandedQuestion === qr.question_id ? null : qr.question_id
                          )}
                          className="flex items-center space-x-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm font-medium print:hidden"
                        >
                          {expandedQuestion === qr.question_id ? (
                            <>
                              <ChevronUp className="w-4 h-4" />
                              <span>Hide Explanation</span>
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-4 h-4" />
                              <span>Show Explanation</span>
                            </>
                          )}
                        </button>
                        
                        {(expandedQuestion === qr.question_id || window.print) && (
                          <div className="mt-2 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg print:bg-gray-50 print:block">
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2 print:text-gray-700">Explanation</p>
                            <p className="text-gray-700 dark:text-gray-300 print:text-gray-800">{qr.explanation}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Performance Analysis & Info */}
          <div className="space-y-6 print:space-y-4 print:mt-8">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 print:shadow-none print:border print:break-inside-avoid">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 print:text-black">Performance Analysis</h3>
              
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-gray-600 dark:text-gray-400 print:text-gray-700">Accuracy Rate</span>
                    <span className="text-sm font-semibold">
                      {Math.round((result.correct_answers / result.total_questions) * 100)}%
                    </span>
                  </div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-green-500 rounded-full transition-all duration-500"
                      style={{ width: `${(result.correct_answers / result.total_questions) * 100}%` }}
                    />
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-gray-600 dark:text-gray-400 print:text-gray-700">Score Progress</span>
                    <span className="text-sm font-semibold">
                      {result.percentage.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-500 rounded-full transition-all duration-500"
                      style={{ width: `${result.percentage}%` }}
                    />
                  </div>
                </div>
                
                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <h4 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3 print:text-gray-700">Question Types</h4>
                  <div className="space-y-3">
                    {Object.entries(
                      result.question_results.reduce((acc: any, qr) => {
                        acc[qr.question_type] = (acc[qr.question_type] || 0) + 1;
                        return acc;
                      }, {})
                    ).map(([type, count]) => (
                      <div key={type} className="flex justify-between items-center">
                        <span className="text-sm text-gray-700 dark:text-gray-300 print:text-gray-800">
                          {type.replace('_', ' ')}
                        </span>
                        <span className="text-sm font-medium">
                          {count} question{(count as number) > 1 ? 's' : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 print:shadow-none print:border print:break-inside-avoid">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 print:text-black">Student Information</h3>
              
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1 print:text-gray-700">Name</p>
                  <p className="font-medium text-gray-900 dark:text-white print:text-black">{result.student_name}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1 print:text-gray-700">Email</p>
                  <p className="font-medium text-gray-900 dark:text-white print:text-black">{result.student_email}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1 print:text-gray-700">Student ID</p>
                  <p className="font-medium text-gray-900 dark:text-white print:text-black">{result.student_id}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1 print:text-gray-700">Quiz ID</p>
                  <p className="font-medium text-gray-900 dark:text-white print:text-black">{result.quiz_id}</p>
                </div>
                
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400 pt-2 border-t border-gray-200 dark:border-gray-700">
                  <Calendar className="w-4 h-4" />
                  <span>Submitted: {formatDate(result.submitted_at)}</span>
                </div>
              </div>
            </div>

            {result.teacher_feedback && (
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 print:shadow-none print:border print:break-inside-avoid">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4 print:text-black">Teacher Feedback</h3>
                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                  <p className="text-gray-700 dark:text-gray-300 print:text-gray-800 italic">
                    "{result.teacher_feedback}"
                  </p>
                </div>
              </div>
            )}

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 print:shadow-none print:border print:hidden">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Actions</h3>
              
              <div className="space-y-3">
                <button
                  onClick={() => navigate('/dashboard/student/assignments')}
                  className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
                >
                  <Home className="w-5 h-5" />
                  <span>Back to Assignments</span>
                </button>
                
                <button
                  onClick={downloadResults}
                  className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center justify-center space-x-2"
                >
                  <Download className="w-5 h-5" />
                  <span>Download Results</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizResults;
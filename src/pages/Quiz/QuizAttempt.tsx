// src/pages/Quiz/QuizAttempt.tsx
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  ArrowLeft, 
  ArrowRight, 
  Flag, 
  BookOpen,
  AlertCircle,
  Loader2,
  Timer
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface Question {
  id: string;
  question_text: string;
  question_type: 'multiple_choice' | 'short_answer' | 'true_false' | 'numerical';
  options?: string[];
  points: number;
  difficulty: string;
  time_estimate: number;
  order_index: number;
}

interface QuizData {
  id: string;
  title: string;
  subject: string;
  description: string;
  time_limit: number;
  total_points: number;
  questions: Question[];
}

interface Answer {
  question_id: string;
  answer: string;
}

const QuizAttempt = () => {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();
  
  const [quiz, setQuiz] = useState<QuizData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [timeLeft, setTimeLeft] = useState(60 * 60); // 60 minutes default
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<number>>(new Set());
  const [studentInfo, setStudentInfo] = useState({
    student_id: '',
    student_email: '',
    student_name: ''
  });
  const [isStudentInfoReady, setIsStudentInfoReady] = useState(false);
  const hasFetchedRef = useRef(false);
  
  // Simplified student info extraction - get from localStorage instead of token
  useEffect(() => {
    console.log('🚀 QuizAttempt mounted with quizId:', quizId);
    
    // First check localStorage for user data
    const userDataStr = localStorage.getItem('user_data');
    
    if (userDataStr) {
      try {
        const userData = JSON.parse(userDataStr);
        console.log('📦 User data from localStorage:', userData);
        
        // Use data from localStorage
        const validInfo = {
          student_id: userData.id || `student_${Date.now()}`,
          student_email: userData.email || '',
          student_name: userData.fullName || userData.name || 'Student'
        };
        
        console.log('🔍 Student info extracted:', validInfo);
        
        if (!validInfo.student_email) {
          console.error('Student email not found in localStorage');
          toast.error('Student information missing. Please login again.');
          navigate('/login');
          return;
        }
        
        setStudentInfo(validInfo);
        setIsStudentInfoReady(true);
        
        // Now fetch the quiz
        fetchQuiz();
        
      } catch (error) {
        console.error('Error parsing localStorage user data:', error);
        toast.error('Failed to load student information');
        navigate('/login');
      }
    } else {
      // Try to get from token as fallback
      const token = localStorage.getItem('auth_token');
      if (!token) {
        console.error('No token found');
        toast.error('Authentication required');
        navigate('/login');
        return;
      }
      
      try {
        const parts = token.split('.');
        if (parts.length === 3) {
          const payload = JSON.parse(atob(parts[1]));
          console.log('🔍 Token payload:', payload);
          
          // Try different possible field names
          const studentEmail = payload.email || payload.student_email || payload.user_email || '';
          const studentName = payload.name || payload.student_name || payload.fullName || 'Student';
          const studentId = payload.user_id || payload.student_id || payload.id || `student_${Date.now()}`;
          
          const validInfo = {
            student_id: studentId,
            student_email: studentEmail,
            student_name: studentName
          };
          
          console.log('🔍 Student info from token (fallback):', validInfo);
          
          if (!validInfo.student_email) {
            console.error('Student email not found anywhere');
            toast.error('Student information missing. Please login again.');
            navigate('/login');
            return;
          }
          
          setStudentInfo(validInfo);
          setIsStudentInfoReady(true);
          fetchQuiz();
        }
      } catch (tokenError) {
        console.error('Error extracting student info from token:', tokenError);
        toast.error('Failed to load student information');
        navigate('/login');
      }
    }
  }, [quizId, navigate]);

  // Fetch quiz data after student info is ready
  const fetchQuiz = async () => {
    if (hasFetchedRef.current) {
      console.log('⚠️ Already fetched quiz data, skipping...');
      return;
    }
    
    hasFetchedRef.current = true;
    
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('auth_token');
      
      if (!token) {
        toast.error('Authentication required');
        navigate('/login');
        return;
      }
      
      console.log('📡 Fetching quiz for attempt:', quizId);
      
      const response = await fetch(`https://smartedubackend-1.onrender.com/api/student/quiz/attempt/${quizId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        }
      });
      
      console.log('Response status:', response.status);
      
      if (!response.ok) {
        if (response.status === 401) {
          toast.error('Session expired. Please login again.');
          navigate('/login');
          return;
        }
        if (response.status === 403) {
          toast.error('Only students can attempt quizzes');
          navigate('/dashboard/student/assignments');
          return;
        }
        if (response.status === 404) {
          toast.error('Quiz not found or not available for your class');
          navigate('/dashboard/student/assignments');
          return;
        }
        
        const errorText = await response.text();
        console.error('Error response:', errorText);
        throw new Error(`Failed to fetch quiz (${response.status}): ${errorText}`);
      }
      
      const data = await response.json();
      console.log('✅ Quiz data received:', data);
      
      if (data.success && data.quiz) {
  setQuiz(data.quiz);
  
  // Initialize answers array - make sure we're using the correct question IDs
  const initialAnswers: Answer[] = data.quiz.questions.map((q: any) => ({
    question_id: q.id,
    answer: ''
  }));
  
  console.log('📝 Initializing answers:', initialAnswers.map(a => ({
    question_id: a.question_id,
    has_id: !!a.question_id
  })));
  
  setAnswers(initialAnswers);
        
        // Set time limit
        if (data.quiz.time_limit) {
          setTimeLeft(data.quiz.time_limit * 60);
        }
        
        console.log('✅ Quiz loaded successfully:', {
          title: data.quiz.title,
          questions: data.quiz.questions.length,
          time_limit: data.quiz.time_limit
        });
        
        // Check for existing attempt now that quiz is loaded
        checkExistingAttempt();
        
      } else {
        throw new Error(data.error || 'Invalid quiz data received');
      }
      
    } catch (error: any) {
      console.error('❌ Error fetching quiz:', error);
      setError(error.message || 'Failed to load quiz');
      toast.error(error.message || 'Failed to load quiz');
    } finally {
      setLoading(false);
    }
  };

  // Check for existing attempt
  const checkExistingAttempt = async () => {
    if (!studentInfo.student_email || !studentInfo.student_id || !quizId) {
      console.warn('Student info or quiz ID not available for checking existing attempt');
      return;
    }

    try {
      const token = localStorage.getItem('auth_token');
      if (!token) return;
      
      const response = await fetch(
        `https://smartedubackend-1.onrender.com/api/student/quiz/resume/${quizId}`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            student_email: studentInfo.student_email,
            student_id: studentInfo.student_id
          })
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        if (data.attempt && data.attempt.answers && data.attempt.answers.length > 0) {
          const shouldResume = window.confirm(
            'You have an existing attempt. Would you like to resume?'
          );
          
          if (shouldResume) {
            // Merge existing answers with current structure
            const mergedAnswers = answers.map(answer => {
              const existing = data.attempt.answers.find((a: Answer) => 
                a.question_id === answer.question_id
              );
              return existing || answer;
            });
            
            setAnswers(mergedAnswers);
            setCurrentQuestion(data.attempt.current_question || 0);
            toast.success('Resumed previous attempt');
          }
        }
      }
    } catch (error) {
      console.error('Error checking existing attempt:', error);
    }
  };

  // Auto-save and timer
  useEffect(() => {
    if (!isStudentInfoReady || !quiz || answers.length === 0) {
      return;
    }

    // Auto-save every 30 seconds
    const autoSaveInterval = setInterval(() => {
      if (quiz && answers.length > 0 && isStudentInfoReady) {
        saveAttempt(false);
      }
    }, 30000);

    // Timer countdown
    const timerInterval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 0) {
          clearInterval(timerInterval);
          handleTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(autoSaveInterval);
      clearInterval(timerInterval);
    };
  }, [quiz, answers, isStudentInfoReady]);

  const saveAttempt = async (isFinal = false) => {
    if (!studentInfo.student_email || !studentInfo.student_id || !quizId) {
      console.warn('Cannot save attempt: required info missing');
      return null;
    }

    const token = localStorage.getItem('auth_token');
    let schoolId = '';
    
    if (token) {
      try {
        const parts = token.split('.');
        if (parts.length === 3) {
          const payload = JSON.parse(atob(parts[1]));
          schoolId = payload.school_id || payload.schoolId || '';
        }
      } catch (e) {
        console.error('Error decoding token:', e);
      }
    }

    try {
      const response = await fetch('https://smartedubackend-1.onrender.com/api/student/quiz/attempt', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          quiz_id: quizId,
          student_id: studentInfo.student_id,
          student_email: studentInfo.student_email,
          student_name: studentInfo.student_name,
          answers: answers,
          current_question: currentQuestion,
          time_spent: quiz ? (quiz.time_limit * 60) - timeLeft : 0,
          is_submitted: isFinal,
          school_id: schoolId
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to save attempt (${response.status})`);
      }
      
      const result = await response.json();
      
      if (!isFinal) {
        toast.success('Progress auto-saved');
      }
      
      return result;
      
    } catch (error: any) {
      console.error('Error saving attempt:', error);
      if (!isFinal) {
        toast.error(error.message || 'Failed to auto-save');
      }
      return null;
    }
  };

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers(prev => 
      prev.map(answer => 
        answer.question_id === questionId 
          ? { ...answer, answer: value }
          : answer
      )
    );
  };

  const handleNextQuestion = () => {
    if (currentQuestion < (quiz?.questions.length || 1) - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const handlePrevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const toggleFlagQuestion = (questionIndex: number) => {
    setFlaggedQuestions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(questionIndex)) {
        newSet.delete(questionIndex);
      } else {
        newSet.add(questionIndex);
      }
      return newSet;
    });
  };

  const handleTimeUp = () => {
    toast.error('Time is up! Submitting your quiz...');
    handleSubmit();
  };

  const handleSubmit = async () => {
    if (!isStudentInfoReady) {
      toast.error('Student information is still loading...');
      return;
    }
    
    if (!quiz) {
      toast.error('Quiz data not loaded');
      return;
    }

    const token = localStorage.getItem('auth_token');
    let schoolId = '';
    
    if (token) {
      try {
        const parts = token.split('.');
        if (parts.length === 3) {
          const payload = JSON.parse(atob(parts[1]));
          schoolId = payload.school_id || payload.schoolId || '';
        }
      } catch (e) {
        console.error('Error decoding token:', e);
      }
    }

    if (!studentInfo.student_email || !studentInfo.student_id) {
      toast.error('Student information is required');
      return;
    }

    const unanswered = answers.filter(a => !a.answer.trim()).length;
    
    if (unanswered > 0) {
      const confirm = window.confirm(
        `You have ${unanswered} unanswered questions. Are you sure you want to submit?`
      );
      if (!confirm) return;
    }

    try {
      setSubmitting(true);
      
      const submitData = {
        quiz_id: quizId,
        student_id: studentInfo.student_id,
        student_email: studentInfo.student_email,
        student_name: studentInfo.student_name,
        answers: answers,
        time_taken: quiz.time_limit * 60 - timeLeft,
        school_id: schoolId
      };
      
      console.log('📤 Submitting quiz data:', submitData);
      
      const response = await fetch('https://smartedubackend-1.onrender.com/api/student/quiz/submit', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData)
      });

      const responseText = await response.text();
      console.log('Submit response:', responseText);
      
      let resultData;
      try {
        resultData = JSON.parse(responseText);
      } catch (e) {
        console.error('Failed to parse response:', e);
        throw new Error('Invalid response from server');
      }

      if (!response.ok) {
        throw new Error(resultData.error || resultData.message || 'Failed to submit quiz');
      }

      if (resultData.success && resultData.result) {
        console.log('✅ Quiz submitted successfully:', resultData);
        toast.success('Quiz submitted successfully!');
        navigate(`/quiz/results/${resultData.result.id}`, {
          state: { result: resultData.result }
        });
      } else {
        throw new Error(resultData.error || 'Invalid response from server');
      }
      
    } catch (error: any) {
      console.error('❌ Error submitting quiz:', error);
      toast.error(error.message || 'Failed to submit quiz');
    } finally {
      setSubmitting(false);
    }
  };

  // Cleanup effect
  useEffect(() => {
    return () => {
      console.log('🧹 QuizAttempt cleanup');
      // Reset states when component unmounts
      setQuiz(null);
      setAnswers([]);
      setCurrentQuestion(0);
      setFlaggedQuestions(new Set());
      setIsStudentInfoReady(false);
      hasFetchedRef.current = false;
    };
  }, []);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  // Loading state
  if (loading || !isStudentInfoReady) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">
            {!isStudentInfoReady ? 'Loading student information...' : 'Loading quiz...'}
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Error Loading Quiz</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 mr-2"
          >
            Retry
          </button>
          <button
            onClick={() => navigate('/dashboard/student/assignments')}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600"
          >
            Back to Assignments
          </button>
        </div>
      </div>
    );
  }

  // No quiz data
  if (!quiz) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Quiz Not Found</h2>
          <p className="text-gray-600 dark:text-gray-400">The quiz you're trying to access is not available.</p>
          <button
            onClick={() => navigate('/dashboard/student/assignments')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Assignments
          </button>
        </div>
      </div>
    );
  }

  const currentQ = quiz.questions[currentQuestion];
  const currentAnswer = answers.find(a => a.question_id === currentQ.id);
  const answeredCount = answers.filter(a => a.answer.trim()).length;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-4 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{quiz.title}</h1>
              <p className="text-gray-600 dark:text-gray-400">{quiz.subject}</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-red-50 dark:bg-red-900/20 px-4 py-2 rounded-lg">
                <Timer className="w-5 h-5 text-red-600 dark:text-red-400" />
                <span className="text-xl font-bold text-red-600 dark:text-red-400">
                  {formatTime(timeLeft)}
                </span>
              </div>
              
              <button
                onClick={() => navigate('/dashboard/student/assignments')}
                className="flex items-center space-x-2 px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Exit</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Questions Navigator */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 sticky top-8">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Questions</h3>
              <div className="grid grid-cols-5 lg:grid-cols-3 gap-2">
                {quiz.questions.map((question, index) => {
                  const isAnswered = answers[index]?.answer?.trim() !== '';
                  const isFlagged = flaggedQuestions.has(index);
                  const isCurrent = currentQuestion === index;
                  
                  return (
                    <button
                      key={question.id}
                      onClick={() => setCurrentQuestion(index)}
                      className={`
                        relative p-3 rounded-lg border text-center transition-colors
                        ${isCurrent 
                          ? 'bg-blue-100 dark:bg-blue-900 border-blue-300 dark:border-blue-700' 
                          : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                        }
                        ${isAnswered 
                          ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
                          : ''
                        }
                      `}
                    >
                      <span className="font-medium">{index + 1}</span>
                      {isFlagged && (
                        <Flag className="absolute -top-1 -right-1 w-4 h-4 text-red-500" />
                      )}
                    </button>
                  );
                })}
              </div>
              
              <div className="mt-6 space-y-3">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 rounded bg-green-100 dark:bg-green-900 border border-green-300 dark:border-green-700"></div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">Answered</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 rounded bg-red-100 dark:bg-red-900 border border-red-300 dark:border-red-700"></div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">Flagged</span>
                </div>
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Student: <span className="font-semibold">{studentInfo.student_name}</span>
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Email: <span className="font-semibold">{studentInfo.student_email}</span>
                </p>
                <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
                  Progress: {answeredCount}/{quiz.questions.length}
                </div>
              </div>
            </div>
          </div>

          {/* Question Area */}
          <div className="lg:col-span-3">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8">
              {/* Question Header */}
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm">
                      Question {currentQuestion + 1} of {quiz.questions.length}
                    </span>
                    <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-full text-sm">
                      {currentQ.points} point{currentQ.points !== 1 ? 's' : ''}
                    </span>
                    <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded-full text-sm">
                      {currentQ.difficulty}
                    </span>
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    {currentQ.question_text}
                  </h2>
                </div>
                
                <button
                  onClick={() => toggleFlagQuestion(currentQuestion)}
                  className={`p-2 rounded-lg transition-colors ${
                    flaggedQuestions.has(currentQuestion)
                      ? 'bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-800'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                  title={flaggedQuestions.has(currentQuestion) ? "Unflag question" : "Flag question"}
                >
                  <Flag className="w-5 h-5" />
                </button>
              </div>

              {/* Answer Area */}
              <div className="mb-8">
                {currentQ.question_type === 'multiple_choice' && (
                  <div className="space-y-3">
                    {currentQ.options?.map((option, index) => (
                      <label
                        key={index}
                        className={`
                          flex items-center p-4 rounded-lg border cursor-pointer transition-colors
                          ${currentAnswer?.answer === option
                            ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700'
                            : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                          }
                        `}
                      >
                        <input
                          type="radio"
                          name={`question-${currentQ.id}`}
                          value={option}
                          checked={currentAnswer?.answer === option}
                          onChange={(e) => handleAnswerChange(currentQ.id, e.target.value)}
                          className="mr-3 h-5 w-5 text-blue-600 dark:text-blue-400"
                        />
                        <span className="text-gray-900 dark:text-white">{option}</span>
                      </label>
                    ))}
                  </div>
                )}

                {currentQ.question_type === 'true_false' && (
                  <div className="grid grid-cols-2 gap-4">
                    {['True', 'False'].map((option) => (
                      <label
                        key={option}
                        className={`
                          flex items-center justify-center p-4 rounded-lg border cursor-pointer transition-colors
                          ${currentAnswer?.answer === option
                            ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700'
                            : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                          }
                        `}
                      >
                        <input
                          type="radio"
                          name={`question-${currentQ.id}`}
                          value={option}
                          checked={currentAnswer?.answer === option}
                          onChange={(e) => handleAnswerChange(currentQ.id, e.target.value)}
                          className="mr-3 h-5 w-5 text-blue-600 dark:text-blue-400"
                        />
                        <span className="text-lg font-medium text-gray-900 dark:text-white">{option}</span>
                      </label>
                    ))}
                  </div>
                )}

                {(currentQ.question_type === 'short_answer' || currentQ.question_type === 'numerical') && (
                  <div>
                    <textarea
                      value={currentAnswer?.answer || ''}
                      onChange={(e) => handleAnswerChange(currentQ.id, e.target.value)}
                      className="w-full h-32 p-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder={`Enter your ${currentQ.question_type === 'numerical' ? 'numerical' : ''} answer here...`}
                    />
                    {currentQ.question_type === 'numerical' && (
                      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        Enter a numerical value only
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Navigation */}
              <div className="flex justify-between items-center pt-6 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={handlePrevQuestion}
                  disabled={currentQuestion === 0}
                  className="flex items-center space-x-2 px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span>Previous</span>
                </button>
                
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {answeredCount} of {quiz.questions.length} answered
                  </span>
                  
                  {currentQuestion < quiz.questions.length - 1 ? (
                    <button
                      onClick={handleNextQuestion}
                      className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <span>Next Question</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmit}
                      disabled={submitting}
                      className="flex items-center space-x-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-5 h-5" />
                          <span>Submit Quiz</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
            
            {/* Instructions */}
            <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
              <h3 className="font-semibold text-blue-900 dark:text-blue-200 mb-2 flex items-center">
                <BookOpen className="w-5 h-5 mr-2" />
                Instructions
              </h3>
              <ul className="text-blue-800 dark:text-blue-300 space-y-1">
                <li>• Answer all questions before submitting</li>
                <li>• Use the flag button to mark questions for review</li>
                <li>• Your progress is auto-saved every 30 seconds</li>
                <li>• Time will continue counting down even if you leave the page</li>
                <li>• Once submitted, you cannot change your answers</li>
                <li>• Click on question numbers to navigate between questions</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizAttempt;
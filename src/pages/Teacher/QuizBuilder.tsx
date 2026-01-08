// src/components/QuizBuilder.tsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { 
  Plus, Brain, Edit, Trash2, Type, FileText, 
  XCircle, Zap, Target, Filter, Search, Download, Upload,
  CheckCircle, X, HelpCircle, BarChart3, Clock, Users,
  Hash, Eye, Save, ArrowUpDown
} from 'lucide-react';

// Types
interface Question {
  id: string;
  question_text: string;
  question_type: 'multiple_choice' | 'short_answer' | 'numerical' | 'true_false';
  subject: string;
  topic: string;
  class?: string;
  options?: string[];
  correct_answer: string;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
  time_estimate: number;
  tags: string[];
  is_reusable: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

interface Quiz {
  id: string;
  title: string;
  subject: string;
  description: string;
  class: string;
  questions: Question[];
  total_points: number;
  time_limit: number;
  status: 'draft' | 'published' | 'archived';
  teacher_id: string;
  created_at: string;
  updated_at: string;
}

interface QuizBuilderFilters {
  subject: string;
  topic: string;
  difficulty: string;
  question_type: string;
  search: string;
  class: string;
}

const QuizBuilder: React.FC = () => {
  // Auth context
  const { user, token } = useAuth();
  const schoolId = user?.schoolId;
  
  // State
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedQuestions, setSelectedQuestions] = useState<Question[]>([]);
  const [showQuestionBuilder, setShowQuestionBuilder] = useState(false);
  const [showQuizBuilder, setShowQuizBuilder] = useState(false);
  const [activeTab, setActiveTab] = useState<'questions' | 'quizzes'>('questions');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // Filters
  const [filters, setFilters] = useState<QuizBuilderFilters>({
    subject: '',
    topic: '',
    difficulty: '',
    question_type: '',
    search: '',
    class: ''
  });
  
  // New question/quiz form data
  const [newQuestion, setNewQuestion] = useState<Partial<Question>>({
    question_type: 'multiple_choice',
    subject: '',
    topic: '',
    difficulty: 'medium',
    points: 5,
    time_estimate: 2,
    tags: [],
    class: '',
    options: ['', '', '', '']
  });
  
  const [newQuiz, setNewQuiz] = useState<Partial<Quiz>>({
    title: '',
    subject: '',
    description: '',
    class: '',
    time_limit: 60,
    status: 'draft',
    questions: []
  });

  // Available filters
  const [availableFilters, setAvailableFilters] = useState({
    subjects: [] as string[],
    topics: [] as string[],
    difficulties: ['easy', 'medium', 'hard'],
    question_types: ['multiple_choice', 'short_answer', 'numerical', 'true_false'],
    classes: Array.from({length: 12}, (_, i) => `${i + 1}`)
  });

  // Statistics
  const [statistics, setStatistics] = useState({
    total_quizzes: 0,
    total_questions_bank: 0,
    easy_questions: 0,
    medium_questions: 0,
    hard_questions: 0,
    total_points: 0,
    subjects_count: 0,
    topics_count: 0
  });

  // Fetch data on component mount
  useEffect(() => {
    if (schoolId) {
      fetchData();
    }
  }, [schoolId]);

  // Fetch data when filters change
  useEffect(() => {
    if (activeTab === 'questions' && schoolId) {
      fetchQuestions();
    }
  }, [filters, activeTab, schoolId]);
// Add this useEffect after your other useEffect hooks
useEffect(() => {
  const fetchQuizBuilderQuestions = async () => {
    if (showQuizBuilder && newQuiz.class && newQuiz.subject) {
      await fetchQuestions(true);
    }
  };
  
  if (showQuizBuilder) {
    fetchQuizBuilderQuestions();
  }
}, [showQuizBuilder, newQuiz.class, newQuiz.subject]);

// Also update your existing useEffect for filters to handle both cases
useEffect(() => {
  if (schoolId) {
    if (activeTab === 'questions' && !showQuizBuilder) {
      fetchQuestions(false);
    }
  }
}, [filters, activeTab, schoolId, showQuizBuilder]);
  // In QuizBuilder.tsx, update the fetch functions:

const fetchQuestions = async (forQuizBuilder = false) => {
  try {
    if (!schoolId) {
      console.error('No schoolId found in auth context');
      setQuestions([]);
      return;
    }

    const params = new URLSearchParams();
    
    // For quiz builder, use newQuiz filters
    if (forQuizBuilder) {
      if (newQuiz.subject) params.append('subject', newQuiz.subject);
      if (filters.topic) params.append('topic', filters.topic);
      if (filters.difficulty) params.append('difficulty', filters.difficulty);
      if (filters.question_type) params.append('question_type', filters.question_type);
      if (newQuiz.class) params.append('class', newQuiz.class);
    } 
    // For question bank, use regular filters
    else {
      if (filters.subject) params.append('subject', filters.subject);
      if (filters.topic) params.append('topic', filters.topic);
      if (filters.difficulty) params.append('difficulty', filters.difficulty);
      if (filters.question_type) params.append('question_type', filters.question_type);
      if (filters.search) params.append('search', filters.search);
      if (filters.class) params.append('class', filters.class);
    }
    
    // Add school_id to the query parameters
    if (schoolId) {
      params.append('school_id', schoolId);
    }
    
    console.log('Fetching questions with params:', params.toString());

    const res = await fetch(`https://smartedubackend-1.onrender.com/api/question-bank?${params}`, {
      headers: {
        'Authorization': token ? `Bearer ${token}` : '',
        'Content-Type': 'application/json'
      }
    });
    
    if (!res.ok) {
      const errorText = await res.text();
      console.error('API Error Response:', errorText);
      
      if (res.status === 400) {
        throw new Error(`Bad Request: ${errorText}`);
      } else if (res.status === 401) {
        throw new Error('Authentication failed. Please log in again.');
      } else {
        throw new Error(`Failed to fetch questions: ${res.status} ${res.statusText}`);
      }
    }
    
    const data = await res.json();
    console.log('Fetched questions:', data.questions?.length || 0);
    setQuestions(data.questions || []);
  } catch (error) {
    console.error('Error fetching questions:', error);
    alert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};
const fetchQuizzes = async () => {
  try {
    if (!schoolId) {
      console.error('No schoolId found in auth context');
      setQuizzes([]);
      return;
    }

    const params = new URLSearchParams();
    // Add school_id to the query parameters
    if (schoolId) {
      params.append('school_id', schoolId);
    }
    
    console.log('Fetching quizzes with params:', params.toString());
    console.log('Using token for quizzes:', token ? 'Yes' : 'No');

    const res = await fetch(`https://smartedubackend-1.onrender.com/api/quizzes?${params}`, {
      headers: {
        'Authorization': token ? `Bearer ${token}` : '',
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Quizzes fetch response status:', res.status);
    
    if (!res.ok) {
      const errorText = await res.text();
      console.error('API Error Response:', errorText);
      
      if (res.status === 401) {
        console.error('Authentication failed for quizzes fetch');
        setQuizzes([]);
        return;
      }
      
      throw new Error(`Failed to fetch quizzes: ${res.status} ${res.statusText}`);
    }
    
    const data = await res.json();
    console.log('Fetched quizzes:', data.quizzes?.length || 0);
    setQuizzes(data.quizzes || []);
  } catch (error) {
    console.error('Error fetching quizzes:', error);
    setQuizzes([]);
    // Don't alert here to avoid spamming user
  }
};
const fetchData = async () => {
  if (!schoolId) {
    console.error('Cannot fetch data: schoolId is missing');
    setLoading(false);
    return;
  }

  try {
    setLoading(true);
    console.log('Fetching data for school:', schoolId);
    
    // Fetch questions first
    await fetchQuestions(false);
    
    // Fetch quizzes
    await fetchQuizzes();
    
    // Fetch filter options
    console.log('Fetching filters from API...');
    const filtersRes = await fetch(`https://smartedubackend-1.onrender.com/api/question-bank/filters?school_id=${schoolId}`, {
      headers: {
        'Authorization': token ? `Bearer ${token}` : '',
        'Content-Type': 'application/json'
      }
    });
    
    if (filtersRes.ok) {
      const data = await filtersRes.json();
      console.log('Fetched filters from API:', data);
      
      // Debug: Check what's in the response
      if (Object.keys(data).length === 0) {
        console.warn('Filters API returned empty object');
        
        // Try to get subjects and topics from existing questions
        const subjectsFromQuestions = [...new Set(questions.map(q => q.subject).filter(Boolean))];
        const topicsFromQuestions = [...new Set(questions.map(q => q.topic).filter(Boolean))];
        
        setAvailableFilters({
          subjects: subjectsFromQuestions,
          topics: topicsFromQuestions,
          difficulties: ['easy', 'medium', 'hard'],
          question_types: ['multiple_choice', 'short_answer', 'numerical', 'true_false'],
          classes: Array.from({length: 12}, (_, i) => `${i + 1}`)
        });
      } else {
        setAvailableFilters({
          subjects: data.subjects || [],
          topics: data.topics || [],
          difficulties: data.difficulties || ['easy', 'medium', 'hard'],
          question_types: data.question_types || ['multiple_choice', 'short_answer', 'numerical', 'true_false'],
          classes: data.classes && data.classes.length > 0 ? data.classes : Array.from({length: 12}, (_, i) => `${i + 1}`)
        });
      }
    } else {
      console.log('Filters API failed, using default filters');
      // Get subjects and topics from existing questions
      const subjectsFromQuestions = [...new Set(questions.map(q => q.subject).filter(Boolean))];
      const topicsFromQuestions = [...new Set(questions.map(q => q.topic).filter(Boolean))];
      
      setAvailableFilters({
        subjects: subjectsFromQuestions,
        topics: topicsFromQuestions,
        difficulties: ['easy', 'medium', 'hard'],
        question_types: ['multiple_choice', 'short_answer', 'numerical', 'true_false'],
        classes: Array.from({length: 12}, (_, i) => `${i + 1}`)
      });
    }
    
  } catch (error) {
    console.error('Error fetching data:', error);
    // Set default filters on error, but try to use existing questions
    const subjectsFromQuestions = [...new Set(questions.map(q => q.subject).filter(Boolean))];
    const topicsFromQuestions = [...new Set(questions.map(q => q.topic).filter(Boolean))];
    
    setAvailableFilters({
      subjects: subjectsFromQuestions,
      topics: topicsFromQuestions,
      difficulties: ['easy', 'medium', 'hard'],
      question_types: ['multiple_choice', 'short_answer', 'numerical', 'true_false'],
      classes: Array.from({length: 12}, (_, i) => `${i + 1}`)
    });
  } finally {
    setLoading(false);
  }
};

  // Helper functions
  const getQuestionTypeIcon = (type: string) => {
    switch (type) {
      case 'multiple_choice': return <Type className="w-4 h-4" />;
      case 'short_answer': return <FileText className="w-4 h-4" />;
      case 'numerical': return <Hash className="w-4 h-4" />;
      case 'true_false': return <CheckCircle className="w-4 h-4" />;
      default: return <HelpCircle className="w-4 h-4" />;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'hard': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
      case 'published': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'archived': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  // Question selection handlers
  const handleSelectQuestion = (question: Question) => {
    if (selectedQuestions.some(q => q.id === question.id)) {
      setSelectedQuestions(selectedQuestions.filter(q => q.id !== question.id));
    } else {
      setSelectedQuestions([...selectedQuestions, question]);
    }
  };

  const handleSelectAll = () => {
    if (selectedQuestions.length === questions.length) {
      setSelectedQuestions([]);
    } else {
      setSelectedQuestions([...questions]);
    }
  };

  // Add question to bank
  const handleAddQuestion = async () => {
    if (!newQuestion.question_text || !newQuestion.correct_answer || !newQuestion.subject || !newQuestion.topic || !newQuestion.class) {
      alert('Please fill in all required fields including class');
      return;
    }

    if (!schoolId || !token) {
      alert('Authentication required');
      return;
    }

    try {
      setSaving(true);
      
      // Prepare the question data for the API
      const questionData = {
        question_text: newQuestion.question_text || '',
        question_type: newQuestion.question_type || 'multiple_choice',
        subject: newQuestion.subject || '',
        topic: newQuestion.topic || '',
        correct_answer: newQuestion.correct_answer || '',
        explanation: newQuestion.explanation || '',
        points: newQuestion.points || 5,
        difficulty: newQuestion.difficulty || 'medium',
        time_estimate: newQuestion.time_estimate || 2,
        class: newQuestion.class || '',
        tags: newQuestion.tags || [],
        school_id: schoolId,
        options: newQuestion.question_type === 'multiple_choice' ? newQuestion.options : undefined
      };

      const res = await fetch('https://smartedubackend-1.onrender.com/api/question-bank', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(questionData)
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`HTTP error! status: ${res.status}, response: ${text}`);
      }

      const data = await res.json();
      setQuestions([data.question, ...questions]);
      setShowQuestionBuilder(false);
      setNewQuestion({
        question_type: 'multiple_choice',
        subject: '',
        topic: '',
        difficulty: 'medium',
        points: 5,
        time_estimate: 2,
        class: '',
        tags: [],
        options: ['', '', '', '']
      });
      
      alert('Question added successfully!');
      fetchQuestions(); // Refresh questions
      
    } catch (error) {
      console.error('Error adding question:', error);
      alert(`Failed to add question: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setSaving(false);
    }
  };
// Add this function to calculate statistics
const calculateStatistics = () => {
  const totalQuestions = questions.length;
  const easyQuestions = questions.filter(q => q.difficulty === 'easy').length;
  const mediumQuestions = questions.filter(q => q.difficulty === 'medium').length;
  const hardQuestions = questions.filter(q => q.difficulty === 'hard').length;
  const totalPoints = questions.reduce((sum, q) => sum + q.points, 0);
  
  // Get unique subjects and topics
  const subjects = [...new Set(questions.map(q => q.subject))];
  const topics = [...new Set(questions.map(q => q.topic))];
  
  setStatistics({
    total_quizzes: quizzes.length,
    total_questions_bank: totalQuestions,
    easy_questions: easyQuestions,
    medium_questions: mediumQuestions,
    hard_questions: hardQuestions,
    total_points: totalPoints,
    subjects_count: subjects.length,
    topics_count: topics.length
  });
};

// Call calculateStatistics whenever questions or quizzes change
useEffect(() => {
  if (questions.length > 0 || quizzes.length > 0) {
    calculateStatistics();
  }
}, [questions, quizzes]);
const handleCreateQuiz = async () => {
  if (!newQuiz.title || !newQuiz.subject || !newQuiz.class || selectedQuestions.length === 0) {
    alert('Please provide quiz title, subject, class, and select at least one question');
    return;
  }

  if (!schoolId || !token) {
    alert('Authentication required. Please log in again.');
    return;
  }

  try {
    setSaving(true);
    const quizData = {
  title: newQuiz.title,
  subject: newQuiz.subject,
  description: newQuiz.description || '',
  class: newQuiz.class,
  time_limit: newQuiz.time_limit || 60,
  status: newQuiz.status || 'draft',
  school_id: schoolId,
  teacher_id: user?.id || user?.userId,  // Add this line
  questions: selectedQuestions.map(q => ({ question_bank_id: q.id }))
};

    console.log('Creating quiz with data:', quizData);
    console.log('Using token:', token ? 'Token exists' : 'No token');

    const res = await fetch('https://smartedubackend-1.onrender.com/api/quizzes', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(quizData)
    });

    console.log('Quiz creation response status:', res.status);

    if (!res.ok) {
      const text = await res.text();
      console.error('Quiz creation error response:', text);
      
      if (res.status === 401) {
        alert('Session expired. Please log in again.');
        // You might want to redirect to login or refresh token here
        return;
      }
      
      throw new Error(`HTTP error! status: ${res.status}, response: ${text}`);
    }

    const data = await res.json();
    console.log('Quiz created successfully:', data);
    
    setQuizzes([data.quiz, ...quizzes]);
    setShowQuizBuilder(false);
    setSelectedQuestions([]);
    setNewQuiz({
      title: '',
      subject: '',
      description: '',
      class: '',
      time_limit: 60,
      status: 'draft',
      questions: []
    });
    
    // Reset filters
    setFilters({
      subject: '',
      topic: '',
      difficulty: '',
      question_type: '',
      search: '',
      class: ''
    });
    
    // Update statistics and refresh data
    fetchData();
    
    alert('Quiz created successfully!');
    
  } catch (error) {
    console.error('Error creating quiz:', error);
    alert(`Failed to create quiz: ${error instanceof Error ? error.message : 'Unknown error'}`);
  } finally {
    setSaving(false);
  }
};
  // Delete quiz
  const handleDeleteQuiz = async (quizId: string) => {
    if (!confirm('Are you sure you want to delete this quiz?')) return;

    if (!token) {
      alert('Authentication required');
      return;
    }

    try {
      const res = await fetch(`https://smartedubackend-1.onrender.com/api/quizzes/${quizId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (res.ok) {
        setQuizzes(quizzes.filter(q => q.id !== quizId));
        fetchData(); // Update statistics
      } else {
        const error = await res.json();
        alert(error.error || 'Failed to delete quiz');
      }
    } catch (error) {
      console.error('Error deleting quiz:', error);
      alert('Failed to delete quiz');
    }
  };

  // Publish quiz
  const handlePublishQuiz = async (quizId: string) => {
    if (!token) {
      alert('Authentication required');
      return;
    }

    try {
      const res = await fetch(`https://smartedubackend-1.onrender.com/api/quiz/publish/${quizId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (res.ok) {
        fetchQuizzes(); // Refresh quizzes
        alert('Quiz published successfully!');
      } else {
        const error = await res.json();
        alert(error.error || 'Failed to publish quiz');
      }
    } catch (error) {
      console.error('Error publishing quiz:', error);
      alert('Failed to publish quiz');
    }
  };

  // Export/Import
  const handleExportQuestions = async () => {
    if (!schoolId || !token) return;
    
    try {
      const res = await fetch(`https://smartedubackend-1.onrender.com/api/question-bank/export?school_id=${schoolId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `question-bank-${schoolId}-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Error exporting questions:', error);
    }
  };

  const handleImportQuestions = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !token) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const content = e.target?.result as string;
        
        const formData = new FormData();
        formData.append('file', file);
        formData.append('school_id', schoolId || '');

        const res = await fetch('https://smartedubackend-1.onrender.com/api/question-bank/import', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData
        });
        
        if (res.ok) {
          const result = await res.json();
          alert(`Imported ${result.summary.added} questions successfully!`);
          fetchQuestions(); // Refresh questions
        } else {
          const error = await res.json();
          alert(error.error || 'Failed to import questions');
        }
      } catch (error) {
        console.error('Error importing questions:', error);
        alert('Failed to import questions');
      }
    };
    reader.readAsText(file);
  };

  // Generate AI suggestions (mock)
  const generateAISuggestions = () => {
    alert('AI suggestion feature would be implemented here with actual AI integration');
  };

  if (!schoolId) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="text-center py-8">
          <HelpCircle className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">School ID Required</h3>
          <p className="text-gray-600 dark:text-gray-400">Please log in with a school account to access the quiz builder.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Quiz & Assessment Builder</h3>
            <p className="text-gray-600 dark:text-gray-400">Create interactive assessments with AI support</p>
            <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              School: {schoolId} {user?.schoolName ? `(${user.schoolName})` : ''}
            </div>
          </div>
          <div className="flex gap-2">
            
            <button 
  onClick={async () => {
    setShowQuizBuilder(true);
    // Reset quiz form
    setNewQuiz({
      title: '',
      subject: '',
      description: '',
      class: '',
      time_limit: 60,
      status: 'draft',
      questions: []
    });
    // Reset selected questions
    setSelectedQuestions([]);
    // Reset filters for quiz builder
    setFilters({
      subject: '',
      topic: '',
      difficulty: '',
      question_type: '',
      search: '',
      class: ''
    });
  }}
  className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg flex items-center gap-2 hover:opacity-90 transition-opacity"
>
  <Plus className="w-4 h-4" />
  New Quiz
</button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('questions')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'questions'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            Questions Bank
            <span className="ml-2 px-2 py-1 rounded-full text-xs bg-white/20">
              {statistics.total_questions_bank}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('quizzes')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'quizzes'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            My Quizzes
            <span className="ml-2 px-2 py-1 rounded-full text-xs bg-white/20">
              {statistics.total_quizzes}
            </span>
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-7 gap-4 mb-6">
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-1">
              {statistics.total_questions_bank}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Total Questions</div>
          </div>
          <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">
              {statistics.easy_questions}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Easy</div>
          </div>
          <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4">
            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400 mb-1">
              {statistics.medium_questions}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Medium</div>
          </div>
          <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4">
            <div className="text-2xl font-bold text-red-600 dark:text-red-400 mb-1">
              {statistics.hard_questions}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Hard</div>
          </div>
          <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400 mb-1">
              {statistics.total_points}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Total Points</div>
          </div>
          <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-lg p-4">
            <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mb-1">
              {statistics.subjects_count}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Subjects</div>
          </div>
          <div className="bg-pink-50 dark:bg-pink-900/20 rounded-lg p-4">
            <div className="text-2xl font-bold text-pink-600 dark:text-pink-400 mb-1">
              {statistics.topics_count}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Topics</div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder={`Search ${activeTab === 'questions' ? 'questions' : 'quizzes'}...`}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              value={filters.search}
              onChange={(e) => setFilters({...filters, search: e.target.value})}
            />
          </div>
          
          {activeTab === 'questions' && (
            <div className="flex gap-2">
              <select
                className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={filters.subject}
                onChange={(e) => setFilters({...filters, subject: e.target.value})}
              >
                <option value="">All Subjects</option>
                {availableFilters.subjects.map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
              
              <select
                className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={filters.topic}
                onChange={(e) => setFilters({...filters, topic: e.target.value})}
              >
                <option value="">All Topics</option>
                {availableFilters.topics.map(topic => (
                  <option key={topic} value={topic}>{topic}</option>
                ))}
              </select>
              
              <select
                className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={filters.difficulty}
                onChange={(e) => setFilters({...filters, difficulty: e.target.value})}
              >
                <option value="">All Difficulties</option>
                {availableFilters.difficulties.map(diff => (
                  <option key={diff} value={diff}>
                    {diff.charAt(0).toUpperCase() + diff.slice(1)}
                  </option>
                ))}
              </select>

              <select
      className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      value={filters.class}
      onChange={(e) => setFilters({...filters, class: e.target.value})}
    >
      <option value="">All Classes</option>
      {availableFilters.classes && availableFilters.classes.length > 0 ? (
        availableFilters.classes.map(cls => (
          <option key={cls} value={cls}>Class {cls}</option>
        ))
      ) : (
        // Fallback if classes array is empty
        Array.from({length: 12}, (_, i) => i + 1).map(cls => (
          <option key={cls} value={cls.toString()}>Class {cls}</option>
        ))
      )}
    </select>
            </div>
          )}
          
          <div className="flex gap-2">
            {activeTab === 'questions' ? (
              <>
                <button 
                  onClick={() => setShowQuestionBuilder(true)}
                  className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg flex items-center gap-2 hover:opacity-90 transition-opacity"
                >
                  <Plus className="w-4 h-4" />
                  Add Question
                </button>
                
                <div className="flex gap-2">
                  <button
                    onClick={handleExportQuestions}
                    className="px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center gap-2 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  
                  <label className="px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center gap-2 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportQuestions}
                      className="hidden"
                    />
                  </label>
                </div>
              </>
            ) : (
              <button 
                onClick={() => setShowQuizBuilder(true)}
                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg flex items-center gap-2 hover:opacity-90 transition-opacity"
              >
                <Plus className="w-4 h-4" />
                New Quiz
              </button>
            )}
          </div>
        </div>

        {/* Questions Bank Tab */}
        {activeTab === 'questions' && (
          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                <p className="mt-2 text-gray-600 dark:text-gray-400">Loading questions...</p>
              </div>
            ) : questions.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <HelpCircle className="w-12 h-12 mx-auto mb-3" />
                <p>No questions found. Add some questions to get started.</p>
                <button 
                  onClick={() => setShowQuestionBuilder(true)}
                  className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Add Your First Question
                </button>
              </div>
            ) : (
              questions.map((question) => (
                <div key={question.id} className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30 mt-1">
                        {getQuestionTypeIcon(question.question_type)}
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-gray-900 dark:text-white mb-1">
                          {question.question_text}
                        </div>
                        <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                          <span className="flex items-center gap-1">
                            <Target className="w-3 h-3" />
                            {question.subject} • {question.topic}
                          </span>
                          {question.class && (
                            <span className="px-2 py-1 rounded text-xs font-medium bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                              Class {question.class}
                            </span>
                          )}
                          <span className={`px-2 py-1 rounded text-xs font-medium ${getDifficultyColor(question.difficulty)}`}>
                            {question.difficulty}
                          </span>
                          <span className="flex items-center gap-1">
                            <Zap className="w-3 h-3" />
                            {question.points} pts
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {question.time_estimate} min
                          </span>
                        </div>
                        {question.tags && question.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {question.tags.map((tag, index) => (
                              <span key={index} className="px-2 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {question.points} pts
                      </span>
                      <button 
                        onClick={() => handleSelectQuestion(question)}
                        className={`p-2 rounded transition-colors ${
                          selectedQuestions.some(q => q.id === question.id)
                            ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                        }`}
                      >
                        <CheckCircle className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  {question.question_type === 'multiple_choice' && question.options && (
                    <div className="ml-11 space-y-2 mt-3">
                      <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Options:</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {question.options.map((option, index) => (
                          <div 
                            key={index} 
                            className={`p-2 rounded border ${
                              option === question.correct_answer 
                                ? 'border-green-500 bg-green-50 dark:bg-green-900/20' 
                                : 'border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              {option === question.correct_answer ? (
                                <CheckCircle className="w-4 h-4 text-green-500" />
                              ) : (
                                <X className="w-4 h-4 text-gray-400" />
                              )}
                              <span className="text-sm">{option}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {question.explanation && (
                    <div className="ml-11 mt-3">
                      <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Explanation:
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 p-3 rounded">
                        {question.explanation}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Quizzes Tab */}
        {activeTab === 'quizzes' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              <div className="col-span-3 text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                <p className="mt-2 text-gray-600 dark:text-gray-400">Loading quizzes...</p>
              </div>
            ) : quizzes.length === 0 ? (
              <div className="col-span-3 text-center py-8 text-gray-500 dark:text-gray-400">
                <HelpCircle className="w-12 h-12 mx-auto mb-3" />
                <p>No quizzes found. Create your first quiz.</p>
                <button 
                  onClick={() => setShowQuizBuilder(true)}
                  className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Create Quiz
                </button>
              </div>
            ) : (
              quizzes.map((quiz) => (
                <div key={quiz.id} className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 transition-colors">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500">
                        <Hash className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {quiz.title}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {quiz.subject} • Class {quiz.class}
                        </div>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(quiz.status)}`}>
                      {quiz.status}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                    {quiz.description || 'No description'}
                  </p>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-xl font-bold text-gray-900 dark:text-white">
                        {quiz.questions?.length || 0}
                      </div>
                      <div className="text-xs text-gray-600 dark:text-gray-400">Questions</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-bold text-gray-900 dark:text-white">
                        {quiz.total_points}
                      </div>
                      <div className="text-xs text-gray-600 dark:text-gray-400">Points</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-bold text-gray-900 dark:text-white">
                        {quiz.time_limit}m
                      </div>
                      <div className="text-xs text-gray-600 dark:text-gray-400">Time</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-bold text-gray-900 dark:text-white">
                        {new Date(quiz.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </div>
                      <div className="text-xs text-gray-600 dark:text-gray-400">Created</div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button className="flex-1 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm">
                      <Eye className="w-4 h-4" />
                      Preview
                    </button>
                    {quiz.status === 'draft' && (
                      <button 
                        onClick={() => handlePublishQuiz(quiz.id)}
                        className="flex-1 px-3 py-2 bg-green-500 text-white rounded-lg flex items-center justify-center gap-2 hover:bg-green-600 text-sm"
                      >
                        Publish
                      </button>
                    )}
                    <button 
                      onClick={() => handleDeleteQuiz(quiz.id)}
                      className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-sm"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Question Builder Modal */}
      {showQuestionBuilder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Add New Question</h3>
                <button 
                  onClick={() => setShowQuestionBuilder(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Question Text *
                  </label>
                  <textarea 
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="Enter your question..."
                    value={newQuestion.question_text || ''}
                    onChange={(e) => setNewQuestion({...newQuestion, question_text: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Subject *
                    </label>
                    <input 
                      type="text"
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., Mathematics, Physics"
                      value={newQuestion.subject || ''}
                      onChange={(e) => setNewQuestion({...newQuestion, subject: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Topic *
                    </label>
                    <input 
                      type="text"
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., Algebra, Thermodynamics"
                      value={newQuestion.topic || ''}
                      onChange={(e) => setNewQuestion({...newQuestion, topic: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Type *
                    </label>
                    <select 
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={newQuestion.question_type}
                      onChange={(e) => setNewQuestion({
                        ...newQuestion, 
                        question_type: e.target.value as any,
                        options: e.target.value === 'multiple_choice' ? ['', '', '', ''] : undefined
                      })}
                    >
                      <option value="multiple_choice">Multiple Choice</option>
                      <option value="short_answer">Short Answer</option>
                      <option value="numerical">Numerical</option>
                      <option value="true_false">True/False</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Difficulty *
                    </label>
                    <select 
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={newQuestion.difficulty}
                      onChange={(e) => setNewQuestion({...newQuestion, difficulty: e.target.value as any})}
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </div>
                  <div>
  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
    Class *
  </label>
  <select 
  className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
  value={newQuestion.class || ''}
  onChange={(e) => setNewQuestion({...newQuestion, class: e.target.value})}
>
  <option value="">Select Class</option>
  {/* Always show all classes from 1 to 12 */}
  {Array.from({length: 12}, (_, i) => i + 1).map(cls => (
    <option key={cls} value={cls.toString()}>Class {cls}</option>
  ))}
</select>
</div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Points *
                    </label>
                    <input 
                      type="number"
                      min="1"
                      max="100"
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={newQuestion.points || 5}
                      onChange={(e) => setNewQuestion({...newQuestion, points: parseInt(e.target.value) || 5})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Time Estimate (minutes) *
                    </label>
                    <input 
                      type="number"
                      min="1"
                      max="30"
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={newQuestion.time_estimate || 2}
                      onChange={(e) => setNewQuestion({...newQuestion, time_estimate: parseInt(e.target.value) || 2})}
                    />
                  </div>
                </div>

                {newQuestion.question_type === 'multiple_choice' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Options *
                    </label>
                    <div className="space-y-2">
                      {newQuestion.options?.map((option, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <input 
                            type="text"
                            className="flex-1 px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            value={option}
                            onChange={(e) => {
                              const newOptions = [...(newQuestion.options || [])];
                              newOptions[index] = e.target.value;
                              setNewQuestion({...newQuestion, options: newOptions});
                            }}
                            placeholder={`Option ${index + 1}`}
                          />
                          {index >= 2 && (
                            <button 
                              type="button"
                              onClick={() => {
                                const newOptions = [...(newQuestion.options || [])];
                                newOptions.splice(index, 1);
                                setNewQuestion({...newQuestion, options: newOptions});
                              }}
                              className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                    {newQuestion.options && newQuestion.options.length < 6 && (
                      <button 
                        type="button"
                        onClick={() => {
                          const newOptions = [...(newQuestion.options || []), ''];
                          setNewQuestion({...newQuestion, options: newOptions});
                        }}
                        className="mt-2 px-3 py-1 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                      >
                        + Add Option
                      </button>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Correct Answer *
                  </label>
                  {newQuestion.question_type === 'multiple_choice' ? (
                    <select 
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={newQuestion.correct_answer || ''}
                      onChange={(e) => setNewQuestion({...newQuestion, correct_answer: e.target.value})}
                    >
                      <option value="">Select correct option</option>
                      {newQuestion.options?.map((option, index) => (
                        option && <option key={index} value={option}>{option}</option>
                      ))}
                    </select>
                  ) : newQuestion.question_type === 'true_false' ? (
                    <select 
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={newQuestion.correct_answer || 'True'}
                      onChange={(e) => setNewQuestion({...newQuestion, correct_answer: e.target.value})}
                    >
                      <option value="True">True</option>
                      <option value="False">False</option>
                    </select>
                  ) : (
                    <input 
                      type="text"
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter correct answer..."
                      value={newQuestion.correct_answer || ''}
                      onChange={(e) => setNewQuestion({...newQuestion, correct_answer: e.target.value})}
                    />
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Explanation
                  </label>
                  <textarea 
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={2}
                    placeholder="Optional: Provide explanation for the answer..."
                    value={newQuestion.explanation || ''}
                    onChange={(e) => setNewQuestion({...newQuestion, explanation: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Tags (comma separated)
                  </label>
                  <input 
                    type="text"
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., algebra, equation, math"
                    value={newQuestion.tags?.join(', ') || ''}
                    onChange={(e) => setNewQuestion({
                      ...newQuestion, 
                      tags: e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag)
                    })}
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button 
                    onClick={() => setShowQuestionBuilder(false)}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleAddQuestion}
                    disabled={saving || !newQuestion.question_text || !newQuestion.correct_answer || !newQuestion.subject || !newQuestion.topic || !newQuestion.class}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
                      saving || !newQuestion.question_text || !newQuestion.correct_answer || !newQuestion.subject || !newQuestion.topic || !newQuestion.class
                        ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white hover:opacity-90 transition-opacity'
                    }`}
                  >
                    {saving ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Saving...
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        Add Question
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quiz Builder Modal */}
      {showQuizBuilder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Create New Quiz</h3>
                <button 
                  onClick={() => setShowQuizBuilder(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="space-y-6">
                {/* Basic Quiz Info */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Quiz Title *
                    </label>
                    <input 
                      type="text"
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., Algebra Midterm Exam"
                      value={newQuiz.title}
                      onChange={(e) => setNewQuiz({...newQuiz, title: e.target.value})}
                    />
                  </div>
                  <div>
  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
    Subject *
  </label>
  <select 
    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
    value={newQuiz.subject}
    onChange={async (e) => {
      setNewQuiz({...newQuiz, subject: e.target.value});
      // Reset other filters when subject changes
      setFilters({
        ...filters,
        subject: e.target.value,
        topic: '',
        difficulty: '',
        question_type: '',
        class: newQuiz.class || ''
      });
      
      // Fetch questions for quiz builder with the selected class
      await fetchQuestions(true);
    }}
  >
    <option value="">Select Subject</option>
    {availableFilters.subjects.map(subject => (
      <option key={subject} value={subject}>{subject}</option>
    ))}
  </select>
</div>

                  <div>
  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
    Class *
  </label>
  <select 
    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
    value={newQuiz.class}
    onChange={(e) => setNewQuiz({...newQuiz, class: e.target.value})}
  >
    <option value="">Select Class</option>
    {(availableFilters.classes && availableFilters.classes.length > 0 ? availableFilters.classes : Array.from({length: 12}, (_, i) => `${i + 1}`)).map(cls => (
      <option key={cls} value={cls}>Class {cls}</option>
    ))}
  </select>
</div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description
                  </label>
                  <textarea 
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="Describe the quiz content and objectives..."
                    value={newQuiz.description}
                    onChange={(e) => setNewQuiz({...newQuiz, description: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Time Limit (minutes) *
                    </label>
                    <input 
                      type="number"
                      min="5"
                      max="180"
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={newQuiz.time_limit || 60}
                      onChange={(e) => setNewQuiz({...newQuiz, time_limit: parseInt(e.target.value) || 60})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Status *
                    </label>
                    <select 
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={newQuiz.status}
                      onChange={(e) => setNewQuiz({...newQuiz, status: e.target.value as any})}
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                </div>

                {/* Question Selection */}
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Select Questions ({selectedQuestions.length} selected)
                    </label>
                    <div className="flex gap-2">
                      <button
                        onClick={handleSelectAll}
                        className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                      >
                        {selectedQuestions.length === questions.length ? 'Deselect All' : 'Select All'}
                      </button>
                      {selectedQuestions.length > 0 && (
                        <button
                          onClick={() => setSelectedQuestions([])}
                          className="text-sm text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300"
                        >
                          Clear All
                        </button>
                      )}
                    </div>
                  </div>
                  
                  {/* Question Filters */}
                 
<div className="mb-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
    <select
      className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm"
      value={filters.topic}
      onChange={async (e) => {
        setFilters({...filters, topic: e.target.value});
        await fetchQuestions(true);
      }}
    >
      <option value="">All Topics</option>
      {availableFilters.topics.map(topic => (
        <option key={topic} value={topic}>{topic}</option>
      ))}
    </select>
    
    <select
      className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm"
      value={filters.difficulty}
      onChange={async (e) => {
        setFilters({...filters, difficulty: e.target.value});
        await fetchQuestions(true);
      }}
    >
      <option value="">All Difficulties</option>
      {availableFilters.difficulties.map(diff => (
        <option key={diff} value={diff}>
          {diff.charAt(0).toUpperCase() + diff.slice(1)}
        </option>
      ))}
    </select>
    
    <select
      className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm"
      value={filters.question_type}
      onChange={async (e) => {
        setFilters({...filters, question_type: e.target.value});
        await fetchQuestions(true);
      }}
    >
      <option value="">All Types</option>
      {availableFilters.question_types.map(type => (
        <option key={type} value={type}>
          {type.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
        </option>
      ))}
    </select>
  </div>
</div>
                  
                  {/* Questions List */}
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 max-h-96 overflow-y-auto">
  {newQuiz.class ? (
    <div className="mb-3 p-2 bg-blue-50 dark:bg-blue-900/30 rounded">
      <p className="text-sm text-blue-700 dark:text-blue-300">
        Showing questions for <span className="font-semibold">Class {newQuiz.class}</span>
        {newQuiz.subject && <span> in <span className="font-semibold">{newQuiz.subject}</span></span>}
      </p>
    </div>
  ) : (
    <div className="mb-3 p-2 bg-yellow-50 dark:bg-yellow-900/30 rounded">
      <p className="text-sm text-yellow-700 dark:text-yellow-300">
        Please select a class to see available questions
      </p>
    </div>
  )}
  
  {!newQuiz.class ? (
    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
      <HelpCircle className="w-12 h-12 mx-auto mb-3" />
      <p>Select a class to view questions</p>
    </div>
  ) : questions.length === 0 ? (
    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
      <HelpCircle className="w-12 h-12 mx-auto mb-3" />
      <p>No questions available for Class {newQuiz.class}{newQuiz.subject && ` in ${newQuiz.subject}`}</p>
      <button 
        onClick={() => {
          setShowQuizBuilder(false);
          setShowQuestionBuilder(true);
          // Pre-fill the new question form with the selected class and subject
          setNewQuestion({
            ...newQuestion,
            class: newQuiz.class,
            subject: newQuiz.subject
          });
        }}
        className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
      >
        Add Questions for Class {newQuiz.class}
      </button>
    </div>
  ) : (
                      <div className="space-y-3">
                        {questions.map((question) => {
                          const isSelected = selectedQuestions.some(q => q.id === question.id);
                          return (
                            <div 
                              key={question.id}
                              className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                                isSelected 
                                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                                  : 'border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800'
                              }`}
                              onClick={() => handleSelectQuestion(question)}
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="font-medium text-gray-900 dark:text-white mb-1">
                                    {question.question_text}
                                  </div>
                                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                    {question.class && (
                                      <span className="px-2 py-1 rounded bg-gray-200 dark:bg-gray-700">
                                        Class {question.class}
                                      </span>
                                    )}
                                    <span className={`px-2 py-1 rounded ${getDifficultyColor(question.difficulty)}`}>
                                      {question.difficulty}
                                    </span>
                                    <span>{question.topic}</span>
                                    <span>{question.points} pts</span>
                                    <span>{question.time_estimate} min</span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  {isSelected && <CheckCircle className="w-5 h-5 text-blue-500" />}
                                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                                    {question.points} pts
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Quiz Summary */}
                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      <span className="font-medium text-gray-900 dark:text-white">
                        {selectedQuestions.length}
                      </span> questions selected • 
                      <span className="font-medium text-gray-900 dark:text-white ml-2">
                        {selectedQuestions.reduce((sum, q) => sum + q.points, 0)}
                      </span> total points • 
                      <span className="font-medium text-gray-900 dark:text-white ml-2">
                        {selectedQuestions.reduce((sum, q) => sum + q.time_estimate, 0)}
                      </span> minutes estimated
                    </div>
                    <div className="flex gap-3">
                      <button 
                        onClick={() => setShowQuizBuilder(false)}
                        className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                        disabled={saving}
                      >
                        Cancel
                      </button>
                      <button 
                        onClick={handleCreateQuiz}
                        disabled={saving || !newQuiz.title || !newQuiz.subject || !newQuiz.class || selectedQuestions.length === 0}
                        className={`px-6 py-2 rounded-lg flex items-center gap-2 ${
                          saving || !newQuiz.title || !newQuiz.subject || !newQuiz.class || selectedQuestions.length === 0
                            ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                            : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:opacity-90 transition-opacity'
                        }`}
                      >
                        {saving ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            Creating...
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4" />
                            Create Quiz
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizBuilder;
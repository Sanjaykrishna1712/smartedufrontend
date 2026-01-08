import React, { useState, useEffect } from 'react';
import {
  Brain, Lightbulb, Target, TrendingUp, TrendingDown, AlertCircle,
  CheckCircle, XCircle, Clock, Users, Zap, BarChart3, PieChart,
  Calendar, BookOpen, FileText, Video, Type, Hash, Play,
  Pause, RefreshCw, Filter, Search, Download, Share2, Settings,
  ChevronDown, ChevronUp, Maximize2, Minimize2, ExternalLink,
  MessageSquare, ThumbsUp, ThumbsDown, Star, Award, Trophy,
  Shield, Lock, Unlock, Eye, EyeOff, Plus, Trash2, Edit,
  Copy, RotateCcw, DownloadCloud, UploadCloud, HelpCircle,
  Info, Bell, BellOff, Volume2, VolumeX, Pin, PinOff,
  Grid, List, Layout, MoreVertical, UserCheck, UserX,
  Activity, Target as TargetIcon, Zap as ZapIcon, BrainCircuit
} from 'lucide-react';

// Types
interface AIInsight {
  id: string;
  type: 'revision' | 'practice' | 'teaching' | 'assessment' | 'engagement' | 'prediction';
  title: string;
  description: string;
  detailedAnalysis: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  affectedStudents: number;
  affectedStudentNames: string[];
  confidence: number; // 0-100%
  trend: 'improving' | 'declining' | 'stable';
  detectedAt: Date;
  lastUpdated: Date;
  actionLabel: string;
  suggestedActions: string[];
  impactScore: number; // 0-100
  timeToResolve: number; // in hours
  status: 'active' | 'resolved' | 'dismissed' | 'in_progress';
  tags: string[];
  metrics: {
    metric: string;
    current: number;
    previous: number;
    change: number;
    target: number;
  }[];
}

interface StudentInsight {
  id: string;
  studentId: string;
  studentName: string;
  avatar: string;
  mainIssue: string;
  performance: number;
  engagement: number;
  attendance: number;
  riskLevel: 'high' | 'medium' | 'low';
  insights: string[];
  recommendations: string[];
  lastIntervention: Date;
  improvementTrend: number;
}

interface PredictiveAnalytics {
  subject: string;
  predictedScore: number;
  confidence: number;
  riskFactors: string[];
  interventionSuggestions: string[];
  timeline: {
    week: number;
    predictedScore: number;
    requiredEffort: number;
  }[];
}

interface TeachingPattern {
  pattern: string;
  effectiveness: number;
  frequency: number;
  studentFeedback: number;
  recommendation: string;
  examples: string[];
}

// Dummy data
const AI_INSIGHTS: AIInsight[] = [
  {
    id: '1',
    type: 'revision',
    title: 'Algebra Revision Needed',
    description: '5 students struggling with quadratic equations - significant gap identified',
    detailedAnalysis: 'Analysis shows that 5 students consistently score below 60% on quadratic equation problems. The issue appears to be with factoring techniques and understanding the quadratic formula. Students are making similar errors in sign conventions and simplification.',
    priority: 'critical',
    affectedStudents: 5,
    affectedStudentNames: ['Emma Wilson', 'Sarah Miller', 'Mike Brown', 'James Wilson', 'Lisa Taylor'],
    confidence: 92,
    trend: 'declining',
    detectedAt: new Date(Date.now() - 86400000),
    lastUpdated: new Date(),
    actionLabel: 'Schedule Revision Session',
    suggestedActions: [
      'Create targeted practice problems',
      'Schedule one-on-one review sessions',
      'Provide video tutorials on factoring',
      'Assign peer study groups'
    ],
    impactScore: 85,
    timeToResolve: 8,
    status: 'active',
    tags: ['algebra', 'quadratic', 'remediation', 'math'],
    metrics: [
      { metric: 'Average Score', current: 58, previous: 62, change: -4, target: 75 },
      { metric: 'Completion Rate', current: 65, previous: 72, change: -7, target: 90 },
      { metric: 'Time Spent', current: 45, previous: 38, change: 7, target: 30 }
    ]
  },
  {
    id: '2',
    type: 'practice',
    title: 'Chemistry Formula Retention Issue',
    description: '3 students need reinforcement on chemical formulas and equations',
    detailedAnalysis: 'Students are having difficulty memorizing and applying chemical formulas. The AI detected patterns of confusion between similar compounds and incorrect balancing of equations.',
    priority: 'high',
    affectedStudents: 3,
    affectedStudentNames: ['David Chen', 'Alex Johnson', 'Sarah Miller'],
    confidence: 88,
    trend: 'stable',
    detectedAt: new Date(Date.now() - 172800000),
    lastUpdated: new Date(Date.now() - 43200000),
    actionLabel: 'Create Practice Set',
    suggestedActions: [
      'Flashcard activity for formulas',
      'Interactive equation balancing exercise',
      'Memory game for compound names',
      'Weekly formula quizzes'
    ],
    impactScore: 72,
    timeToResolve: 6,
    status: 'active',
    tags: ['chemistry', 'formulas', 'memory', 'science'],
    metrics: [
      { metric: 'Retention Rate', current: 42, previous: 45, change: -3, target: 75 },
      { metric: 'Accuracy', current: 68, previous: 65, change: 3, target: 85 },
      { metric: 'Practice Time', current: 25, previous: 30, change: -5, target: 45 }
    ]
  },
  {
    id: '3',
    type: 'teaching',
    title: 'Re-teach Physics Concept',
    description: 'Newton\'s Laws need clarification for 8 students',
    detailedAnalysis: 'Multiple students are demonstrating misconceptions about Newton\'s Third Law. Common errors include misunderstanding action-reaction pairs and applying the laws in free-body diagrams.',
    priority: 'high',
    affectedStudents: 8,
    affectedStudentNames: ['Mike Brown', 'Emma Wilson', 'James Wilson', 'Lisa Taylor', 'Sophia Lee', 'Alex Johnson', 'David Chen', 'Sarah Miller'],
    confidence: 95,
    trend: 'declining',
    detectedAt: new Date(Date.now() - 259200000),
    lastUpdated: new Date(Date.now() - 86400000),
    actionLabel: 'Schedule Concept Review',
    suggestedActions: [
      'Interactive demonstration with simulations',
      'Real-world application examples',
      'Concept mapping exercise',
      'Peer teaching activity'
    ],
    impactScore: 78,
    timeToResolve: 10,
    status: 'in_progress',
    tags: ['physics', 'newton', 'concepts', 'reteaching'],
    metrics: [
      { metric: 'Concept Mastery', current: 52, previous: 48, change: 4, target: 80 },
      { metric: 'Confidence', current: 45, previous: 42, change: 3, target: 70 },
      { metric: 'Engagement', current: 68, previous: 65, change: 3, target: 85 }
    ]
  },
  {
    id: '4',
    type: 'assessment',
    title: 'Quiz Difficulty Adjustment',
    description: 'Current quiz difficulty too high for class level',
    detailedAnalysis: 'The latest quiz had an average score of 62%, significantly below the target of 75%. Questions on thermodynamics were particularly challenging. Consider adjusting difficulty or providing more scaffolding.',
    priority: 'medium',
    affectedStudents: 12,
    affectedStudentNames: ['All Students'],
    confidence: 82,
    trend: 'stable',
    detectedAt: new Date(Date.now() - 345600000),
    lastUpdated: new Date(Date.now() - 172800000),
    actionLabel: 'Adjust Assessment',
    suggestedActions: [
      'Add hints to challenging questions',
      'Break complex problems into steps',
      'Provide formula sheets',
      'Allow calculator use'
    ],
    impactScore: 65,
    timeToResolve: 4,
    status: 'resolved',
    tags: ['assessment', 'difficulty', 'quiz', 'thermodynamics'],
    metrics: [
      { metric: 'Average Score', current: 62, previous: 65, change: -3, target: 75 },
      { metric: 'Completion Time', current: 48, previous: 45, change: 3, target: 40 },
      { metric: 'Stress Level', current: 68, previous: 72, change: -4, target: 50 }
    ]
  },
  {
    id: '5',
    type: 'engagement',
    title: 'Low Participation in Discussions',
    description: '8 students showing decreased engagement in class discussions',
    detailedAnalysis: 'Participation metrics show 8 students have reduced their discussion contributions by 40% over the past two weeks. This correlates with decreased assignment completion rates.',
    priority: 'medium',
    affectedStudents: 8,
    affectedStudentNames: ['Emma Wilson', 'James Wilson', 'Lisa Taylor', 'Mike Brown', 'Sarah Miller', 'David Chen', 'Sophia Lee', 'Alex Johnson'],
    confidence: 76,
    trend: 'declining',
    detectedAt: new Date(Date.now() - 432000000),
    lastUpdated: new Date(Date.now() - 86400000),
    actionLabel: 'Boost Engagement',
    suggestedActions: [
      'Implement think-pair-share activities',
      'Use digital polling for shy students',
      'Assign discussion leadership roles',
      'Create small group discussions'
    ],
    impactScore: 58,
    timeToResolve: 12,
    status: 'active',
    tags: ['engagement', 'participation', 'discussion', 'motivation'],
    metrics: [
      { metric: 'Participation Rate', current: 35, previous: 42, change: -7, target: 70 },
      { metric: 'Response Quality', current: 68, previous: 72, change: -4, target: 80 },
      { metric: 'Peer Interaction', current: 42, previous: 48, change: -6, target: 75 }
    ]
  },
  {
    id: '6',
    type: 'prediction',
    title: 'At-risk of Falling Behind',
    description: '3 students predicted to struggle with upcoming calculus topics',
    detailedAnalysis: 'Based on current performance patterns and learning gaps, these students are at high risk of struggling with upcoming differentiation and integration topics. Early intervention recommended.',
    priority: 'critical',
    affectedStudents: 3,
    affectedStudentNames: ['Emma Wilson', 'James Wilson', 'Mike Brown'],
    confidence: 89,
    trend: 'declining',
    detectedAt: new Date(Date.now() - 86400000),
    lastUpdated: new Date(),
    actionLabel: 'Preventive Intervention',
    suggestedActions: [
      'Pre-teach key concepts',
      'Provide prerequisite review materials',
      'Schedule early help sessions',
      'Assign foundational practice'
    ],
    impactScore: 92,
    timeToResolve: 15,
    status: 'active',
    tags: ['prediction', 'prevention', 'calculus', 'at-risk'],
    metrics: [
      { metric: 'Risk Score', current: 85, previous: 82, change: 3, target: 30 },
      { metric: 'Readiness', current: 38, previous: 42, change: -4, target: 75 },
      { metric: 'Foundation Gaps', current: 6, previous: 5, change: 1, target: 0 }
    ]
  }
];

const STUDENT_INSIGHTS: StudentInsight[] = [
  {
    id: '1',
    studentId: 'S004',
    studentName: 'Emma Wilson',
    avatar: 'EW',
    mainIssue: 'Math concept gaps affecting science performance',
    performance: 62,
    engagement: 45,
    attendance: 70,
    riskLevel: 'high',
    insights: [
      'Struggles with algebraic manipulation',
      'Visual learner - benefits from diagrams',
      'Anxious about timed assessments',
      'Responds well to step-by-step guidance'
    ],
    recommendations: [
      'Provide visual aids for math concepts',
      'Allow extra time for assessments',
      'Break problems into smaller steps',
      'Schedule weekly progress check-ins'
    ],
    lastIntervention: new Date(Date.now() - 172800000),
    improvementTrend: -3
  },
  {
    id: '2',
    studentId: 'S002',
    studentName: 'Sarah Miller',
    avatar: 'SM',
    mainIssue: 'Formula retention in chemistry',
    performance: 78,
    engagement: 65,
    attendance: 82,
    riskLevel: 'medium',
    insights: [
      'Strong analytical skills',
      'Weak in memorization tasks',
      'Prefers hands-on learning',
      'Thrives in group settings'
    ],
    recommendations: [
      'Use mnemonics for formulas',
      'Incorporate lab activities',
      'Assign study partners',
      'Provide formula sheets initially'
    ],
    lastIntervention: new Date(Date.now() - 86400000),
    improvementTrend: 5
  },
  {
    id: '3',
    studentId: 'S005',
    studentName: 'Mike Brown',
    avatar: 'MB',
    mainIssue: 'Concept application in physics',
    performance: 88,
    engagement: 79,
    attendance: 85,
    riskLevel: 'low',
    insights: [
      'Excellent theoretical understanding',
      'Struggles with real-world application',
      'Prefers verbal explanations',
      'Strong problem-solving skills'
    ],
    recommendations: [
      'Relate concepts to everyday examples',
      'Use case studies',
      'Provide application-focused problems',
      'Encourage experimental thinking'
    ],
    lastIntervention: new Date(Date.now() - 345600000),
    improvementTrend: 8
  }
];

const PREDICTIVE_ANALYTICS: PredictiveAnalytics[] = [
  {
    subject: 'Mathematics',
    predictedScore: 78,
    confidence: 85,
    riskFactors: [
      'Inconsistent homework completion',
      'Concept gaps in algebra',
      'Test anxiety affecting performance'
    ],
    interventionSuggestions: [
      'Regular homework check-ins',
      'Targeted algebra review',
      'Test-taking strategies workshop'
    ],
    timeline: [
      { week: 1, predictedScore: 72, requiredEffort: 8 },
      { week: 2, predictedScore: 75, requiredEffort: 6 },
      { week: 3, predictedScore: 78, requiredEffort: 5 },
      { week: 4, predictedScore: 82, requiredEffort: 4 }
    ]
  },
  {
    subject: 'Science',
    predictedScore: 82,
    confidence: 78,
    riskFactors: [
      'Lab report quality needs improvement',
      'Terminology confusion',
      'Time management in experiments'
    ],
    interventionSuggestions: [
      'Lab report templates',
      'Vocabulary building exercises',
      'Experiment planning guidance'
    ],
    timeline: [
      { week: 1, predictedScore: 78, requiredEffort: 7 },
      { week: 2, predictedScore: 80, requiredEffort: 5 },
      { week: 3, predictedScore: 82, requiredEffort: 4 },
      { week: 4, predictedScore: 85, requiredEffort: 3 }
    ]
  }
];

const TEACHING_PATTERNS: TeachingPattern[] = [
  {
    pattern: 'Interactive questioning during lectures',
    effectiveness: 92,
    frequency: 85,
    studentFeedback: 88,
    recommendation: 'Increase wait time after questions to 5+ seconds',
    examples: [
      'Pause for 5 seconds after asking',
      'Use think-pair-share strategy',
      'Implement clicker questions'
    ]
  },
  {
    pattern: 'Real-world examples in explanations',
    effectiveness: 95,
    frequency: 70,
    studentFeedback: 92,
    recommendation: 'Incorporate more current events and student-relevant examples',
    examples: [
      'Use TikTok trends in math problems',
      'Apply concepts to video games',
      'Reference popular movies/shows'
    ]
  },
  {
    pattern: 'Visual aids in complex topics',
    effectiveness: 88,
    frequency: 65,
    studentFeedback: 85,
    recommendation: 'Increase diagram and chart usage by 30%',
    examples: [
      'Use flowcharts for processes',
      'Create concept maps',
      'Implement interactive diagrams'
    ]
  }
];

const AITeachingInsights: React.FC = () => {
  const [insights, setInsights] = useState<AIInsight[]>(AI_INSIGHTS);
  const [studentInsights, setStudentInsights] = useState<StudentInsight[]>(STUDENT_INSIGHTS);
  const [activeTab, setActiveTab] = useState<'overview' | 'insights' | 'students' | 'predictions' | 'patterns'>('overview');
  const [selectedInsight, setSelectedInsight] = useState<AIInsight | null>(null);
  const [expandedInsight, setExpandedInsight] = useState<string | null>(null);
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('active');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'priority' | 'impact' | 'date'>('priority');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [aiQuery, setAiQuery] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Filter insights
  const filteredInsights = insights.filter(insight => {
    const matchesPriority = filterPriority === 'all' || insight.priority === filterPriority;
    const matchesType = filterType === 'all' || insight.type === filterType;
    const matchesStatus = filterStatus === 'all' || insight.status === filterStatus;
    const matchesSearch = searchTerm === '' || 
      insight.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      insight.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      insight.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    return matchesPriority && matchesType && matchesStatus && matchesSearch;
  });

  // Sort insights
  const sortedInsights = [...filteredInsights].sort((a, b) => {
    let comparison = 0;
    
    switch (sortBy) {
      case 'priority':
        const priorityOrder = { 'critical': 4, 'high': 3, 'medium': 2, 'low': 1 };
        comparison = (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
        break;
      case 'impact':
        comparison = b.impactScore - a.impactScore;
        break;
      case 'date':
        comparison = b.detectedAt.getTime() - a.detectedAt.getTime();
        break;
    }
    
    return sortOrder === 'asc' ? -comparison : comparison;
  });

  const getInsightIcon = (type: AIInsight['type']) => {
    switch (type) {
      case 'revision': return <BookOpen className="w-5 h-5" />;
      case 'practice': return <Target className="w-5 h-5" />;
      case 'teaching': return <Lightbulb className="w-5 h-5" />;
      case 'assessment': return <BarChart3 className="w-5 h-5" />;
      case 'engagement': return <Users className="w-5 h-5" />;
      case 'prediction': return <Brain className="w-5 h-5" />;
      default: return <Brain className="w-5 h-5" />;
    }
  };

  const getInsightColor = (type: AIInsight['type']) => {
    switch (type) {
      case 'revision': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'practice': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'teaching': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
      case 'assessment': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'engagement': return 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400';
      case 'prediction': return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getPriorityColor = (priority: AIInsight['priority']) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'low': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getStatusColor = (status: AIInsight['status']) => {
    switch (status) {
      case 'active': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'in_progress': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'resolved': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'dismissed': return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getRiskColor = (riskLevel: StudentInsight['riskLevel']) => {
    switch (riskLevel) {
      case 'high': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    }
  };

  const handleInsightAction = (insightId: string, action: 'resolve' | 'dismiss' | 'start') => {
    setInsights(insights.map(insight => {
      if (insight.id === insightId) {
        const newStatus = action === 'resolve' ? 'resolved' : 
                         action === 'dismiss' ? 'dismissed' : 
                         'in_progress';
        return { ...insight, status: newStatus, lastUpdated: new Date() };
      }
      return insight;
    }));
  };

  const generateNewInsight = () => {
    const newInsight: AIInsight = {
      id: (insights.length + 1).toString(),
      type: 'prediction',
      title: 'New Learning Pattern Detected',
      description: 'AI detected a new pattern in student learning behaviors',
      detailedAnalysis: 'The AI has identified a recurring pattern in how students approach complex problems. This insight can help optimize teaching strategies.',
      priority: 'medium',
      affectedStudents: 5,
      affectedStudentNames: ['Multiple Students'],
      confidence: 78,
      trend: 'stable',
      detectedAt: new Date(),
      lastUpdated: new Date(),
      actionLabel: 'Analyze Pattern',
      suggestedActions: [
        'Review pattern details',
        'Adjust teaching approach',
        'Monitor student responses',
        'Update learning materials'
      ],
      impactScore: 65,
      timeToResolve: 6,
      status: 'active',
      tags: ['pattern', 'optimization', 'behavior'],
      metrics: [
        { metric: 'Pattern Strength', current: 72, previous: 68, change: 4, target: 80 },
        { metric: 'Impact', current: 65, previous: 62, change: 3, target: 75 },
        { metric: 'Predictability', current: 58, previous: 55, change: 3, target: 70 }
      ]
    };
    setInsights([newInsight, ...insights]);
  };

  const runAIAnalysis = () => {
    setIsAnalyzing(true);
    // Simulate AI analysis
    setTimeout(() => {
      generateNewInsight();
      setIsAnalyzing(false);
    }, 2000);
  };

  const calculateInsightStats = () => {
    const totalInsights = insights.length;
    const activeInsights = insights.filter(i => i.status === 'active').length;
    const criticalInsights = insights.filter(i => i.priority === 'critical').length;
    const avgConfidence = insights.reduce((sum, i) => sum + i.confidence, 0) / insights.length;
    const totalAffected = insights.reduce((sum, i) => sum + i.affectedStudents, 0);
    const resolvedInsights = insights.filter(i => i.status === 'resolved').length;

    return { totalInsights, activeInsights, criticalInsights, avgConfidence, totalAffected, resolvedInsights };
  };

  const stats = calculateInsightStats();

  const handleAIQuery = () => {
    if (!aiQuery.trim()) return;
    
    // Simulate AI response
    alert(`AI Assistant: Analyzing your query about "${aiQuery}". I'll provide insights based on current data patterns.`);
    setAiQuery('');
    setShowAIAssistant(false);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">AI Teaching Insights</h3>
            <p className="text-gray-600 dark:text-gray-400">Smart recommendations for better teaching</p>
          </div>
          <div className="flex gap-2">
            <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-full">
              <Brain className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span className="font-semibold text-indigo-600 dark:text-indigo-400">AI Powered</span>
            </div>
            <button 
              onClick={runAIAnalysis}
              disabled={isAnalyzing}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-all ${
                isAnalyzing
                  ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:opacity-90'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  Run Analysis
                </>
              )}
            </button>
            <button 
              onClick={() => setShowAIAssistant(true)}
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg flex items-center gap-2 hover:opacity-90 transition-opacity"
            >
              <BrainCircuit className="w-4 h-4" />
              AI Assistant
            </button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-4">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-1">{stats.totalInsights}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Total Insights</div>
          </div>
          <div className="bg-gradient-to-r from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20 rounded-lg p-4">
            <div className="text-2xl font-bold text-red-600 dark:text-red-400 mb-1">{stats.activeInsights}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Active</div>
          </div>
          <div className="bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 rounded-lg p-4">
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400 mb-1">{stats.criticalInsights}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Critical</div>
          </div>
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg p-4">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">{stats.resolvedInsights}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Resolved</div>
          </div>
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-4">
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400 mb-1">{stats.avgConfidence.toFixed(0)}%</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Avg Confidence</div>
          </div>
          <div className="bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 rounded-lg p-4">
            <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mb-1">{stats.totalAffected}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Students Affected</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {[
            { id: 'overview', label: 'Overview', icon: <Layout className="w-4 h-4" /> },
            { id: 'insights', label: 'AI Insights', icon: <Brain className="w-4 h-4" />, badge: insights.filter(i => i.status === 'active').length },
            { id: 'students', label: 'Student Insights', icon: <Users className="w-4 h-4" />, badge: studentInsights.length },
            { id: 'predictions', label: 'Predictions', icon: <TrendingUp className="w-4 h-4" /> },
            { id: 'patterns', label: 'Teaching Patterns', icon: <Lightbulb className="w-4 h-4" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap flex items-center gap-2 ${
                activeTab === tab.id
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {tab.icon}
              {tab.label}
              {tab.badge && (
                <span className={`ml-2 px-2 py-1 rounded-full text-xs ${
                  activeTab === tab.id
                    ? 'bg-white/20'
                    : 'bg-gray-200 dark:bg-gray-600'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Priority Distribution */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Insight Priority Distribution</h4>
                <div className="space-y-4">
                  {['critical', 'high', 'medium', 'low'].map((priority) => {
                    const count = insights.filter(i => i.priority === priority).length;
                    const percentage = (count / insights.length) * 100;
                    return (
                      <div key={priority} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(priority as any)}`}>
                            {priority.charAt(0).toUpperCase() + priority.slice(1)}
                          </span>
                          <span className="text-sm text-gray-600 dark:text-gray-400">{count} insights</span>
                        </div>
                        <div className="w-32 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div 
                            className={`h-full rounded-full ${
                              priority === 'critical' ? 'bg-red-500' :
                              priority === 'high' ? 'bg-orange-500' :
                              priority === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
                            }`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Type Distribution */}
              <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Insight Type Distribution</h4>
                <div className="space-y-4">
                  {['revision', 'practice', 'teaching', 'assessment', 'engagement', 'prediction'].map((type) => {
                    const count = insights.filter(i => i.type === type).length;
                    const percentage = (count / insights.length) * 100;
                    return (
                      <div key={type} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getInsightColor(type as any)} flex items-center gap-1`}>
                            {getInsightIcon(type as any)}
                            {type.charAt(0).toUpperCase() + type.slice(1)}
                          </span>
                          <span className="text-sm text-gray-600 dark:text-gray-400">{count}</span>
                        </div>
                        <div className="w-32 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div 
                            className={`h-full rounded-full ${
                              type === 'revision' ? 'bg-blue-500' :
                              type === 'practice' ? 'bg-green-500' :
                              type === 'teaching' ? 'bg-purple-500' :
                              type === 'assessment' ? 'bg-yellow-500' :
                              type === 'engagement' ? 'bg-pink-500' : 'bg-indigo-500'
                            }`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Recent Critical Insights */}
            <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5">
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-semibold text-gray-900 dark:text-white">Recent Critical Insights</h4>
                <button className="text-blue-600 dark:text-blue-400 text-sm hover:underline">
                  View All
                </button>
              </div>
              <div className="space-y-3">
                {insights
                  .filter(i => i.priority === 'critical' && i.status === 'active')
                  .slice(0, 3)
                  .map((insight) => (
                    <div key={insight.id} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover:border-red-300 dark:hover:border-red-600 transition-colors">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className={`p-2 rounded-lg ${getInsightColor(insight.type)}`}>
                            {getInsightIcon(insight.type)}
                          </div>
                          <div>
                            <h5 className="font-semibold text-gray-900 dark:text-white">{insight.title}</h5>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{insight.description}</p>
                            <div className="flex items-center gap-3 mt-2">
                              <span className="text-sm text-gray-600 dark:text-gray-400">
                                {insight.affectedStudents} students affected
                              </span>
                              <span className="text-sm text-gray-600 dark:text-gray-400">
                                Confidence: {insight.confidence}%
                              </span>
                            </div>
                          </div>
                        </div>
                        <button 
                          onClick={() => handleInsightAction(insight.id, 'start')}
                          className="px-4 py-2 bg-gradient-to-r from-red-500 to-pink-500 text-white text-sm rounded-lg hover:opacity-90 transition-opacity"
                        >
                          {insight.actionLabel}
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* AI Insights Tab */}
        {activeTab === 'insights' && (
          <div>
            {/* Filters and Search */}
            <div className="flex flex-col lg:flex-row gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search insights by title, description, or tags..."
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <select
                  className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={filterPriority}
                  onChange={(e) => setFilterPriority(e.target.value)}
                >
                  <option value="all">All Priorities</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
                <select
                  className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                >
                  <option value="all">All Types</option>
                  <option value="revision">Revision</option>
                  <option value="practice">Practice</option>
                  <option value="teaching">Teaching</option>
                  <option value="assessment">Assessment</option>
                  <option value="engagement">Engagement</option>
                  <option value="prediction">Prediction</option>
                </select>
                <select
                  className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="active">Active</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="dismissed">Dismissed</option>
                  <option value="all">All Status</option>
                </select>
              </div>
              <div className="flex gap-2">
                <select
                  className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                >
                  <option value="priority">Sort by Priority</option>
                  <option value="impact">Sort by Impact</option>
                  <option value="date">Sort by Date</option>
                </select>
                <button
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  {sortOrder === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Insights Grid/List */}
            <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
              {sortedInsights.map((insight) => (
                <div 
                  key={insight.id} 
                  className={`${viewMode === 'grid' ? 'bg-gray-50 dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-700' : 'bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700'} hover:border-blue-300 dark:hover:border-blue-600 transition-colors`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${getInsightColor(insight.type)}`}>
                        {getInsightIcon(insight.type)}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-white">{insight.title}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">{insight.description}</div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(insight.priority)}`}>
                        {insight.priority}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(insight.status)}`}>
                        {insight.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                  
                  {viewMode === 'list' && (
                    <p className="text-gray-700 dark:text-gray-300 mb-4">{insight.detailedAnalysis.substring(0, 150)}...</p>
                  )}

                  <div className="flex flex-wrap gap-2 mb-4">
                    {insight.tags.map((tag, index) => (
                      <span key={index} className="px-2 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-lg font-bold text-gray-900 dark:text-white">{insight.affectedStudents}</div>
                      <div className="text-xs text-gray-600 dark:text-gray-400">Students</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-gray-900 dark:text-white">{insight.confidence}%</div>
                      <div className="text-xs text-gray-600 dark:text-gray-400">Confidence</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-gray-900 dark:text-white">{insight.impactScore}</div>
                      <div className="text-xs text-gray-600 dark:text-gray-400">Impact</div>
                    </div>
                  </div>

                  {expandedInsight === insight.id && (
                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <h6 className="font-semibold text-gray-900 dark:text-white mb-2">Detailed Analysis</h6>
                      <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">{insight.detailedAnalysis}</p>
                      
                      <h6 className="font-semibold text-gray-900 dark:text-white mb-2">Suggested Actions</h6>
                      <ul className="space-y-2 mb-4">
                        {insight.suggestedActions.map((action, index) => (
                          <li key={index} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                            <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                            {action}
                          </li>
                        ))}
                      </ul>

                      <h6 className="font-semibold text-gray-900 dark:text-white mb-2">Metrics</h6>
                      <div className="space-y-3 mb-4">
                        {insight.metrics.map((metric, index) => (
                          <div key={index}>
                            <div className="flex justify-between text-sm mb-1">
                              <span className="text-gray-700 dark:text-gray-300">{metric.metric}</span>
                              <span className={`font-medium ${metric.change >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                {metric.current} ({metric.change >= 0 ? '+' : ''}{metric.change})
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                              <div 
                                className={`h-full rounded-full ${
                                  metric.current >= metric.target ? 'bg-green-500' : 'bg-blue-500'
                                }`}
                                style={{ width: `${(metric.current / metric.target) * 100}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button 
                      onClick={() => setExpandedInsight(expandedInsight === insight.id ? null : insight.id)}
                      className="flex-1 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm transition-colors"
                    >
                      {expandedInsight === insight.id ? (
                        <>
                          <Minimize2 className="w-4 h-4" />
                          Show Less
                        </>
                      ) : (
                        <>
                          <Maximize2 className="w-4 h-4" />
                          View Details
                        </>
                      )}
                    </button>
                    <button 
                      onClick={() => handleInsightAction(insight.id, 'start')}
                      className="flex-1 px-3 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg flex items-center justify-center gap-2 hover:opacity-90 text-sm transition-opacity"
                    >
                      <Play className="w-4 h-4" />
                      {insight.actionLabel}
                    </button>
                    <div className="relative group/more">
                      <button className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-sm transition-colors">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                      <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg opacity-0 invisible group-hover/more:opacity-100 group-hover/more:visible transition-all z-10">
                        <button 
                          onClick={() => handleInsightAction(insight.id, 'resolve')}
                          className="w-full px-4 py-2 text-left text-sm text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 flex items-center gap-2"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Mark as Resolved
                        </button>
                        <button 
                          onClick={() => handleInsightAction(insight.id, 'dismiss')}
                          className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                        >
                          <XCircle className="w-4 h-4" />
                          Dismiss
                        </button>
                        <button className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2">
                          <Copy className="w-4 h-4" />
                          Duplicate
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {sortedInsights.length === 0 && (
              <div className="py-12 text-center">
                <Brain className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">No insights found</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  {searchTerm ? `No insights match "${searchTerm}"` : 'No insights match the selected filters'}
                </p>
                <button 
                  onClick={() => {
                    setSearchTerm('');
                    setFilterPriority('all');
                    setFilterType('all');
                    setFilterStatus('active');
                  }}
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        )}

        {/* Student Insights Tab */}
        {activeTab === 'students' && (
          <div className="space-y-6">
            {studentInsights.map((student) => (
              <div key={student.id} className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-xl">
                      {student.avatar}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 dark:text-white text-xl">{student.studentName}</h4>
                      <p className="text-gray-700 dark:text-gray-300">{student.mainIssue}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getRiskColor(student.riskLevel)}`}>
                          {student.riskLevel.toUpperCase()} RISK
                        </span>
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          Last intervention: {formatTime(student.lastIntervention)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg hover:opacity-90 transition-opacity">
                      <MessageSquare className="w-4 h-4" />
                    </button>
                    <button className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Performance</div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{student.performance}%</div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className={`h-full rounded-full ${
                          student.performance >= 80 ? 'bg-green-500' :
                          student.performance >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${student.performance}%` }}
                      />
                    </div>
                  </div>
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Engagement</div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{student.engagement}%</div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className={`h-full rounded-full ${
                          student.engagement >= 80 ? 'bg-green-500' :
                          student.engagement >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${student.engagement}%` }}
                      />
                    </div>
                  </div>
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Improvement Trend</div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                      {student.improvementTrend >= 0 ? (
                        <>
                          <TrendingUp className="w-5 h-5 text-green-500" />
                          +{student.improvementTrend}%
                        </>
                      ) : (
                        <>
                          <TrendingDown className="w-5 h-5 text-red-500" />
                          {student.improvementTrend}%
                        </>
                      )}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Over last month</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <h5 className="font-semibold text-gray-900 dark:text-white mb-3">Key Insights</h5>
                    <ul className="space-y-2">
                      {student.insights.map((insight, index) => (
                        <li key={index} className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                          <Lightbulb className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                          {insight}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-semibold text-gray-900 dark:text-white mb-3">AI Recommendations</h5>
                    <ul className="space-y-2">
                      {student.recommendations.map((rec, index) => (
                        <li key={index} className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                          <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Predictions Tab */}
        {activeTab === 'predictions' && (
          <div className="space-y-6">
            {PREDICTIVE_ANALYTICS.map((prediction, index) => (
              <div key={index} className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-white text-xl">{prediction.subject}</h4>
                    <div className="flex items-center gap-4 mt-2">
                      <div className="text-3xl font-bold text-gray-900 dark:text-white">
                        {prediction.predictedScore}%
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Predicted Final Score • {prediction.confidence}% Confidence
                      </div>
                    </div>
                  </div>
                  <button className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:opacity-90 transition-opacity">
                    View Detailed Report
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                  <div>
                    <h5 className="font-semibold text-gray-900 dark:text-white mb-3">Risk Factors</h5>
                    <ul className="space-y-2">
                      {prediction.riskFactors.map((factor, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                          <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                          {factor}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-semibold text-gray-900 dark:text-white mb-3">Intervention Suggestions</h5>
                    <ul className="space-y-2">
                      {prediction.interventionSuggestions.map((suggestion, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                          <Target className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                          {suggestion}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <h5 className="font-semibold text-gray-900 dark:text-white mb-4">Predicted Progression</h5>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                  <div className="flex items-end justify-between h-32">
                    {prediction.timeline.map((week, idx) => (
                      <div key={idx} className="flex flex-col items-center">
                        <div 
                          className="w-12 bg-gradient-to-b from-purple-500 to-pink-500 rounded-t-lg transition-all hover:opacity-80 cursor-pointer"
                          style={{ height: `${week.predictedScore}%` }}
                          title={`Week ${week.week}: ${week.predictedScore}% (Effort: ${week.requiredEffort} hrs)`}
                        />
                        <div className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
                          Week {week.week}
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">
                          {week.requiredEffort}h effort
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Teaching Patterns Tab */}
        {activeTab === 'patterns' && (
          <div className="space-y-6">
            {TEACHING_PATTERNS.map((pattern, index) => (
              <div key={index} className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-white text-xl mb-2">{pattern.pattern}</h4>
                    <p className="text-gray-700 dark:text-gray-300">{pattern.recommendation}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                      {pattern.effectiveness}%
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Effectiveness</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Frequency</div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">{pattern.frequency}%</div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="h-full rounded-full bg-blue-500"
                        style={{ width: `${pattern.frequency}%` }}
                      />
                    </div>
                  </div>
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Student Feedback</div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">{pattern.studentFeedback}%</div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="h-full rounded-full bg-green-500"
                        style={{ width: `${pattern.studentFeedback}%` }}
                      />
                    </div>
                  </div>
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Recommended Usage</div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">+30%</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Increase target</div>
                  </div>
                </div>

                <h5 className="font-semibold text-gray-900 dark:text-white mb-3">Implementation Examples</h5>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {pattern.examples.map((example, idx) => (
                    <div key={idx} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                      <div className="text-sm text-gray-700 dark:text-gray-300">{example}</div>
                      <button className="mt-3 text-blue-600 dark:text-blue-400 text-sm hover:underline">
                        Try this example
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* AI Assistant Modal */}
      {showAIAssistant && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500">
                    <Brain className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">AI Teaching Assistant</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Ask me anything about teaching insights</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowAIAssistant(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center">
                      <Brain className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-gray-700 dark:text-gray-300">
                        Hello! I'm your AI Teaching Assistant. I can help you analyze student data, 
                        provide teaching recommendations, predict outcomes, and optimize your teaching strategies.
                        What would you like to know?
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Ask your question
                  </label>
                  <textarea 
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    rows={3}
                    placeholder="e.g., How can I improve engagement in my calculus class? Which students need immediate attention? What teaching patterns are most effective?"
                    value={aiQuery}
                    onChange={(e) => setAiQuery(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleAIQuery();
                      }
                    }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button className="px-4 py-3 bg-gray-100 dark:bg-gray-700 rounded-lg text-left hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                    <div className="font-medium text-gray-900 dark:text-white mb-1">Analyze class performance</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Get insights on overall class trends</div>
                  </button>
                  <button className="px-4 py-3 bg-gray-100 dark:bg-gray-700 rounded-lg text-left hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                    <div className="font-medium text-gray-900 dark:text-white mb-1">Student risk assessment</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Identify at-risk students</div>
                  </button>
                  <button className="px-4 py-3 bg-gray-100 dark:bg-gray-700 rounded-lg text-left hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                    <div className="font-medium text-gray-900 dark:text-white mb-1">Teaching optimization</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Improve your teaching methods</div>
                  </button>
                  <button className="px-4 py-3 bg-gray-100 dark:bg-gray-700 rounded-lg text-left hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                    <div className="font-medium text-gray-900 dark:text-white mb-1">Predict outcomes</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Forecast student performance</div>
                  </button>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button 
                    onClick={() => setShowAIAssistant(false)}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleAIQuery}
                    disabled={!aiQuery.trim()}
                    className={`px-6 py-2 rounded-lg flex items-center gap-2 ${
                      !aiQuery.trim()
                        ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:opacity-90 transition-opacity'
                    }`}
                  >
                    <Brain className="w-4 h-4" />
                    Ask AI Assistant
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper functions
const formatTime = (date: Date) => {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
};

// Change the name to something unique
const CustomXCircle: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

export default AITeachingInsights;
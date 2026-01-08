// src/pages/Analytics/PerformanceAnalytics.tsx
import React, { useState, useEffect, useRef } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Target, 
  BarChart3, 
  PieChart, 
  Calendar,
  Clock,
  Award,
  Brain,
  AlertCircle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Download,
  Filter,
  ChevronRight,
  ChevronLeft,
  Eye,
  EyeOff,
  Settings,
  Share2,
  MoreVertical,
  Zap,
  Star,
  Users,
  BookOpen,
  Timer,
  TrendingUp as TrendUpIcon,
  TrendingDown as TrendDownIcon,
  Sparkles,
  Lightbulb,
  HelpCircle,
  Bell,
  Bookmark,
  RotateCcw,
  PlayCircle,
  PauseCircle,
  SkipForward,
  SkipBack,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut
} from 'lucide-react';

// Recharts for charts
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
  Cell,
  PieChart as RechartsPieChart,
  Pie
} from 'recharts';

// Type Definitions
interface PerformanceMetric {
  id: string;
  label: string;
  value: number;
  target: number;
  change: number;
  changeType: 'increase' | 'decrease' | 'stable';
  unit: string;
  icon: React.ReactNode;
  color: string;
}

interface SkillData {
  subject: string;
  mastery: number;
  trend: number;
  lastPracticed: string;
  weakAreas: string[];
  improvementNeeded: boolean;
  color: string;
}

interface TimeData {
  date: string;
  studyTime: number;
  accuracy: number;
  topicsCovered: number;
}

interface WeaknessInsight {
  id: string;
  title: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
  affectedTopics: string[];
  recommendations: string[];
  aiConfidence: number;
  detectedAt: string;
}

interface QuizAnalysis {
  id: string;
  date: string;
  topic: string;
  score: number;
  totalQuestions: number;
  timeSpent: number;
  commonMistakes: string[];
  averageTimePerQuestion: number;
  accuracyByQuestionType: {
    type: string;
    correct: number;
    total: number;
  }[];
}

const PerformanceAnalytics: React.FC = () => {
  // State Management
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year' | 'all'>('month');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'overview' | 'detailed' | 'comparison'>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [fullscreenChart, setFullscreenChart] = useState<string | null>(null);
  const [showAIInsights, setShowAIInsights] = useState(true);

  // Performance Metrics Data
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([
    {
      id: 'overall-progress',
      label: 'Overall Progress',
      value: 0,
      target: 100,
      change: 5.2,
      changeType: 'increase',
      unit: '%',
      icon: <TrendingUp className="w-6 h-6" />,
      color: 'from-blue-500 to-cyan-500'
    },
    {
      id: 'accuracy-rate',
      label: 'Accuracy Rate',
      value: 0,
      target: 90,
      change: 2.8,
      changeType: 'increase',
      unit: '%',
      icon: <Target className="w-6 h-6" />,
      color: 'from-green-500 to-emerald-500'
    },
    {
      id: 'study-time',
      label: 'Study Time',
      value: 0,
      target: 20,
      change: -1.5,
      changeType: 'decrease',
      unit: 'hrs',
      icon: <Clock className="w-6 h-6" />,
      color: 'from-purple-500 to-pink-500'
    },
    {
      id: 'current-streak',
      label: 'Current Streak',
      value: 0,
      target: 30,
      change: 7,
      changeType: 'increase',
      unit: 'days',
      icon: <Zap className="w-6 h-6" />,
      color: 'from-orange-500 to-yellow-500'
    }
  ]);

  // Skill Mastery Data for Radar Chart
  const [skillData, setSkillData] = useState<SkillData[]>([
    {
      subject: 'Algebra',
      mastery: 85,
      trend: 12,
      lastPracticed: '2 days ago',
      weakAreas: ['Quadratic Equations', 'Inequalities'],
      improvementNeeded: false,
      color: '#3b82f6'
    },
    {
      subject: 'Geometry',
      mastery: 72,
      trend: 8,
      lastPracticed: '1 week ago',
      weakAreas: ['Triangles', 'Circles'],
      improvementNeeded: true,
      color: '#8b5cf6'
    },
    {
      subject: 'Calculus',
      mastery: 68,
      trend: -5,
      lastPracticed: '3 days ago',
      weakAreas: ['Derivatives', 'Integrals'],
      improvementNeeded: true,
      color: '#10b981'
    },
    {
      subject: 'Statistics',
      mastery: 91,
      trend: 15,
      lastPracticed: 'Today',
      weakAreas: [],
      improvementNeeded: false,
      color: '#f59e0b'
    },
    {
      subject: 'Trigonometry',
      mastery: 58,
      trend: 3,
      lastPracticed: '2 weeks ago',
      weakAreas: ['Identities', 'Equations'],
      improvementNeeded: true,
      color: '#ef4444'
    },
    {
      subject: 'Probability',
      mastery: 78,
      trend: 10,
      lastPracticed: '4 days ago',
      weakAreas: ['Conditional Probability'],
      improvementNeeded: false,
      color: '#ec4899'
    }
  ]);

  // Time Series Data
  const [timeSeriesData, setTimeSeriesData] = useState<TimeData[]>([
    { date: 'Mon', studyTime: 2.5, accuracy: 85, topicsCovered: 3 },
    { date: 'Tue', studyTime: 3.2, accuracy: 78, topicsCovered: 4 },
    { date: 'Wed', studyTime: 1.8, accuracy: 92, topicsCovered: 2 },
    { date: 'Thu', studyTime: 2.9, accuracy: 88, topicsCovered: 3 },
    { date: 'Fri', studyTime: 4.1, accuracy: 82, topicsCovered: 5 },
    { date: 'Sat', studyTime: 3.5, accuracy: 95, topicsCovered: 4 },
    { date: 'Sun', studyTime: 2.2, accuracy: 79, topicsCovered: 3 },
  ]);

  // Weakness Insights
  const [weaknessInsights, setWeaknessInsights] = useState<WeaknessInsight[]>([
    {
      id: 'insight-1',
      title: 'Consistent errors in algebraic manipulation',
      description: 'You make similar mistakes when simplifying complex algebraic expressions across multiple topics.',
      severity: 'high',
      affectedTopics: ['Quadratic Equations', 'Polynomials', 'Inequalities'],
      recommendations: [
        'Practice step-by-step simplification exercises',
        'Review basic algebraic rules with AI tutor',
        'Attempt more mixed-problem sets'
      ],
      aiConfidence: 92,
      detectedAt: '3 days ago'
    },
    {
      id: 'insight-2',
      title: 'Geometry visualization needs improvement',
      description: 'Your performance drops significantly on geometry problems requiring spatial reasoning.',
      severity: 'medium',
      affectedTopics: ['Triangles', 'Circles', '3D Geometry'],
      recommendations: [
        'Use interactive geometry tools',
        'Practice diagram interpretation',
        'Review theorems with visual examples'
      ],
      aiConfidence: 85,
      detectedAt: '1 week ago'
    },
    {
      id: 'insight-3',
      title: 'Trigonometry fundamentals weak',
      description: 'Basic trigonometric identities and equations need reinforcement.',
      severity: 'high',
      affectedTopics: ['Trig Identities', 'Trig Equations'],
      recommendations: [
        'Memorize core identities',
        'Practice solving basic equations',
        'Use mnemonic devices for formulas'
      ],
      aiConfidence: 88,
      detectedAt: '2 weeks ago'
    }
  ]);

  // Quiz Analysis Data
  const [quizAnalysis, setQuizAnalysis] = useState<QuizAnalysis[]>([
    {
      id: 'quiz-1',
      date: '2024-01-15',
      topic: 'Algebra',
      score: 85,
      totalQuestions: 20,
      timeSpent: 1800,
      commonMistakes: ['Sign errors', 'Distribution mistakes'],
      averageTimePerQuestion: 45,
      accuracyByQuestionType: [
        { type: 'Multiple Choice', correct: 12, total: 15 },
        { type: 'Fill in Blank', correct: 5, total: 5 },
        { type: 'Step-by-step', correct: 3, total: 5 }
      ]
    },
    {
      id: 'quiz-2',
      date: '2024-01-10',
      topic: 'Geometry',
      score: 72,
      totalQuestions: 15,
      timeSpent: 1350,
      commonMistakes: ['Theorem application', 'Angle calculation'],
      averageTimePerQuestion: 52,
      accuracyByQuestionType: [
        { type: 'Multiple Choice', correct: 8, total: 10 },
        { type: 'Proof', correct: 2, total: 5 }
      ]
    },
    {
      id: 'quiz-3',
      date: '2024-01-05',
      topic: 'Statistics',
      score: 91,
      totalQuestions: 25,
      timeSpent: 2100,
      commonMistakes: ['Data interpretation'],
      averageTimePerQuestion: 42,
      accuracyByQuestionType: [
        { type: 'Multiple Choice', correct: 15, total: 15 },
        { type: 'Calculation', correct: 7, total: 10 }
      ]
    }
  ]);

  // Heatmap Data for Calendar
  const [heatmapData, setHeatmapData] = useState(() => {
    const data = [];
    const today = new Date();
    for (let i = 90; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      data.push({
        date: date.toISOString().split('T')[0],
        studyTime: Math.floor(Math.random() * 5),
        accuracy: 70 + Math.floor(Math.random() * 30)
      });
    }
    return data;
  });

  // Effects
  useEffect(() => {
    // Simulate loading data
    setIsLoading(true);
    
    const timer = setTimeout(() => {
      // Animate metric counters
      setMetrics(prev => prev.map(metric => ({
        ...metric,
        value: metric.id === 'overall-progress' ? 78 :
               metric.id === 'accuracy-rate' ? 85 :
               metric.id === 'study-time' ? 18.5 :
               metric.id === 'current-streak' ? 28 : 0
      })));
      
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  // Handlers
  const handleExportData = (format: 'pdf' | 'csv' | 'image') => {
    alert(`Exporting analytics data as ${format.toUpperCase()}...`);
    // In real app, this would generate and download the file
  };

  const handleRefreshData = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 1500);
  };

  const handleShareInsights = () => {
    alert('Sharing insights with teacher/guardian...');
  };

  const handleTakeAction = (action: string, topic?: string) => {
    alert(`Taking action: ${action} ${topic ? `on ${topic}` : ''}`);
  };

  // Helper Functions
  const getSeverityColor = (severity: string) => {
    switch(severity) {
      case 'high': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTrendIcon = (trend: number) => {
    if (trend > 0) return <TrendingUp className="w-4 h-4 text-green-500" />;
    if (trend < 0) return <TrendingDown className="w-4 h-4 text-red-500" />;
    return <div className="w-4 h-4 text-gray-400">—</div>;
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  };

  // Render Components
  const renderHeader = () => (
    <div className="mb-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Performance Analytics</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">
            AI-powered insights to track your learning progress and identify improvement areas
          </p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          <button
            onClick={() => setShowAIInsights(!showAIInsights)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center"
          >
            {showAIInsights ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
            AI Insights {showAIInsights ? 'On' : 'Off'}
          </button>
          
          <button
            onClick={handleRefreshData}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl"
            title="Refresh data"
          >
            <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>
      
      {/* Time Range Filter */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex space-x-2">
          {(['week', 'month', 'year', 'all'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-xl capitalize transition-colors ${
                timeRange === range
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => handleExportData('pdf')}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center"
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </button>
          
          <button
            onClick={handleShareInsights}
            className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl hover:shadow-lg transition-all"
          >
            <Share2 className="w-4 h-4 mr-2 inline" />
            Share Insights
          </button>
        </div>
      </div>
    </div>
  );

  const renderMetricsCards = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {metrics.map((metric) => (
        <div 
          key={metric.id}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow"
        >
          <div className="flex items-center justify-between mb-4">
            <div className={`w-12 h-12 bg-gradient-to-r ${metric.color} rounded-xl flex items-center justify-center`}>
              <div className="text-white">
                {metric.icon}
              </div>
            </div>
            
            <div className={`flex items-center px-3 py-1 rounded-full text-sm font-medium ${
              metric.changeType === 'increase' 
                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                : metric.changeType === 'decrease'
                ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
            }`}>
              {metric.changeType === 'increase' ? '+' : ''}{metric.change}{metric.unit}
              {metric.changeType === 'increase' ? <TrendingUp className="w-3 h-3 ml-1" /> :
               metric.changeType === 'decrease' ? <TrendingDown className="w-3 h-3 ml-1" /> : null}
            </div>
          </div>
          
          {isLoading ? (
            <div className="space-y-2">
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            </div>
          ) : (
            <>
              <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {metric.value}{metric.unit}
              </div>
              <div className="text-gray-600 dark:text-gray-300 font-medium">
                {metric.label}
              </div>
              
              {/* Progress Bar */}
              <div className="mt-4">
                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
                  <span>Progress</span>
                  <span>{Math.round((metric.value / metric.target) * 100)}%</span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${
                      metric.id === 'overall-progress' ? 'bg-gradient-to-r from-blue-500 to-cyan-500' :
                      metric.id === 'accuracy-rate' ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                      metric.id === 'study-time' ? 'bg-gradient-to-r from-purple-500 to-pink-500' :
                      'bg-gradient-to-r from-orange-500 to-yellow-500'
                    }`}
                    style={{ width: `${Math.min((metric.value / metric.target) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );

  const renderSkillMasteryRadar = () => (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg mb-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Skill Mastery Breakdown</h2>
          <p className="text-gray-600 dark:text-gray-400">Your proficiency across different subjects</p>
        </div>
        <button
          onClick={() => setFullscreenChart(fullscreenChart === 'radar' ? null : 'radar')}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
        >
          {fullscreenChart === 'radar' ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
        </button>
      </div>
      
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Radar Chart */}
        <div className={`${fullscreenChart === 'radar' ? 'col-span-2' : ''}`}>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={skillData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="subject" />
              <PolarRadiusAxis angle={30} domain={[0, 100]} />
              <Radar
                name="Mastery"
                dataKey="mastery"
                stroke="#3b82f6"
                fill="#3b82f6"
                fillOpacity={0.6}
              />
              <Tooltip
                formatter={(value) => [`${value}% mastery`, 'Mastery']}
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.75rem',
                  padding: '0.75rem'
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        
        {/* Mastery Bars */}
        <div className="space-y-4">
          <h3 className="font-bold text-gray-900 dark:text-white">Detailed Mastery Levels</h3>
          {skillData.map((skill) => (
            <div key={skill.subject} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: skill.color }}></div>
                  <span className="font-medium text-gray-900 dark:text-white">{skill.subject}</span>
                  <div className="flex items-center text-sm">
                    {getTrendIcon(skill.trend)}
                    <span className={`ml-1 ${skill.trend > 0 ? 'text-green-600' : skill.trend < 0 ? 'text-red-600' : 'text-gray-500'}`}>
                      {skill.trend > 0 ? '+' : ''}{skill.trend}%
                    </span>
                  </div>
                </div>
                <span className="font-bold text-gray-900 dark:text-white">{skill.mastery}%</span>
              </div>
              
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all duration-1000"
                  style={{ 
                    width: `${skill.mastery}%`,
                    backgroundColor: skill.color
                  }}
                />
              </div>
              
              {skill.improvementNeeded && (
                <div className="flex items-center text-sm text-red-600 dark:text-red-400">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  Needs improvement - last practiced {skill.lastPracticed}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderSubjectPerformance = () => (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg mb-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Subject Performance Over Time</h2>
          <p className="text-gray-600 dark:text-gray-400">Accuracy and study time trends</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span className="text-sm text-gray-600 dark:text-gray-400">Study Time</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-sm text-gray-600 dark:text-gray-400">Accuracy</span>
          </div>
        </div>
      </div>
      
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={timeSeriesData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis 
              dataKey="date" 
              stroke="#9ca3af"
              tick={{ fill: '#9ca3af' }}
            />
            <YAxis 
              yAxisId="left"
              stroke="#9ca3af"
              tick={{ fill: '#9ca3af' }}
              label={{ value: 'Study Time (hrs)', angle: -90, position: 'insideLeft' }}
            />
            <YAxis 
              yAxisId="right"
              orientation="right"
              stroke="#9ca3af"
              tick={{ fill: '#9ca3af' }}
              domain={[0, 100]}
              label={{ value: 'Accuracy (%)', angle: 90, position: 'insideRight' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                border: '1px solid #e5e7eb',
                borderRadius: '0.75rem',
                padding: '0.75rem'
              }}
              formatter={(value, name) => [
                name === 'studyTime' ? `${value} hours` : `${value}%`,
                name === 'studyTime' ? 'Study Time' : 'Accuracy'
              ]}
            />
            <Legend />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="studyTime"
              stroke="#3b82f6"
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
              name="Study Time"
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="accuracy"
              stroke="#10b981"
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
              name="Accuracy"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      
      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-gray-900 dark:to-gray-800 rounded-xl p-4">
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {Math.round(timeSeriesData.reduce((acc, day) => acc + day.studyTime, 0))} hrs
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Total study time this week</div>
        </div>
        
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-gray-900 dark:to-gray-800 rounded-xl p-4">
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {Math.round(timeSeriesData.reduce((acc, day) => acc + day.accuracy, 0) / timeSeriesData.length)}%
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Average accuracy</div>
        </div>
        
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-gray-900 dark:to-gray-800 rounded-xl p-4">
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {timeSeriesData.reduce((acc, day) => acc + day.topicsCovered, 0)}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Topics covered</div>
        </div>
      </div>
    </div>
  );

  const renderWeaknessDetection = () => (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg mb-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">AI Weakness Detection</h2>
          <p className="text-gray-600 dark:text-gray-400">Personalized insights to improve learning</p>
        </div>
        <div className="flex items-center space-x-2">
          <Brain className="w-5 h-5 text-blue-500" />
          <span className="text-sm text-blue-600 dark:text-blue-400 font-medium">
            {weaknessInsights.length} insights detected
          </span>
        </div>
      </div>
      
      <div className="space-y-4">
        {weaknessInsights.map((insight) => (
          <div 
            key={insight.id}
            className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-start space-x-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  insight.severity === 'high' ? 'bg-red-100 dark:bg-red-900/30' :
                  insight.severity === 'medium' ? 'bg-yellow-100 dark:bg-yellow-900/30' :
                  'bg-green-100 dark:bg-green-900/30'
                }`}>
                  {insight.severity === 'high' ? <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" /> :
                   insight.severity === 'medium' ? <AlertCircle className="w-6 h-6 text-yellow-600 dark:text-yellow-400" /> :
                   <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-1">
                    <h3 className="font-bold text-gray-900 dark:text-white">{insight.title}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(insight.severity)}`}>
                      {insight.severity.toUpperCase()} PRIORITY
                    </span>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300">{insight.description}</p>
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-sm text-gray-600 dark:text-gray-400">{insight.detectedAt}</div>
                <div className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                  AI Confidence: {insight.aiConfidence}%
                </div>
              </div>
            </div>
            
            {/* Affected Topics */}
            <div className="mb-4">
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Affected Topics:</div>
              <div className="flex flex-wrap gap-2">
                {insight.affectedTopics.map((topic, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm text-gray-700 dark:text-gray-300"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>
            
            {/* Recommendations */}
            <div>
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">AI Recommendations:</div>
              <div className="space-y-2">
                {insight.recommendations.map((recommendation, idx) => (
                  <div key={idx} className="flex items-center">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                    <span className="text-gray-700 dark:text-gray-300">{recommendation}</span>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex space-x-3 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => handleTakeAction('revise', insight.affectedTopics[0])}
                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl hover:shadow-lg transition-all"
              >
                <RefreshCw className="w-4 h-4 inline mr-2" />
                Revise Topics
              </button>
              <button
                onClick={() => handleTakeAction('practice', insight.affectedTopics[0])}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Practice Now
              </button>
              <button
                onClick={() => handleTakeAction('ask-ai', insight.affectedTopics[0])}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Ask AI Tutor
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderQuizAnalysis = () => (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg mb-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Assessment & Quiz Analysis</h2>
          <p className="text-gray-600 dark:text-gray-400">Detailed performance breakdown by quiz</p>
        </div>
        <button className="text-blue-600 hover:text-blue-700 dark:text-blue-400 font-medium">
          View All Quizzes →
        </button>
      </div>
      
      <div className="space-y-6">
        {quizAnalysis.map((quiz) => (
          <div key={quiz.id} className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white">{quiz.topic} Quiz</h3>
                <div className="flex items-center space-x-3 mt-1">
                  <span className="text-sm text-gray-600 dark:text-gray-400">{quiz.date}</span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">•</span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {quiz.totalQuestions} questions • {formatTime(quiz.timeSpent)}
                  </span>
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-3xl font-bold text-gray-900 dark:text-white">{quiz.score}%</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Score</div>
              </div>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6">
              {/* Score Distribution */}
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-3">Score Distribution</h4>
                <div className="h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                      <Pie
                        data={quiz.accuracyByQuestionType}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={(entry) => `${entry.type}: ${Math.round((entry.correct / entry.total) * 100)}%`}
                        outerRadius={60}
                        fill="#8884d8"
                        dataKey="correct"
                      >
                        {quiz.accuracyByQuestionType.map((_, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={[
                              '#3b82f6',
                              '#8b5cf6',
                              '#10b981',
                              '#f59e0b',
                              '#ef4444'
                            ][index % 5]} 
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value, name, props) => [
                          `${props.payload.correct}/${props.payload.total} correct`,
                          props.payload.type
                        ]}
                      />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </div>
              </div>
              
              {/* Common Mistakes */}
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-3">Common Mistakes</h4>
                <div className="space-y-2">
                  {quiz.commonMistakes.map((mistake, idx) => (
                    <div key={idx} className="flex items-center">
                      <XCircle className="w-4 h-4 text-red-500 mr-2" />
                      <span className="text-gray-700 dark:text-gray-300">{mistake}</span>
                    </div>
                  ))}
                </div>
                
                <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Avg time per question:</span>
                    <span className="font-medium text-gray-900 dark:text-white">{quiz.averageTimePerQuestion}s</span>
                  </div>
                </div>
              </div>
              
              {/* Performance Insights */}
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-3">Performance Insights</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Speed:</span>
                    <div className="flex items-center">
                      {quiz.averageTimePerQuestion < 45 ? 
                        <TrendingUp className="w-4 h-4 text-green-500 mr-1" /> :
                        <TrendingDown className="w-4 h-4 text-yellow-500 mr-1" />
                      }
                      <span className={`font-medium ${
                        quiz.averageTimePerQuestion < 45 ? 'text-green-600' : 'text-yellow-600'
                      }`}>
                        {quiz.averageTimePerQuestion < 45 ? 'Fast' : 'Needs Speed'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Accuracy:</span>
                    <div className="flex items-center">
                      {quiz.score >= 85 ? 
                        <TrendingUp className="w-4 h-4 text-green-500 mr-1" /> :
                        <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
                      }
                      <span className={`font-medium ${
                        quiz.score >= 85 ? 'text-green-600' :
                        quiz.score >= 70 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {quiz.score >= 85 ? 'Excellent' :
                         quiz.score >= 70 ? 'Good' : 'Needs Work'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                    <button
                      onClick={() => handleTakeAction('review-quiz', quiz.topic)}
                      className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl hover:shadow-lg transition-all"
                    >
                      Review This Quiz
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderLearningBehavior = () => (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg mb-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Learning Behavior Analytics</h2>
          <p className="text-gray-600 dark:text-gray-400">Study patterns and activity insights</p>
        </div>
        <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
          <Calendar className="w-5 h-5" />
        </button>
      </div>
      
      {/* Calendar Heatmap */}
      <div className="mb-6">
        <h3 className="font-bold text-gray-900 dark:text-white mb-4">90-Day Activity Heatmap</h3>
        <div className="grid grid-cols-13 gap-1">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
            <div key={day} className="text-center text-xs text-gray-600 dark:text-gray-400 py-2">
              {day}
            </div>
          ))}
          
          {Array(7).fill(null).map((_, idx) => (
            <div key={`empty-${idx}`}></div>
          ))}
          
          {heatmapData.map((day, idx) => (
            <div
              key={idx}
              className={`rounded-sm transition-colors ${
                day.studyTime === 0 ? 'bg-gray-100 dark:bg-gray-800' :
                day.studyTime === 1 ? 'bg-blue-200 dark:bg-blue-900/40' :
                day.studyTime === 2 ? 'bg-blue-300 dark:bg-blue-800/50' :
                day.studyTime === 3 ? 'bg-blue-400 dark:bg-blue-700/60' :
                'bg-blue-500 dark:bg-blue-600/70'
              }`}
              title={`${day.date}: ${day.studyTime} hours, ${day.accuracy}% accuracy`}
            >
              <div className="aspect-square"></div>
            </div>
          ))}
        </div>
        
        <div className="flex items-center justify-between mt-4 text-sm text-gray-600 dark:text-gray-400">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-gray-100 dark:bg-gray-800 rounded-sm"></div>
            <span>No activity</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-200 dark:bg-blue-900/40 rounded-sm"></div>
            <span>Light</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-400 dark:bg-blue-700/60 rounded-sm"></div>
            <span>Moderate</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-500 dark:bg-blue-600/70 rounded-sm"></div>
            <span>Heavy</span>
          </div>
        </div>
      </div>
      
      {/* Best Hours & Preferences */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-gray-900 dark:to-gray-800 rounded-xl p-4">
          <h3 className="font-bold text-gray-900 dark:text-white mb-3">Best Learning Hours</h3>
          <div className="space-y-2">
            {[
              { time: '9 AM - 11 AM', efficiency: 95 },
              { time: '2 PM - 4 PM', efficiency: 88 },
              { time: '7 PM - 9 PM', efficiency: 92 }
            ].map((slot, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">{slot.time}</span>
                <div className="flex items-center">
                  <div className="w-24 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mr-3">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"
                      style={{ width: `${slot.efficiency}%` }}
                    />
                  </div>
                  <span className="font-medium text-gray-900 dark:text-white">{slot.efficiency}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-gray-900 dark:to-gray-800 rounded-xl p-4">
          <h3 className="font-bold text-gray-900 dark:text-white mb-3">Content Preferences</h3>
          <div className="space-y-2">
            {[
              { type: 'Video Lessons', preference: 65 },
              { type: 'Interactive Exercises', preference: 85 },
              { type: 'Text-based Content', preference: 45 },
              { type: 'Gamified Quizzes', preference: 90 }
            ].map((pref, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">{pref.type}</span>
                <span className="font-medium text-gray-900 dark:text-white">{pref.preference}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderAITransparency = () => (
    <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500 rounded-2xl p-6 text-white mb-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">AI Transparency Panel</h2>
          <p className="text-blue-100">How AI analyzes and improves your learning</p>
        </div>
        <Brain className="w-8 h-8" />
      </div>
      
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white/20 p-4 rounded-xl">
          <h3 className="font-bold text-lg mb-3">How AI Evaluates</h3>
          <ul className="space-y-2">
            <li className="flex items-center">
              <CheckCircle className="w-4 h-4 mr-2" />
              <span>Pattern recognition across sessions</span>
            </li>
            <li className="flex items-center">
              <CheckCircle className="w-4 h-4 mr-2" />
              <span>Comparative performance analysis</span>
            </li>
            <li className="flex items-center">
              <CheckCircle className="w-4 h-4 mr-2" />
              <span>Time vs accuracy optimization</span>
            </li>
          </ul>
        </div>
        
        <div className="bg-white/20 p-4 rounded-xl">
          <h3 className="font-bold text-lg mb-3">Why Your Path Changes</h3>
          <ul className="space-y-2">
            <li className="flex items-center">
              <Sparkles className="w-4 h-4 mr-2" />
              <span>Adjusting to learning pace</span>
            </li>
            <li className="flex items-center">
              <Sparkles className="w-4 h-4 mr-2" />
              <span>Focusing on weak areas</span>
            </li>
            <li className="flex items-center">
              <Sparkles className="w-4 h-4 mr-2" />
              <span>Building on strengths</span>
            </li>
          </ul>
        </div>
        
        <div className="bg-white/20 p-4 rounded-xl">
          <h3 className="font-bold text-lg mb-3">Confidence Scores</h3>
          <p className="text-blue-100 mb-3">
            AI confidence scores (85-99%) indicate reliability of insights
          </p>
          <div className="flex items-center justify-center">
            <div className="text-center">
              <div className="text-4xl font-bold">92%</div>
              <div className="text-sm text-blue-100">Average AI Confidence</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderMotivationalPanel = () => (
    <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl p-6 text-white mb-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold mb-2">🚀 You're Improving Faster Than Last Week!</h2>
          <p className="text-emerald-100">
            Your accuracy improved by 8.2% this week. Just one more revision to master Algebra!
          </p>
        </div>
        <div className="hidden md:block">
          <Award className="w-12 h-12" />
        </div>
      </div>
      
      <div className="grid md:grid-cols-3 gap-4 mt-6">
        <button
          onClick={() => handleTakeAction('revise')}
          className="px-4 py-3 bg-white text-green-600 font-bold rounded-xl hover:bg-gray-100 transition-colors"
        >
          Revise Now
        </button>
        <button
          onClick={() => handleTakeAction('practice')}
          className="px-4 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors"
        >
          Practice More
        </button>
        <button
          onClick={() => handleTakeAction('share-progress')}
          className="px-4 py-3 bg-transparent border-2 border-white text-white rounded-xl hover:bg-white/10 transition-colors"
        >
          Share Progress
        </button>
      </div>
    </div>
  );

  // Fullscreen Chart Modal
  if (fullscreenChart) {
    return (
      <div className="fixed inset-0 z-50 bg-white dark:bg-gray-900 p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {fullscreenChart === 'radar' ? 'Skill Mastery Radar Chart' : 'Fullscreen Chart'}
          </h2>
          <button
            onClick={() => setFullscreenChart(null)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
          >
            <XCircle className="w-6 h-6" />
          </button>
        </div>
        <div className="h-[calc(100vh-80px)]">
          {fullscreenChart === 'radar' && (
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={skillData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" />
                <PolarRadiusAxis angle={30} domain={[0, 100]} />
                <Radar
                  name="Mastery"
                  dataKey="mastery"
                  stroke="#3b82f6"
                  fill="#3b82f6"
                  fillOpacity={0.6}
                />
                <Tooltip />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 p-4 lg:p-8">
      {/* Header */}
      {renderHeader()}
      
      {/* Metrics Overview */}
      {renderMetricsCards()}
      
      {/* Main Analytics Content */}
      <div className="space-y-8">
        {/* AI Transparency Panel */}
        {showAIInsights && renderAITransparency()}
        
        {/* Skill Mastery */}
        {renderSkillMasteryRadar()}
        
        {/* Subject Performance */}
        {renderSubjectPerformance()}
        
        {/* Weakness Detection */}
        {showAIInsights && renderWeaknessDetection()}
        
        {/* Quiz Analysis */}
        {renderQuizAnalysis()}
        
        {/* Learning Behavior */}
        {renderLearningBehavior()}
        
        {/* Motivational Panel */}
        {renderMotivationalPanel()}
      </div>
      
      {/* Mobile Bottom CTA */}
      <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4 lg:hidden">
        <div className="flex space-x-3">
          <button className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl">
            Improve Now
          </button>
          <button className="px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-xl">
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PerformanceAnalytics;
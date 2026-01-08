// src/pages/Dashboard/StudentDashboard.tsx
import React, { useState, useEffect } from 'react';
import { 
  Clock,
  CheckCircle,
  PlayCircle,
  Calendar,
  Zap,
  TrendingUp,
  BookOpen,
  Award,
  MoreVertical,
  Filter,
  Download,
  Trophy,
  TrendingDown,
  Users,
  X,
  Target
} from 'lucide-react';

// Type Definitions
interface DashboardStat {
  id: number;
  label: string;
  value: string | number;
  change: string;
  icon: React.ReactNode;
  color: string;
}

interface LearningTask {
  id: number;
  subject: string;
  title: string;
  description: string;
  progress: number;
  duration: string;
  dueDate: string;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
}

interface LearningModule {
  id: number;
  title: string;
  subject: string;
  description: string;
  progress: number;
  duration: string;
  status: 'completed' | 'current' | 'upcoming' | 'locked';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

interface Achievement {
  id: number;
  title: string;
  description: string;
  icon: React.ReactNode;
  earned: boolean;
  dateEarned?: string;
  xp: number;
}

interface SkillData {
  subject: string;
  score: number;
  trend: 'up' | 'down' | 'stable';
}

const StudentDashboard: React.FC = () => {
  // State Management
  const [greeting, setGreeting] = useState('');
  const [userName, setUserName] = useState('Student');

  // Dashboard Stats
  const [stats, setStats] = useState<DashboardStat[]>([
    {
      id: 1,
      label: 'XP Points',
      value: 0,
      change: '+420 today',
      icon: <Zap className="w-6 h-6" />,
      color: 'from-yellow-500 to-orange-500'
    },
    {
      id: 2,
      label: 'Current Streak',
      value: 0,
      change: '+2 days',
      icon: <TrendingUp className="w-6 h-6" />,
      color: 'from-green-500 to-emerald-500'
    },
    {
      id: 3,
      label: 'Lessons Today',
      value: 0,
      change: '2 of 5 completed',
      icon: <BookOpen className="w-6 h-6" />,
      color: 'from-blue-500 to-cyan-500'
    },
    {
      id: 4,
      label: 'Mastery Level',
      value: 0,
      change: '+5% this week',
      icon: <Award className="w-6 h-6" />,
      color: 'from-purple-500 to-pink-500'
    }
  ]);

  // Learning Tasks
  const [tasks, setTasks] = useState<LearningTask[]>([
    {
      id: 1,
      subject: 'Mathematics',
      title: 'Quadratic Equations',
      description: 'Solve complex quadratic equations with real-world applications',
      progress: 75,
      duration: '45 min',
      dueDate: 'Today, 4:00 PM',
      priority: 'high',
      completed: false
    },
    {
      id: 2,
      subject: 'Physics',
      title: 'Newton\'s Laws',
      description: 'Understanding motion and forces',
      progress: 100,
      duration: '30 min',
      dueDate: 'Completed',
      priority: 'medium',
      completed: true
    },
    {
      id: 3,
      subject: 'Computer Science',
      title: 'Python Functions',
      description: 'Create and use functions in Python',
      progress: 30,
      duration: '60 min',
      dueDate: 'Tomorrow, 10:00 AM',
      priority: 'medium',
      completed: false
    },
    {
      id: 4,
      subject: 'History',
      title: 'World War II',
      description: 'Major events and consequences',
      progress: 0,
      duration: '50 min',
      dueDate: 'Friday, 2:00 PM',
      priority: 'low',
      completed: false
    }
  ]);

  // Learning Path Modules
  const [learningPath, setLearningPath] = useState<LearningModule[]>([
    {
      id: 1,
      title: 'Algebra Basics',
      subject: 'Mathematics',
      description: 'Introduction to algebraic expressions',
      progress: 100,
      duration: '4 hours',
      status: 'completed',
      difficulty: 'beginner'
    },
    {
      id: 2,
      title: 'Quadratic Equations',
      subject: 'Mathematics',
      description: 'Solving equations of degree 2',
      progress: 75,
      duration: '6 hours',
      status: 'current',
      difficulty: 'intermediate'
    },
    {
      id: 3,
      title: 'Calculus Intro',
      subject: 'Mathematics',
      description: 'Limits and derivatives',
      progress: 0,
      duration: '8 hours',
      status: 'upcoming',
      difficulty: 'advanced'
    },
    {
      id: 4,
      title: 'Statistics',
      subject: 'Mathematics',
      description: 'Data analysis and probability',
      progress: 0,
      duration: '5 hours',
      status: 'locked',
      difficulty: 'intermediate'
    }
  ]);

  // Achievements
  const [achievements, setAchievements] = useState<Achievement[]>([
    {
      id: 1,
      title: 'Early Bird',
      description: 'Complete 5 lessons before 8 AM',
      icon: <Clock className="w-6 h-6" />,
      earned: true,
      dateEarned: '2024-01-15',
      xp: 250
    },
    {
      id: 2,
      title: 'Math Master',
      description: 'Achieve 90%+ in all math quizzes',
      icon: <Target className="w-6 h-6" />,
      earned: true,
      dateEarned: '2024-01-20',
      xp: 500
    },
    {
      id: 3,
      title: 'Consistent Learner',
      description: 'Maintain 30-day streak',
      icon: <TrendingUp className="w-6 h-6" />,
      earned: false,
      xp: 750
    },
    {
      id: 4,
      title: 'Quick Learner',
      description: 'Complete lessons 50% faster than average',
      icon: <Zap className="w-6 h-6" />,
      earned: false,
      xp: 1000
    }
  ]);

  // Skill Analytics
  const [skills, setSkills] = useState<SkillData[]>([
    { subject: 'Mathematics', score: 85, trend: 'up' },
    { subject: 'Physics', score: 72, trend: 'up' },
    { subject: 'Chemistry', score: 68, trend: 'stable' },
    { subject: 'Computer Science', score: 91, trend: 'up' },
    { subject: 'English', score: 78, trend: 'down' },
    { subject: 'History', score: 65, trend: 'up' }
  ]);

  // Effects
  useEffect(() => {
    // Set greeting based on time of day
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');

    // Animate stat counters
    const intervals = stats.map((stat, index) => {
      return setInterval(() => {
        setStats(prev => prev.map((s, i) => 
          i === index && typeof s.value === 'number' && s.value < getTargetValue(s.id) 
            ? { ...s, value: s.value + getIncrement(s.id) }
            : s
        ));
      }, 50);
    });

    // Load user data from localStorage
    const savedName = localStorage.getItem('user_name') || 'Student';
    setUserName(savedName);

    return () => intervals.forEach(clearInterval);
  }, []);

  const getTargetValue = (id: number): number => {
    switch(id) {
      case 1: return 15420;
      case 2: return 28;
      case 3: return 2;
      case 4: return 78;
      default: return 0;
    }
  };

  const getIncrement = (id: number): number => {
    switch(id) {
      case 1: return 120;
      case 2: return 1;
      case 3: return 1;
      case 4: return 2;
      default: return 1;
    }
  };

  // Handlers
  const handleCompleteTask = (taskId: number) => {
    setTasks(prev => prev.map(task =>
      task.id === taskId ? { ...task, completed: true, progress: 100 } : task
    ));
  };

  const handleStartLesson = (moduleId: number) => {
    alert(`Starting lesson ${moduleId}`);
    // Navigation logic would go here
  };

  // Helper functions
  const formatNumber = (num: number): string => {
    if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
    return num.toString();
  };

  const getPriorityColor = (priority: string) => {
    switch(priority) {
      case 'high': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch(difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'advanced': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'completed': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'current': return <PlayCircle className="w-5 h-5 text-blue-500 animate-pulse" />;
      case 'upcoming': return <Clock className="w-5 h-5 text-gray-400" />;
      case 'locked': return <X className="w-5 h-5 text-gray-400" />;
      default: return null;
    }
  };

  // Render components
  const renderStatsCards = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat) => (
        <div 
          key={stat.id}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow"
        >
          <div className="flex items-center justify-between mb-4">
            <div className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-xl flex items-center justify-center`}>
              <div className="text-white">
                {stat.icon}
              </div>
            </div>
            <span className={`text-sm font-medium px-3 py-1 rounded-full ${
              stat.change.includes('+') 
                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
            }`}>
              {stat.change}
            </span>
          </div>
          
          <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {typeof stat.value === 'number' ? formatNumber(stat.value) : stat.value}
          </div>
          <div className="text-gray-600 dark:text-gray-300 font-medium">
            {stat.label}
          </div>
        </div>
      ))}
    </div>
  );

  const renderLearningPath = () => (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Learning Path</h3>
          <p className="text-gray-600 dark:text-gray-400">Your personalized AI-generated roadmap</p>
        </div>
        <button className="text-blue-600 hover:text-blue-700 dark:text-blue-400 font-medium">
          View Full Path →
        </button>
      </div>

      <div className="space-y-4">
        {learningPath.map((module) => (
          <div 
            key={module.id}
            className={`p-4 rounded-xl border-2 transition-all ${
              module.status === 'current'
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                : module.status === 'completed'
                ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                : 'border-gray-200 dark:border-gray-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  module.status === 'completed' ? 'bg-green-100 dark:bg-green-900/30' :
                  module.status === 'current' ? 'bg-blue-100 dark:bg-blue-900/30' :
                  'bg-gray-100 dark:bg-gray-700'
                }`}>
                  {getStatusIcon(module.status)}
                </div>
                
                <div>
                  <div className="flex items-center space-x-3">
                    <h4 className="font-semibold text-gray-900 dark:text-white">{module.title}</h4>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${getDifficultyColor(module.difficulty)}`}>
                      {module.difficulty}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{module.subject} • {module.duration}</p>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className="w-32">
                  <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
                    <span>Progress</span>
                    <span>{module.progress}%</span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${
                        module.status === 'completed' ? 'bg-green-500' :
                        module.status === 'current' ? 'bg-blue-500' :
                        'bg-gray-400'
                      }`}
                      style={{ width: `${module.progress}%` }}
                    />
                  </div>
                </div>
                
                {module.status === 'current' && (
                  <button
                    onClick={() => handleStartLesson(module.id)}
                    className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-md transition-all"
                  >
                    Continue
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderTodayTasks = () => (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Today's Tasks</h3>
          <p className="text-gray-600 dark:text-gray-400">Your assignments and lessons for today</p>
        </div>
        <span className="px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 rounded-full text-sm font-medium">
          {tasks.filter(t => t.completed).length}/{tasks.length} completed
        </span>
      </div>

      <div className="space-y-4">
        {tasks.map((task) => (
          <div 
            key={task.id}
            className={`p-4 rounded-xl border-2 transition-all ${
              task.completed
                ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                : task.priority === 'high'
                ? 'border-red-500 bg-red-50 dark:bg-red-900/20'
                : 'border-gray-200 dark:border-gray-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => handleCompleteTask(task.id)}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    task.completed
                      ? 'bg-green-500 text-white'
                      : 'border-2 border-gray-300 dark:border-gray-600'
                  }`}
                >
                  {task.completed && <CheckCircle className="w-5 h-5" />}
                </button>
                
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${getPriorityColor(task.priority)}`}>
                      {task.priority} priority
                    </span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">{task.subject}</span>
                  </div>
                  
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-1">{task.title}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{task.description}</p>
                  
                  <div className="flex items-center space-x-4 text-sm">
                    <div className="flex items-center text-gray-600 dark:text-gray-400">
                      <Clock className="w-4 h-4 mr-1" />
                      {task.duration}
                    </div>
                    <div className="flex items-center text-gray-600 dark:text-gray-400">
                      <Calendar className="w-4 h-4 mr-1" />
                      {task.dueDate}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className="w-32">
                  <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
                    <span>Progress</span>
                    <span>{task.progress}%</span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${
                        task.completed ? 'bg-green-500' :
                        task.priority === 'high' ? 'bg-red-500' :
                        task.priority === 'medium' ? 'bg-yellow-500' :
                        'bg-blue-500'
                      }`}
                      style={{ width: `${task.progress}%` }}
                    />
                  </div>
                </div>
                
                {!task.completed && (
                  <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                    <MoreVertical className="w-5 h-5 text-gray-500" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderSkillAnalytics = () => (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Skill Analytics</h3>
          <p className="text-gray-600 dark:text-gray-400">Your performance across subjects</p>
        </div>
        <div className="flex space-x-2">
          <button className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg flex items-center">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </button>
          <button className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg flex items-center">
            <Download className="w-4 h-4 mr-2" />
            Export
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {/* Skill Bars */}
        <div className="space-y-4">
          {skills.map((skill) => (
            <div key={skill.subject} className="space-y-2">
              <div className="flex justify-between">
                <span className="font-medium text-gray-900 dark:text-white">{skill.subject}</span>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-gray-900 dark:text-white">{skill.score}%</span>
                  {skill.trend === 'up' && <TrendingUp className="w-4 h-4 text-green-500" />}
                  {skill.trend === 'down' && <TrendingDown className="w-4 h-4 text-red-500" />}
                  {skill.trend === 'stable' && <div className="w-4 h-4 text-gray-400">—</div>}
                </div>
              </div>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full ${
                    skill.score >= 80 ? 'bg-green-500' :
                    skill.score >= 60 ? 'bg-yellow-500' :
                    'bg-red-500'
                  }`}
                  style={{ width: `${skill.score}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Radar Chart Simulation */}
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-gray-900 dark:to-gray-800 rounded-xl p-6">
          <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Mastery Overview</h4>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg">
              <div className="text-2xl font-bold text-green-600">85%</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Math</div>
            </div>
            <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">72%</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Science</div>
            </div>
            <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">91%</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Tech</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderGamification = () => (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Achievements</h3>
          <p className="text-gray-600 dark:text-gray-400">Earn badges and climb leaderboards</p>
        </div>
        <button className="text-blue-600 hover:text-blue-700 dark:text-blue-400 font-medium">
          View All →
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {achievements.map((achievement) => (
          <div 
            key={achievement.id}
            className={`p-4 rounded-xl text-center transition-all ${
              achievement.earned
                ? 'bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border-2 border-yellow-200 dark:border-yellow-800'
                : 'bg-gray-50 dark:bg-gray-700/50 border-2 border-gray-200 dark:border-gray-700 opacity-60'
            }`}
          >
            <div className={`w-12 h-12 mx-auto mb-3 rounded-full flex items-center justify-center ${
              achievement.earned
                ? 'bg-gradient-to-r from-yellow-400 to-orange-400'
                : 'bg-gray-300 dark:bg-gray-600'
            }`}>
              <div className={achievement.earned ? 'text-white' : 'text-gray-500'}>
                {achievement.icon}
              </div>
            </div>
            
            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">{achievement.title}</h4>
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">{achievement.description}</p>
            
            <div className={`text-sm font-medium ${
              achievement.earned ? 'text-yellow-600 dark:text-yellow-400' : 'text-gray-500'
            }`}>
              {achievement.xp} XP
            </div>
          </div>
        ))}
      </div>

      {/* Leaderboard Preview */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-gray-900 dark:to-gray-800 rounded-xl p-4">
        <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
          <Trophy className="w-5 h-5 mr-2 text-yellow-500" />
          Weekly Leaderboard
        </h4>
        <div className="space-y-2">
          {[1, 2, 3].map((rank) => (
            <div key={rank} className="flex items-center justify-between p-2 hover:bg-white/50 dark:hover:bg-gray-800/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  rank === 1 ? 'bg-yellow-100 text-yellow-800' :
                  rank === 2 ? 'bg-gray-100 text-gray-800' :
                  'bg-orange-100 text-orange-800'
                }`}>
                  {rank}
                </div>
                <span className="font-medium text-gray-900 dark:text-white">
                  {rank === 1 ? 'You' : `Student ${rank}`}
                </span>
              </div>
              <div className="font-bold text-gray-900 dark:text-white">
                {15000 - (rank - 1) * 2000} XP
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-2">
          {greeting}, <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">{userName}</span>! 👋
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Here's your personalized learning dashboard for today
        </p>
      </div>

      {/* Stats Grid */}
      <div className="mb-8">
        {renderStatsCards()}
      </div>

      {/* Two Column Layout */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-8">
          {renderLearningPath()}
          {renderTodayTasks()}
        </div>

        {/* Right Column */}
        <div className="space-y-8">
          {renderSkillAnalytics()}
          {renderGamification()}
          
          {/* Quick Actions */}
          <div className="bg-gradient-to-br from-blue-600 via-purple-600 to-cyan-500 rounded-2xl p-6 text-white">
            <h3 className="text-xl font-bold mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button className="w-full flex items-center justify-between p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-colors">
                <span>Start New Lesson</span>
                <PlayCircle className="w-5 h-5" />
              </button>
              <button className="w-full flex items-center justify-between p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-colors">
                <span>Review Progress</span>
                <TrendingUp className="w-5 h-5" />
              </button>
              <button className="w-full flex items-center justify-between p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-colors">
                <span>Join Study Group</span>
                <Users className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default StudentDashboard;
// src/pages/Parent/ParentDashboard.tsx
import React, { useState, useEffect } from 'react';
import { 
  Users, TrendingUp, Calendar, Clock, Award, BookOpen, Target,
  AlertCircle, CheckCircle, Download, Bell, MessageSquare, Filter,
  ChevronDown, ChevronUp, Eye, FileText, BarChart3, PieChart,
  Lightbulb, Clock as ClockIcon, CalendarDays, Star, Zap,
  Shield, Heart, Home, BookMarked
} from 'lucide-react';

// ==================== TYPES ====================
interface Child {
  id: string;
  name: string;
  avatar: string;
  grade: string;
  age: number;
  school: string;
}

interface SubjectPerformance {
  subject: string;
  score: number;
  improvement: number;
  status: 'excellent' | 'good' | 'needs_attention';
  lastAssessment: Date;
}

interface LearningBehavior {
  date: string;
  studyTime: number;
  completedLessons: number;
  streak: boolean;
}

interface Assignment {
  id: string;
  title: string;
  subject: string;
  dueDate: Date;
  completed: boolean;
  score?: number;
  submittedDate?: Date;
}

interface AIInsight {
  id: string;
  type: 'strength' | 'improvement' | 'recommendation' | 'milestone';
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  action?: string;
}

interface Report {
  id: string;
  period: string;
  title: string;
  summary: string;
  generatedDate: Date;
  downloadUrl: string;
}

interface Notification {
  id: string;
  type: 'achievement' | 'alert' | 'reminder' | 'update';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  urgent: boolean;
}

// ==================== DUMMY DATA ====================
const CHILDREN: Child[] = [
  { id: '1', name: 'Emma Johnson', avatar: 'EJ', grade: '8th Grade', age: 13, school: 'Lincoln Middle School' },
  { id: '2', name: 'Noah Wilson', avatar: 'NW', grade: '5th Grade', age: 10, school: 'Maple Elementary' },
];

const SUBJECTS_PERFORMANCE: SubjectPerformance[] = [
  { subject: 'Mathematics', score: 92, improvement: 15, status: 'excellent', lastAssessment: new Date('2024-01-20') },
  { subject: 'Science', score: 85, improvement: 8, status: 'good', lastAssessment: new Date('2024-01-18') },
  { subject: 'English', score: 88, improvement: 12, status: 'good', lastAssessment: new Date('2024-01-15') },
  { subject: 'History', score: 78, improvement: -2, status: 'needs_attention', lastAssessment: new Date('2024-01-19') },
  { subject: 'Computer Science', score: 95, improvement: 20, status: 'excellent', lastAssessment: new Date('2024-01-22') },
];

const LEARNING_BEHAVIOR: LearningBehavior[] = [
  { date: 'Mon', studyTime: 120, completedLessons: 4, streak: true },
  { date: 'Tue', studyTime: 90, completedLessons: 3, streak: true },
  { date: 'Wed', studyTime: 60, completedLessons: 2, streak: true },
  { date: 'Thu', studyTime: 150, completedLessons: 5, streak: true },
  { date: 'Fri', studyTime: 45, completedLessons: 1, streak: true },
  { date: 'Sat', studyTime: 180, completedLessons: 6, streak: true },
  { date: 'Sun', studyTime: 75, completedLessons: 2, streak: true },
];

const ASSIGNMENTS: Assignment[] = [
  { id: '1', title: 'Algebra Homework', subject: 'Mathematics', dueDate: new Date('2024-01-25'), completed: true, score: 95, submittedDate: new Date('2024-01-24') },
  { id: '2', title: 'Science Project', subject: 'Science', dueDate: new Date('2024-01-28'), completed: false, score: undefined },
  { id: '3', title: 'Book Report', subject: 'English', dueDate: new Date('2024-01-26'), completed: true, score: 88, submittedDate: new Date('2024-01-25') },
  { id: '4', title: 'History Quiz', subject: 'History', dueDate: new Date('2024-01-30'), completed: false, score: undefined },
  { id: '5', title: 'Coding Assignment', subject: 'Computer Science', dueDate: new Date('2024-01-29'), completed: true, score: 98, submittedDate: new Date('2024-01-27') },
];

const AI_INSIGHTS: AIInsight[] = [
  { id: '1', type: 'strength', title: 'Strong in Mathematics', description: 'Emma shows excellent problem-solving skills in Algebra and Geometry', priority: 'low', action: 'Encourage advanced topics' },
  { id: '2', type: 'improvement', title: 'History Revision Needed', description: 'Understanding of World War II topics needs reinforcement', priority: 'medium', action: 'Schedule extra reading time' },
  { id: '3', type: 'recommendation', title: 'Science Practice Recommended', description: 'Chemistry formulas need more practice for better retention', priority: 'medium', action: 'Request practice worksheets' },
  { id: '4', type: 'milestone', title: '7-Day Learning Streak!', description: 'Emma has maintained perfect consistency this week', priority: 'low', action: 'Celebrate this achievement' },
];

const REPORTS: Report[] = [
  { id: '1', period: 'January 2024', title: 'Monthly Progress Report', summary: 'Excellent progress in Mathematics and Computer Science. History needs attention.', generatedDate: new Date('2024-01-31'), downloadUrl: '#' },
  { id: '2', period: 'December 2023', title: 'Monthly Progress Report', summary: 'Consistent improvement across all subjects. Great work on Science projects.', generatedDate: new Date('2023-12-31'), downloadUrl: '#' },
  { id: '3', period: 'Weekly', title: 'Week 3 Summary', summary: 'Improved focus during study sessions. Completed all assignments on time.', generatedDate: new Date('2024-01-20'), downloadUrl: '#' },
];

const NOTIFICATIONS: Notification[] = [
  { id: '1', type: 'achievement', title: 'New Achievement Unlocked!', message: 'Emma earned the "Math Wizard" badge for perfect Algebra scores', timestamp: new Date(), read: false, urgent: false },
  { id: '2', type: 'alert', title: 'Missed Study Session', message: 'Emma missed her scheduled study time yesterday evening', timestamp: new Date(Date.now() - 86400000), read: true, urgent: false },
  { id: '3', type: 'reminder', title: 'Upcoming Parent-Teacher Meeting', message: 'Scheduled for Friday, February 2nd at 4:00 PM', timestamp: new Date(Date.now() - 172800000), read: true, urgent: true },
  { id: '4', type: 'update', title: 'Weekly Report Available', message: 'Emma\'s weekly learning report is now available for review', timestamp: new Date(Date.now() - 259200000), read: true, urgent: false },
];

// ==================== COMPONENTS ====================

// 1. Dashboard Overview Component
const DashboardOverview: React.FC<{ child: Child }> = ({ child }) => {
  const stats = {
    overallProgress: 87,
    weeklyStudyTime: 720, // minutes
    currentStreak: 7,
    assignmentsCompleted: 3,
    totalAssignments: 5,
    attendance: 96,
    engagement: 89,
  };

  return (
    <div className="mb-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Parent Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400">Monitor and support your child's learning journey</p>
      </div>

      {/* Child Profile */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white text-2xl font-bold">
                {child.avatar}
              </div>
              <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-green-500 rounded-full border-4 border-white dark:border-gray-900 flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-white" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{child.name}</h2>
              <div className="flex items-center gap-4 mt-2">
                <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 rounded-full text-sm font-medium">
                  {child.grade}
                </span>
                <span className="text-gray-600 dark:text-gray-400">{child.age} years old</span>
                <span className="text-gray-600 dark:text-gray-400">{child.school}</span>
              </div>
            </div>
          </div>
          <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700">
            <MessageSquare className="w-4 h-4" />
            Message Teacher
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-green-100 dark:bg-green-900/30">
              <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div className="text-xs font-medium px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 rounded-full">
              +8% this month
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{stats.overallProgress}%</div>
          <div className="text-gray-600 dark:text-gray-400 mb-3">Overall Progress</div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div 
              className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-500"
              style={{ width: `${stats.overallProgress}%` }}
            />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/30">
              <Clock className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="text-xs font-medium px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 rounded-full">
              Weekly average
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{Math.floor(stats.weeklyStudyTime / 60)}h</div>
          <div className="text-gray-600 dark:text-gray-400 mb-3">Study Time</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {Math.floor(stats.weeklyStudyTime / 60)} hours {stats.weeklyStudyTime % 60} minutes
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-orange-100 dark:bg-orange-900/30">
              <Award className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
            <div className="text-xs font-medium px-3 py-1 bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 rounded-full">
              Current streak
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{stats.currentStreak} days</div>
          <div className="text-gray-600 dark:text-gray-400 mb-3">Learning Streak</div>
          <div className="text-sm text-green-600 dark:text-green-400 flex items-center gap-1">
            <Zap className="w-4 h-4" />
            Keep it up!
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-900/30">
              <BookOpen className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="text-xs font-medium px-3 py-1 bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400 rounded-full">
              This week
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{stats.assignmentsCompleted}/{stats.totalAssignments}</div>
          <div className="text-gray-600 dark:text-gray-400 mb-3">Assignments Completed</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {Math.round((stats.assignmentsCompleted / stats.totalAssignments) * 100)}% completion rate
          </div>
        </div>
      </div>

      {/* Simple Insight Banner */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/10 dark:to-emerald-900/10 rounded-2xl p-6 border border-green-200 dark:border-green-700">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-full bg-gradient-to-r from-green-500 to-emerald-500">
            <Lightbulb className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-gray-900 dark:text-white">Quick Insight</h3>
              <span className="px-2 py-1 bg-white/50 dark:bg-gray-800/50 text-green-800 dark:text-green-400 text-xs rounded-full">
                Positive
              </span>
            </div>
            <p className="text-gray-700 dark:text-gray-300">
              <span className="font-medium">{child.name}</span> is showing <span className="font-medium text-green-600 dark:text-green-400">excellent progress in Mathematics</span> 
              and maintaining a <span className="font-medium">strong learning streak</span>. 
              Great consistency this week!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// 2. Subject Performance Component
const SubjectPerformance: React.FC = () => {
  const [expandedSubject, setExpandedSubject] = useState<string | null>(null);

  const getStatusColor = (status: SubjectPerformance['status']) => {
    switch (status) {
      case 'excellent': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'good': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'needs_attention': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
    }
  };

  const getStatusIcon = (status: SubjectPerformance['status']) => {
    switch (status) {
      case 'excellent': return <CheckCircle className="w-4 h-4" />;
      case 'good': return <TrendingUp className="w-4 h-4" />;
      case 'needs_attention': return <AlertCircle className="w-4 h-4" />;
    }
  };

  const getStatusText = (status: SubjectPerformance['status']) => {
    switch (status) {
      case 'excellent': return 'Doing Well';
      case 'good': return 'On Track';
      case 'needs_attention': return 'Needs Attention';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 mb-8">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Subject Performance</h3>
            <p className="text-gray-600 dark:text-gray-400">How your child is doing in each subject</p>
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Last updated: {new Date().toLocaleDateString()}
          </div>
        </div>

        {/* Performance Bars */}
        <div className="space-y-6">
          {SUBJECTS_PERFORMANCE.map((subject) => (
            <div key={subject.subject} className="space-y-3">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center text-white font-semibold">
                    {subject.subject.charAt(0)}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">{subject.subject}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      Last test: {subject.lastAssessment.toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">{subject.score}%</div>
                    <div className={`text-sm flex items-center gap-1 ${subject.improvement >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                      {subject.improvement >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingUp className="w-3 h-3 transform rotate-180" />}
                      {subject.improvement >= 0 ? '+' : ''}{subject.improvement}%
                    </div>
                  </div>
                  <button
                    onClick={() => setExpandedSubject(expandedSubject === subject.subject ? null : subject.subject)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                  >
                    {expandedSubject === subject.subject ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                  <span>Performance</span>
                  <span>{subject.score}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div 
                    className={`h-full rounded-full ${
                      subject.score >= 90 ? 'bg-green-500' :
                      subject.score >= 80 ? 'bg-blue-500' : 'bg-yellow-500'
                    }`}
                    style={{ width: `${subject.score}%` }}
                  />
                </div>
                <div className="flex justify-between">
                  <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(subject.status)}`}>
                    {getStatusIcon(subject.status)}
                    {getStatusText(subject.status)}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {subject.score >= 90 ? 'Excellent' : subject.score >= 80 ? 'Good' : 'Needs Support'}
                  </span>
                </div>
              </div>

              {expandedSubject === subject.subject && (
                <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 rounded-lg mt-2">
                  <div className="flex items-start gap-3">
                    <Lightbulb className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white mb-1">What This Means</div>
                      <p className="text-gray-700 dark:text-gray-300 text-sm">
                        {subject.score >= 90 
                          ? `Your child is excelling in ${subject.subject}. They show strong understanding of concepts and consistent performance.`
                          : subject.score >= 80 
                          ? `Your child is performing well in ${subject.subject}. They understand most concepts and are making steady progress.`
                          : `Your child may need additional support in ${subject.subject}. Consider reviewing concepts together or scheduling extra practice.`
                        }
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// 3. Strengths & Improvement Areas Component
const StrengthsAndImprovements: React.FC = () => {
  const strengths = AI_INSIGHTS.filter(i => i.type === 'strength');
  const improvements = AI_INSIGHTS.filter(i => i.type === 'improvement');
  const recommendations = AI_INSIGHTS.filter(i => i.type === 'recommendation');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
      {/* Strengths */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500">
              <Star className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Strengths</h3>
              <p className="text-gray-600 dark:text-gray-400">Areas where your child excels</p>
            </div>
          </div>

          <div className="space-y-4">
            {strengths.map((strength) => (
              <div key={strength.id} className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/10 dark:to-emerald-900/10 rounded-xl">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                    <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-900 dark:text-white mb-1">{strength.title}</div>
                    <p className="text-gray-700 dark:text-gray-300 text-sm mb-2">{strength.description}</p>
                    <div className="text-sm text-green-600 dark:text-green-400 font-medium">
                      {strength.action}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Improvement Areas */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-xl bg-gradient-to-r from-yellow-500 to-orange-500">
              <Target className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Focus Areas</h3>
              <p className="text-gray-600 dark:text-gray-400">Topics needing attention</p>
            </div>
          </div>

          <div className="space-y-4">
            {improvements.map((improvement) => (
              <div key={improvement.id} className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/10 dark:to-orange-900/10 rounded-xl">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900/30">
                    <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-900 dark:text-white mb-1">{improvement.title}</div>
                    <p className="text-gray-700 dark:text-gray-300 text-sm mb-2">{improvement.description}</p>
                    <div className="text-sm text-yellow-600 dark:text-yellow-400 font-medium">
                      {improvement.action}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Recommendations */}
            {recommendations.length > 0 && (
              <div className="pt-4 mt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-2 mb-3">
                  <Lightbulb className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <h4 className="font-medium text-gray-900 dark:text-white">AI Recommendations</h4>
                </div>
                <div className="space-y-3">
                  {recommendations.map((rec) => (
                    <div key={rec.id} className="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 rounded-lg">
                      <div className="font-medium text-gray-900 dark:text-white text-sm mb-1">{rec.title}</div>
                      <p className="text-gray-700 dark:text-gray-300 text-xs">{rec.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// 4. Learning Behavior Component
const LearningBehavior: React.FC = () => {
  const weeklyTotal = LEARNING_BEHAVIOR.reduce((sum, day) => sum + day.studyTime, 0);
  const averageDaily = Math.round(weeklyTotal / LEARNING_BEHAVIOR.length);
  const peakDay = LEARNING_BEHAVIOR.reduce((max, day) => day.studyTime > max.studyTime ? day : max);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 mb-8">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Learning Habits</h3>
            <p className="text-gray-600 dark:text-gray-400">Study patterns and consistency</p>
          </div>
          <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
            <Zap className="w-4 h-4" />
            <span className="font-medium">7-day streak active</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Calendar View */}
          <div>
            <h4 className="font-medium text-gray-900 dark:text-white mb-4">This Week's Study Time</h4>
            <div className="grid grid-cols-7 gap-2">
              {LEARNING_BEHAVIOR.map((day, index) => (
                <div key={index} className="text-center">
                  <div className={`h-12 rounded-lg flex items-center justify-center mb-2 ${
                    day.studyTime > 120 
                      ? 'bg-gradient-to-b from-green-500 to-emerald-500' 
                      : day.studyTime > 60 
                      ? 'bg-gradient-to-b from-blue-500 to-indigo-500' 
                      : 'bg-gradient-to-b from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-700'
                  }`}>
                    <ClockIcon className="w-5 h-5 text-white" />
                  </div>
                  <div className="font-medium text-gray-900 dark:text-white">{day.date}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {Math.floor(day.studyTime / 60)}h {day.studyTime % 60}m
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Stats & Insights */}
          <div>
            <h4 className="font-medium text-gray-900 dark:text-white mb-4">Behavior Insights</h4>
            <div className="space-y-4">
              <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 rounded-xl">
                <div className="flex justify-between items-center mb-2">
                  <div className="text-gray-700 dark:text-gray-300">Weekly Total</div>
                  <div className="text-xl font-bold text-gray-900 dark:text-white">
                    {Math.floor(weeklyTotal / 60)}h {weeklyTotal % 60}m
                  </div>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Total study time this week
                </div>
              </div>

              <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/10 dark:to-emerald-900/10 rounded-xl">
                <div className="flex justify-between items-center mb-2">
                  <div className="text-gray-700 dark:text-gray-300">Daily Average</div>
                  <div className="text-xl font-bold text-gray-900 dark:text-white">
                    {Math.floor(averageDaily / 60)}h {averageDaily % 60}m
                  </div>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Recommended: 60-90 minutes daily
                </div>
              </div>

              <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/10 dark:to-pink-900/10 rounded-xl">
                <div className="flex justify-between items-center mb-2">
                  <div className="text-gray-700 dark:text-gray-300">Most Productive Day</div>
                  <div className="text-xl font-bold text-gray-900 dark:text-white">{peakDay.date}</div>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {Math.floor(peakDay.studyTime / 60)} hours {peakDay.studyTime % 60} minutes
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 5. Assignments & Assessments Component
const AssignmentsAndAssessments: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'completed' | 'upcoming'>('all');

  const filteredAssignments = ASSIGNMENTS.filter(assignment => {
    if (filter === 'completed') return assignment.completed;
    if (filter === 'upcoming') return !assignment.completed;
    return true;
  });

  const completedCount = ASSIGNMENTS.filter(a => a.completed).length;
  const upcomingCount = ASSIGNMENTS.filter(a => !a.completed).length;

  const getStatusColor = (assignment: Assignment) => {
    if (assignment.completed) {
      return assignment.score! >= 90 
        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
        : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
    } else {
      const daysUntilDue = Math.ceil((assignment.dueDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
      return daysUntilDue <= 2 
        ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
        : daysUntilDue <= 5 
        ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
        : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getStatusText = (assignment: Assignment) => {
    if (assignment.completed) {
      return `Submitted: ${assignment.submittedDate?.toLocaleDateString()}`;
    } else {
      const daysUntilDue = Math.ceil((assignment.dueDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
      return `Due in ${daysUntilDue} day${daysUntilDue !== 1 ? 's' : ''}`;
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 mb-8">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Assignments & Tests</h3>
            <p className="text-gray-600 dark:text-gray-400">Track academic work and assessments</p>
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg flex items-center gap-2 hover:opacity-90">
              <Calendar className="w-4 h-4" />
              Sync Calendar
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium ${
              filter === 'all'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            All Assignments
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`px-4 py-2 rounded-lg font-medium ${
              filter === 'completed'
                ? 'bg-green-500 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            Completed ({completedCount})
          </button>
          <button
            onClick={() => setFilter('upcoming')}
            className={`px-4 py-2 rounded-lg font-medium ${
              filter === 'upcoming'
                ? 'bg-yellow-500 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            Upcoming ({upcomingCount})
          </button>
        </div>

        {/* Assignments List */}
        <div className="space-y-4">
          {filteredAssignments.map((assignment) => (
            <div key={assignment.id} className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <div className="flex justify-between items-start">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white mb-1">{assignment.title}</div>
                    <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-2">
                      <span>{assignment.subject}</span>
                      <span>•</span>
                      <span>Due: {assignment.dueDate.toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(assignment)}`}>
                        {assignment.completed ? `Score: ${assignment.score}%` : 'Pending'}
                      </span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {getStatusText(assignment)}
                      </span>
                    </div>
                  </div>
                </div>
                <button className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg">
                  <Eye className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// 6. AI-Generated Reports Component
const AIReports: React.FC = () => {
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  const handleDownload = (report: Report) => {
    // In a real app, this would trigger download
    alert(`Downloading ${report.title}...`);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 mb-8">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">AI-Generated Reports</h3>
            <p className="text-gray-600 dark:text-gray-400">Detailed progress summaries in simple language</p>
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Auto-generated, updated weekly
          </div>
        </div>

        {/* Reports Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {REPORTS.map((report) => (
            <div key={report.id} className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 transition-colors">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white">{report.period}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Report</div>
                </div>
              </div>
              
              <p className="text-gray-700 dark:text-gray-300 text-sm mb-4 line-clamp-3">
                {report.summary}
              </p>
              
              <div className="flex justify-between items-center">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {report.generatedDate.toLocaleDateString()}
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setSelectedReport(report)}
                    className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600"
                  >
                    Preview
                  </button>
                  <button 
                    onClick={() => handleDownload(report)}
                    className="px-3 py-1 bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-sm rounded-lg hover:opacity-90 flex items-center gap-1"
                  >
                    <Download className="w-3 h-3" />
                    PDF
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Report Preview Modal */}
        {selectedReport && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white">{selectedReport.title}</h4>
                    <p className="text-gray-600 dark:text-gray-400">{selectedReport.period}</p>
                  </div>
                  <button 
                    onClick={() => setSelectedReport(null)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                  >
                    <ChevronUp className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              <div className="p-6 overflow-y-auto">
                <div className="prose dark:prose-invert max-w-none">
                  <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 rounded-xl">
                    <h5 className="font-semibold text-gray-900 dark:text-white mb-2">📊 Executive Summary</h5>
                    <p className="text-gray-700 dark:text-gray-300">
                      This report summarizes your child's learning progress, achievements, and areas for improvement during {selectedReport.period}.
                    </p>
                  </div>

                  <div className="mb-6">
                    <h5 className="font-semibold text-gray-900 dark:text-white mb-3">📈 Key Achievements</h5>
                    <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                      <li className="flex items-center gap-2">✅ <span>Maintained 7-day learning streak</span></li>
                      <li className="flex items-center gap-2">✅ <span>Scored 95% in Mathematics assignments</span></li>
                      <li className="flex items-center gap-2">✅ <span>Improved Science score by 8%</span></li>
                      <li className="flex items-center gap-2">✅ <span>Completed all assignments on time</span></li>
                    </ul>
                  </div>

                  <div className="mb-6">
                    <h5 className="font-semibold text-gray-900 dark:text-white mb-3">🎯 Focus Areas</h5>
                    <p className="text-gray-700 dark:text-gray-300 mb-2">
                      Based on AI analysis, here are areas where additional support can help:
                    </p>
                    <div className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/10 dark:to-orange-900/10 rounded-lg">
                      <p className="text-gray-700 dark:text-gray-300">
                        {selectedReport.summary}
                      </p>
                    </div>
                  </div>

                  <div className="mb-6">
                    <h5 className="font-semibold text-gray-900 dark:text-white mb-3">💡 Recommendations for Parents</h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-3 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/10 dark:to-emerald-900/10 rounded-lg">
                        <div className="font-medium text-gray-900 dark:text-white text-sm mb-1">Encourage Strengths</div>
                        <p className="text-gray-700 dark:text-gray-300 text-xs">
                          Praise achievements in Mathematics to build confidence
                        </p>
                      </div>
                      <div className="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 rounded-lg">
                        <div className="font-medium text-gray-900 dark:text-white text-sm mb-1">Support Improvement</div>
                        <p className="text-gray-700 dark:text-gray-300 text-xs">
                          Review History topics together weekly
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-gray-200 dark:border-gray-700">
                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Generated by IntelliLearn AI on {selectedReport.generatedDate.toLocaleDateString()}
                  </div>
                  <button 
                    onClick={() => handleDownload(selectedReport)}
                    className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg hover:opacity-90 flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Download Full Report
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// 7. Notifications Component
const ParentNotifications: React.FC = () => {
  const [notifications, setNotifications] = useState(NOTIFICATIONS);
  const [notificationSettings, setNotificationSettings] = useState({
    email: true,
    app: true,
    urgentOnly: false,
    weeklyDigest: true,
  });

  const markAsRead = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'achievement': return <Award className="w-5 h-5 text-green-600 dark:text-green-400" />;
      case 'alert': return <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />;
      case 'reminder': return <Bell className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
      case 'update': return <FileText className="w-5 h-5 text-purple-600 dark:text-purple-400" />;
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Notifications & Alerts</h3>
            <p className="text-gray-600 dark:text-gray-400">Stay updated on your child's progress</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {notifications.filter(n => !n.read).length} unread
            </span>
            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
              <Filter className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Notifications List */}
          <div className="lg:col-span-2">
            <div className="space-y-4">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 rounded-xl border ${
                    notification.read 
                      ? 'bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-700'
                      : 'bg-white dark:bg-gray-800 border-blue-200 dark:border-blue-700'
                  } ${notification.urgent ? 'border-l-4 border-l-red-500' : ''}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="pt-1">
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-1">
                        <div className="font-medium text-gray-900 dark:text-white">
                          {notification.title}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {notification.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {!notification.read && (
                            <button 
                              onClick={() => markAsRead(notification.id)}
                              className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                            >
                              Mark read
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300 text-sm mb-2">
                        {notification.message}
                      </p>
                      {notification.urgent && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400 text-xs rounded">
                          <AlertCircle className="w-3 h-3" />
                          Urgent
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notification Settings */}
          <div className="lg:col-span-1">
            <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Alert Preferences</h4>
              
              <div className="space-y-4">
                {[
                  { id: 'email', label: 'Email Notifications', description: 'Receive updates via email' },
                  { id: 'app', label: 'App Notifications', description: 'Push notifications in app' },
                  { id: 'urgentOnly', label: 'Urgent Alerts Only', description: 'Only for important updates' },
                  { id: 'weeklyDigest', label: 'Weekly Digest', description: 'Summary every Monday' },
                ].map((setting) => (
                  <div key={setting.id} className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white text-sm">
                        {setting.label}
                      </div>
                      <div className="text-xs text-gray-600 dark:text-gray-400">
                        {setting.description}
                      </div>
                    </div>
                    <button
                      onClick={() => setNotificationSettings({
                        ...notificationSettings,
                        [setting.id]: !notificationSettings[setting.id as keyof typeof notificationSettings]
                      })}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                        notificationSettings[setting.id as keyof typeof notificationSettings] 
                          ? 'bg-blue-500' 
                          : 'bg-gray-300 dark:bg-gray-700'
                      }`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                        notificationSettings[setting.id as keyof typeof notificationSettings] 
                          ? 'translate-x-6' 
                          : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Quick Actions</h4>
                <div className="space-y-2">
                  <button className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                    View All Notifications
                  </button>
                  <button className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg text-sm hover:opacity-90">
                    Contact Teacher
                  </button>
                  <button className="w-full px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg text-sm hover:opacity-90">
                    Schedule Meeting
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 8. Child Selector Component
const ChildSelector: React.FC<{ children: Child[], selectedChild: Child, onSelect: (child: Child) => void }> = ({ 
  children, selectedChild, onSelect 
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 w-full"
      >
        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold">
          {selectedChild.avatar}
        </div>
        <div className="flex-1 text-left">
          <div className="font-semibold text-gray-900 dark:text-white">{selectedChild.name}</div>
          <div className="text-sm text-gray-600 dark:text-gray-400">{selectedChild.grade}</div>
        </div>
        <ChevronDown className={`w-5 h-5 text-gray-500 dark:text-gray-400 transition-transform ${isOpen ? 'transform rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl shadow-lg z-50">
          {children.map((child) => (
            <button
              key={child.id}
              onClick={() => {
                onSelect(child);
                setIsOpen(false);
              }}
              className={`flex items-center gap-3 px-4 py-3 w-full hover:bg-gray-50 dark:hover:bg-gray-700 ${
                child.id === selectedChild.id ? 'bg-blue-50 dark:bg-blue-900/20' : ''
              }`}
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold">
                {child.avatar}
              </div>
              <div className="flex-1 text-left">
                <div className="font-semibold text-gray-900 dark:text-white">{child.name}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">{child.grade}</div>
              </div>
              {child.id === selectedChild.id && (
                <CheckCircle className="w-5 h-5 text-green-500 dark:text-green-400" />
              )}
            </button>
          ))}
          <div className="border-t border-gray-200 dark:border-gray-700 p-3">
            <button className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg text-sm hover:opacity-90">
              <Plus className="w-4 h-4 inline mr-2" />
              Add Another Child
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const Plus: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
);

// ==================== MAIN COMPONENT ====================
const ParentDashboard: React.FC = () => {
  const [selectedChild, setSelectedChild] = useState(CHILDREN[0]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  const navigationItems = [
    { id: 'overview', label: 'Overview', icon: <Home className="w-5 h-5" /> },
    { id: 'performance', label: 'Performance', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'strengths', label: 'Strengths', icon: <Star className="w-5 h-5" /> },
    { id: 'habits', label: 'Learning Habits', icon: <Clock className="w-5 h-5" /> },
    { id: 'assignments', label: 'Assignments', icon: <BookOpen className="w-5 h-5" /> },
    { id: 'reports', label: 'Reports', icon: <FileText className="w-5 h-5" /> },
    { id: 'notifications', label: 'Alerts', icon: <Bell className="w-5 h-5" /> },
  ];

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'overview':
        return <DashboardOverview child={selectedChild} />;
      case 'performance':
        return <SubjectPerformance />;
      case 'strengths':
        return <StrengthsAndImprovements />;
      case 'habits':
        return <LearningBehavior />;
      case 'assignments':
        return <AssignmentsAndAssessments />;
      case 'reports':
        return <AIReports />;
      case 'notifications':
        return <ParentNotifications />;
      default:
        return <DashboardOverview child={selectedChild} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      {/* Mobile Header */}
      <header className="lg:hidden bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div>
                <h1 className="font-bold text-gray-900 dark:text-white">Parent Portal</h1>
                <p className="text-xs text-gray-600 dark:text-gray-400">IntelliLearn</p>
              </div>
            </div>
            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg relative">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                3
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/50 z-50">
          <div className="absolute right-0 top-0 bottom-0 w-64 bg-white dark:bg-gray-800 shadow-xl">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center mb-4">
                <h2 className="font-bold text-gray-900 dark:text-white">Menu</h2>
                <button 
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                >
                  <ChevronUp className="w-5 h-5" />
                </button>
              </div>
              <ChildSelector 
                children={CHILDREN}
                selectedChild={selectedChild}
                onSelect={setSelectedChild}
              />
            </div>
            <nav className="p-2">
              {navigationItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-1 ${
                    activeTab === item.id
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-6">
        <div className="flex">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-64 mr-8">
            <div className="sticky top-6">
              {/* Logo */}
              <div className="flex items-center gap-3 mb-8">
                <div className="p-3 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900 dark:text-white">IntelliLearn</h1>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Parent Portal</p>
                </div>
              </div>

              {/* Child Selector */}
              <div className="mb-8">
                <ChildSelector 
                  children={CHILDREN}
                  selectedChild={selectedChild}
                  onSelect={setSelectedChild}
                />
              </div>

              {/* Navigation */}
              <nav className="space-y-1">
                {navigationItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                      activeTab === item.id
                        ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>

              {/* Help Section */}
              <div className="mt-8 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl">
                <div className="flex items-center gap-3 mb-3">
                  <Heart className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <h4 className="font-semibold text-gray-900 dark:text-white">Need Help?</h4>
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                  We're here to support your child's learning journey.
                </p>
                <button className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-700">
                  Contact Support
                </button>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            {/* Mobile Child Header */}
            <div className="lg:hidden mb-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                    {selectedChild.avatar}
                  </div>
                  <div>
                    <h2 className="font-bold text-gray-900 dark:text-white">{selectedChild.name}</h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{selectedChild.grade}</p>
                  </div>
                </div>
                <button className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400">
                  <MessageSquare className="w-5 h-5" />
                </button>
              </div>
            </div>

            {renderActiveTab()}

            {/* Trust & Safety Footer */}
            <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
              <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-3">
                  <Shield className="w-5 h-5 text-green-600 dark:text-green-400" />
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">Safe & Secure</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Your child's data is protected</div>
                  </div>
                </div>
                <div className="text-center md:text-right">
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    "What This Means" tooltips help explain educational terms in simple language
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Data updated in real-time • Last refresh: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default ParentDashboard;
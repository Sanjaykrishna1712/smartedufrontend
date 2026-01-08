// src/pages/Gamification/GamificationSystem.tsx
import React, { useState, useEffect } from 'react';
import { Trophy, Star, Flame, Target, Zap, Award, TrendingUp, Calendar, Crown, Users, Sparkles, Lock } from 'lucide-react';

// ==================== TYPES ====================
interface Badge {
  id: string;
  name: string;
  description: string;
  category: 'learning' | 'consistency' | 'mastery' | 'ai_interaction' | 'special';
  icon: string;
  xpReward: number;
  unlocked: boolean;
  unlockedAt?: Date;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

interface UserStats {
  totalXP: number;
  currentLevel: number;
  currentStreak: number;
  longestStreak: number;
  totalLessonsCompleted: number;
  badgesUnlocked: number;
  weeklyXP: number;
  dailyGoal: number;
  todayXP: number;
}

interface LeaderboardEntry {
  id: string;
  rank: number;
  name: string;
  avatar: string;
  xp: number;
  level: number;
  streak: number;
  isCurrentUser: boolean;
  improvement: number;
}

interface LevelInfo {
  level: number;
  minXP: number;
  maxXP: number;
  name: string;
  color: string;
  icon: React.ReactNode;
}

interface StreakDay {
  date: string;
  completed: boolean;
  xpEarned: number;
}

interface RewardNotification {
  id: string;
  type: 'level_up' | 'badge_unlocked' | 'streak_milestone' | 'xp_gain';
  title: string;
  message: string;
  xp?: number;
  badge?: Badge;
  timestamp: Date;
}

// ==================== DUMMY DATA ====================
const LEVELS: LevelInfo[] = [
  { level: 1, minXP: 0, maxXP: 100, name: "Beginner", color: "from-blue-400 to-blue-500", icon: <Star className="w-5 h-5" /> },
  { level: 2, minXP: 100, maxXP: 300, name: "Learner", color: "from-green-400 to-green-500", icon: <Zap className="w-5 h-5" /> },
  { level: 3, minXP: 300, maxXP: 600, name: "Explorer", color: "from-purple-400 to-purple-500", icon: <Target className="w-5 h-5" /> },
  { level: 4, minXP: 600, maxXP: 1000, name: "Achiever", color: "from-yellow-400 to-yellow-500", icon: <Trophy className="w-5 h-5" /> },
  { level: 5, minXP: 1000, maxXP: 1500, name: "Master", color: "from-red-400 to-red-500", icon: <Crown className="w-5 h-5" /> },
];

const BADGES: Badge[] = [
  { id: '1', name: 'First Lesson', description: 'Complete your first lesson', category: 'learning', icon: '📚', xpReward: 50, unlocked: true, unlockedAt: new Date('2024-01-15'), rarity: 'common' },
  { id: '2', name: '7-Day Streak', description: 'Maintain a 7-day learning streak', category: 'consistency', icon: '🔥', xpReward: 100, unlocked: true, unlockedAt: new Date('2024-01-20'), rarity: 'rare' },
  { id: '3', name: 'Math Master', description: 'Achieve 90%+ in Math assessments', category: 'mastery', icon: '🧮', xpReward: 200, unlocked: false, rarity: 'epic' },
  { id: '4', name: 'AI Explorer', description: 'Ask 50 questions to AI Tutor', category: 'ai_interaction', icon: '🤖', xpReward: 150, unlocked: true, unlockedAt: new Date('2024-01-18'), rarity: 'rare' },
  { id: '5', name: 'Perfect Week', description: 'Complete all daily goals for 7 days', category: 'consistency', icon: '⭐', xpReward: 250, unlocked: false, rarity: 'epic' },
  { id: '6', name: 'Quick Learner', description: 'Complete 5 lessons in one day', category: 'learning', icon: '⚡', xpReward: 75, unlocked: false, rarity: 'common' },
  { id: '7', name: 'Early Bird', description: 'Complete a lesson before 8 AM', category: 'special', icon: '🌅', xpReward: 100, unlocked: false, rarity: 'rare' },
  { id: '8', name: 'Weekend Warrior', description: 'Learn on both weekend days', category: 'consistency', icon: '🏆', xpReward: 150, unlocked: false, rarity: 'epic' },
];

const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
  { id: '1', rank: 1, name: 'Alex Johnson', avatar: 'AJ', xp: 1250, level: 5, streak: 14, isCurrentUser: false, improvement: 15 },
  { id: '2', rank: 2, name: 'Sarah Miller', avatar: 'SM', xp: 980, level: 4, streak: 7, isCurrentUser: true, improvement: 25 },
  { id: '3', rank: 3, name: 'David Chen', avatar: 'DC', xp: 920, level: 4, streak: 21, isCurrentUser: false, improvement: 8 },
  { id: '4', rank: 4, name: 'Emma Wilson', avatar: 'EW', xp: 870, level: 4, streak: 3, isCurrentUser: false, improvement: 12 },
  { id: '5', rank: 5, name: 'Mike Brown', avatar: 'MB', xp: 820, level: 3, streak: 35, isCurrentUser: false, improvement: 5 },
];

// ==================== COMPONENTS ====================

// 1. XP & Level System Component
const XPLevelSystem: React.FC<{ stats: UserStats }> = ({ stats }) => {
  const currentLevel = LEVELS.find(l => l.level === stats.currentLevel) || LEVELS[0];
  const nextLevel = LEVELS.find(l => l.level === stats.currentLevel + 1);
  const progress = nextLevel 
    ? Math.min(100, ((stats.totalXP - currentLevel.minXP) / (nextLevel.minXP - currentLevel.minXP)) * 100)
    : 100;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Level Progress</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Keep learning to level up!</p>
        </div>
        <div className="flex items-center gap-2 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 px-4 py-2 rounded-full">
          <div className={`p-2 rounded-full bg-gradient-to-r ${currentLevel.color}`}>
            {currentLevel.icon}
          </div>
          <div>
            <div className="text-xl font-bold text-gray-800 dark:text-white">Level {stats.currentLevel}</div>
            <div className="text-xs text-gray-600 dark:text-gray-400">{currentLevel.name}</div>
          </div>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex justify-between text-sm mb-2">
          <span className="font-medium text-gray-700 dark:text-gray-300">
            {stats.totalXP} XP
          </span>
          <span className="text-gray-600 dark:text-gray-400">
            {nextLevel ? `${nextLevel.minXP} XP for Level ${nextLevel.level}` : 'Max Level!'}
          </span>
        </div>
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full bg-gradient-to-r ${currentLevel.color} transition-all duration-500`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.currentStreak}</div>
          <div className="text-sm text-gray-600 dark:text-gray-400 flex items-center justify-center gap-1">
            <Flame className="w-4 h-4" /> Day Streak
          </div>
        </div>
        <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.todayXP}/{stats.dailyGoal}</div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Today's XP</div>
        </div>
      </div>
    </div>
  );
};

// 2. Badges Component
const BadgesGrid: React.FC<{ badges: Badge[] }> = ({ badges }) => {
  const getRarityColor = (rarity: Badge['rarity']) => {
    switch (rarity) {
      case 'common': return 'border-gray-300 dark:border-gray-600';
      case 'rare': return 'border-blue-400 dark:border-blue-500';
      case 'epic': return 'border-purple-400 dark:border-purple-500';
      case 'legendary': return 'border-yellow-400 dark:border-yellow-500';
    }
  };

  const getCategoryIcon = (category: Badge['category']) => {
    switch (category) {
      case 'learning': return '📚';
      case 'consistency': return '🔥';
      case 'mastery': return '🎯';
      case 'ai_interaction': return '🤖';
      case 'special': return '⭐';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Badges & Achievements</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Earn badges by completing challenges</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 rounded-full">
          <Award className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          <span className="font-semibold text-purple-600 dark:text-purple-400">
            {badges.filter(b => b.unlocked).length}/{badges.length}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {badges.map((badge) => (
          <div
            key={badge.id}
            className={`relative p-4 rounded-xl border-2 transition-all duration-300 ${
              badge.unlocked 
                ? 'bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 shadow-sm hover:shadow-md transform hover:-translate-y-1'
                : 'bg-gray-100 dark:bg-gray-900 opacity-75'
            } ${getRarityColor(badge.rarity)}`}
          >
            <div className="flex flex-col items-center text-center">
              <div className={`text-3xl mb-2 ${!badge.unlocked && 'opacity-50'}`}>
                {badge.icon}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                {getCategoryIcon(badge.category)} {badge.category.replace('_', ' ')}
              </div>
              <div className={`font-semibold text-sm mb-1 ${badge.unlocked ? 'text-gray-800 dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>
                {badge.name}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                {badge.xpReward} XP
              </div>
              {badge.unlocked ? (
                <div className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
                  <Sparkles className="w-3 h-3" />
                  Unlocked
                </div>
              ) : (
                <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                  <Lock className="w-3 h-3" />
                  Locked
                </div>
              )}
            </div>
            {badge.unlocked && (
              <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                <span className="text-xs font-bold text-white">✓</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// 3. Streak Tracker Component
const StreakTracker: React.FC<{ streak: number; longestStreak: number }> = ({ streak, longestStreak }) => {
  const generateStreakDays = () => {
    const days: StreakDay[] = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const isCompleted = i > 2; // Simulate some completed days
      
      days.push({
        date: date.toLocaleDateString('en-US', { weekday: 'short' }),
        completed: isCompleted,
        xpEarned: isCompleted ? Math.floor(Math.random() * 100) + 50 : 0
      });
    }
    
    return days;
  };

  const streakDays = generateStreakDays();

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Consistency Tracker</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Your daily learning journey</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400 flex items-center gap-2">
              <Flame className="w-6 h-6" />
              {streak}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">Current Streak</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {longestStreak}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">Longest Streak</div>
          </div>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex justify-between text-sm mb-2">
          <span className="font-medium text-gray-700 dark:text-gray-300">
            {streak >= 3 ? `🔥 ${streak}-day streak! Keep going!` : 'Start your streak today!'}
          </span>
          <span className="text-gray-600 dark:text-gray-400">
            {streak === 0 ? "Don't break your streak today!" : "You're on fire!"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {streakDays.map((day, index) => (
          <div key={index} className="text-center">
            <div className={`h-10 rounded-lg flex items-center justify-center mb-2 ${
              day.completed 
                ? 'bg-gradient-to-b from-orange-500 to-red-500 shadow-lg'
                : 'bg-gray-200 dark:bg-gray-700'
            }`}>
              {day.completed && (
                <Sparkles className="w-4 h-4 text-white" />
              )}
            </div>
            <div className={`text-xs font-medium ${
              day.completed ? 'text-orange-600 dark:text-orange-400' : 'text-gray-500 dark:text-gray-400'
            }`}>
              {day.date}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {day.xpEarned > 0 ? `${day.xpEarned} XP` : '-'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// 4. Leaderboard Component
const Leaderboard: React.FC<{ entries: LeaderboardEntry[] }> = ({ entries }) => {
  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1: return <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center">🥇</div>;
      case 2: return <div className="w-8 h-8 bg-gradient-to-br from-gray-400 to-gray-600 rounded-full flex items-center justify-center">🥈</div>;
      case 3: return <div className="w-8 h-8 bg-gradient-to-br from-amber-600 to-amber-800 rounded-full flex items-center justify-center">🥉</div>;
      default: return <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center text-sm font-semibold">{rank}</div>;
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Weekly Leaderboard</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Top performers this week</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-full">
          <Users className="w-5 h-5 text-green-600 dark:text-green-400" />
          <span className="font-semibold text-green-600 dark:text-green-400">Class Ranking</span>
        </div>
      </div>

      <div className="space-y-3">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className={`flex items-center p-4 rounded-xl transition-all ${
              entry.isCurrentUser
                ? 'bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-2 border-blue-200 dark:border-blue-700'
                : 'bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            <div className="w-12 flex justify-center">
              {getRankBadge(entry.rank)}
            </div>
            
            <div className="flex-1 flex items-center">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold mr-3">
                {entry.avatar}
              </div>
              <div>
                <div className="font-semibold text-gray-800 dark:text-white">
                  {entry.name} {entry.isCurrentUser && '(You)'}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <span>Level {entry.level}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Flame className="w-3 h-3" />
                    {entry.streak} days
                  </span>
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="font-bold text-lg text-gray-800 dark:text-white">
                {entry.xp.toLocaleString()} XP
              </div>
              <div className={`text-sm flex items-center justify-end gap-1 ${
                entry.improvement > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}>
                <TrendingUp className="w-4 h-4" />
                {entry.improvement > 0 ? '+' : ''}{entry.improvement}%
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// 5. Reward Notifications Component
const RewardNotifications: React.FC = () => {
  const [notifications, setNotifications] = useState<RewardNotification[]>([
    {
      id: '1',
      type: 'xp_gain',
      title: 'Lesson Completed!',
      message: 'You earned 50 XP for completing Algebra Basics',
      xp: 50,
      timestamp: new Date()
    },
    {
      id: '2',
      type: 'badge_unlocked',
      title: 'New Badge Unlocked!',
      message: 'You earned the "AI Explorer" badge',
      badge: BADGES.find(b => b.id === '4'),
      timestamp: new Date(Date.now() - 3600000)
    }
  ]);

  const getNotificationIcon = (type: RewardNotification['type']) => {
    switch (type) {
      case 'level_up': return '🎉';
      case 'badge_unlocked': return '🏆';
      case 'streak_milestone': return '🔥';
      case 'xp_gain': return '⭐';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Recent Achievements</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Your latest rewards and milestones</p>
        </div>
        <div className="px-4 py-2 bg-gradient-to-r from-yellow-100 to-orange-100 dark:from-yellow-900/30 dark:to-orange-900/30 rounded-full">
          <span className="font-semibold text-yellow-600 dark:text-yellow-400">Celebrations 🎊</span>
        </div>
      </div>

      <div className="space-y-4">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className="flex items-start p-4 rounded-xl bg-gradient-to-r from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 border border-gray-200 dark:border-gray-700"
          >
            <div className="text-2xl mr-4">
              {getNotificationIcon(notification.type)}
            </div>
            <div className="flex-1">
              <div className="font-semibold text-gray-800 dark:text-white mb-1">
                {notification.title}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                {notification.message}
              </div>
              {notification.xp && (
                <div className="inline-flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-full">
                  <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                    +{notification.xp} XP
                  </span>
                </div>
              )}
              {notification.badge && (
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 rounded-full">
                  <span className="text-lg">{notification.badge.icon}</span>
                  <span className="text-sm font-semibold text-purple-600 dark:text-purple-400">
                    {notification.badge.name}
                  </span>
                </div>
              )}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {notification.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// 6. AI-Driven Insights Component
const AIGamificationInsights: React.FC<{ stats: UserStats }> = ({ stats }) => {
  const insights = [
    {
      id: 1,
      title: 'Focus on Weak Areas',
      message: 'Master 3 Geometry problems to earn 100 bonus XP',
      icon: '🎯',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      id: 2,
      title: 'Consistency Bonus',
      message: 'Complete lessons 3 days in a row for a streak multiplier',
      icon: '🔥',
      color: 'from-orange-500 to-red-500'
    },
    {
      id: 3,
      title: 'Weekend Challenge',
      message: 'Learn for 60+ minutes this weekend to unlock special badge',
      icon: '🏆',
      color: 'from-purple-500 to-pink-500'
    }
  ];

  return (
    <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl p-6 shadow-xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white">AI-Powered Insights</h3>
          <p className="text-sm text-gray-300">Personalized challenges based on your learning patterns</p>
        </div>
      </div>

      <div className="space-y-4">
        {insights.map((insight) => (
          <div
            key={insight.id}
            className="p-4 rounded-xl bg-gradient-to-r from-gray-800 to-gray-900 border border-gray-700 backdrop-blur-sm"
          >
            <div className="flex items-start gap-4">
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${insight.color} flex items-center justify-center text-xl`}>
                {insight.icon}
              </div>
              <div className="flex-1">
                <div className="font-semibold text-white mb-1">{insight.title}</div>
                <div className="text-sm text-gray-300">{insight.message}</div>
              </div>
              <button className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity">
                Start
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ==================== MAIN COMPONENT ====================
const GamificationSystem: React.FC = () => {
  const [userStats, setUserStats] = useState<UserStats>({
    totalXP: 980,
    currentLevel: 4,
    currentStreak: 7,
    longestStreak: 14,
    totalLessonsCompleted: 42,
    badgesUnlocked: 3,
    weeklyXP: 320,
    dailyGoal: 100,
    todayXP: 65
  });

  const [leaderboard, setLeaderboard] = useState(INITIAL_LEADERBOARD);
  const [showAnimation, setShowAnimation] = useState(false);

  // Simulate XP gain
  const simulateXPGain = () => {
    setShowAnimation(true);
    const newXP = userStats.totalXP + 50;
    const newTodayXP = userStats.todayXP + 50;
    
    setUserStats(prev => ({
      ...prev,
      totalXP: newXP,
      todayXP: newTodayXP,
      currentLevel: newXP >= 1000 ? 5 : prev.currentLevel
    }));

    // Update leaderboard
    setLeaderboard(prev => 
      prev.map(entry => 
        entry.isCurrentUser 
          ? { ...entry, xp: newXP, level: newXP >= 1000 ? 5 : entry.level, improvement: 30 }
          : entry
      )
    );

    setTimeout(() => setShowAnimation(false), 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Gamification Dashboard</h1>
              <p className="text-gray-600 dark:text-gray-400">Level up your learning journey with rewards and challenges</p>
            </div>
            <button
              onClick={simulateXPGain}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold rounded-xl hover:opacity-90 transition-all transform hover:-translate-y-0.5 shadow-lg"
            >
              Simulate XP Gain +50
            </button>
          </div>
        </div>

        {/* Animation for XP gain */}
        {showAnimation && (
          <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50">
            <div className="text-6xl animate-bounce">🎉</div>
            <div className="text-2xl font-bold text-white bg-gradient-to-r from-green-500 to-emerald-500 px-6 py-3 rounded-full mt-4 animate-pulse">
              +50 XP Earned!
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* XP & Level System */}
            <XPLevelSystem stats={userStats} />

            {/* Badges Grid */}
            <BadgesGrid badges={BADGES} />

            {/* Leaderboard */}
            <Leaderboard entries={leaderboard} />
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Streak Tracker */}
            <StreakTracker 
              streak={userStats.currentStreak} 
              longestStreak={userStats.longestStreak} 
            />

            {/* Reward Notifications */}
            <RewardNotifications />

            {/* AI Insights */}
            <AIGamificationInsights stats={userStats} />

            {/* Stats Summary */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Your Learning Stats</h3>
              <div className="space-y-3">
                {[
                  { label: 'Total Lessons', value: userStats.totalLessonsCompleted, icon: '📚', color: 'text-blue-500' },
                  { label: 'Badges Unlocked', value: userStats.badgesUnlocked, icon: '🏆', color: 'text-yellow-500' },
                  { label: 'Weekly XP', value: userStats.weeklyXP, icon: '⚡', color: 'text-green-500' },
                  { label: 'Daily Progress', value: `${Math.round((userStats.todayXP / userStats.dailyGoal) * 100)}%`, icon: '📈', color: 'text-purple-500' },
                ].map((stat, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-900">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{stat.icon}</span>
                      <span className="text-gray-700 dark:text-gray-300">{stat.label}</span>
                    </div>
                    <span className={`font-bold ${stat.color}`}>{stat.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Progress Bar (Sticky) */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                {userStats.currentLevel}
              </div>
              <div>
                <div className="font-semibold text-gray-800 dark:text-white">Level {userStats.currentLevel}</div>
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  {userStats.totalXP} XP • {userStats.currentStreak} 🔥
                </div>
              </div>
            </div>
            <button
              onClick={simulateXPGain}
              className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-lg text-sm"
            >
              +XP
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GamificationSystem;
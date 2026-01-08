// src/pages/Dashboard/StudentAchievementsPage.tsx
import React, { useState } from 'react';
import { 
  Trophy, 
  Star, 
  Target, 
  Zap, 
  Clock, 
  TrendingUp, 
  Users, 
  Award, 
  Crown, 
  Flame,
  Medal,
  Shield,
  Globe,
  BookOpen,
  Brain,
  CheckCircle,
  XCircle,
  Lock,
  Filter,
  Search,
  Share2,
  ChevronRight,
  TrendingDown,
  Calendar,
  BarChart3
} from 'lucide-react';

interface Achievement {
  id: number;
  title: string;
  description: string;
  category: 'academic' | 'consistency' | 'mastery' | 'social' | 'speed';
  icon: React.ReactNode;
  xp: number;
  earned: boolean;
  dateEarned?: string;
  progress?: number;
  requiredValue?: number;
  currentValue?: number;
}

interface Badge {
  id: number;
  name: string;
  description: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  icon: React.ReactNode;
  earned: boolean;
  earnedDate?: string;
}

const StudentAchievementsPage: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const achievements: Achievement[] = [
    {
      id: 1,
      title: 'Early Bird',
      description: 'Complete 5 lessons before 8 AM',
      category: 'consistency',
      icon: <Clock className="w-6 h-6" />,
      xp: 250,
      earned: true,
      dateEarned: '2024-01-15',
      progress: 100,
      requiredValue: 5,
      currentValue: 5
    },
    {
      id: 2,
      title: 'Math Master',
      description: 'Achieve 90%+ in all math quizzes',
      category: 'academic',
      icon: <Target className="w-6 h-6" />,
      xp: 500,
      earned: true,
      dateEarned: '2024-01-20',
      progress: 100,
      requiredValue: 10,
      currentValue: 10
    },
    {
      id: 3,
      title: 'Consistent Learner',
      description: 'Maintain 30-day streak',
      category: 'consistency',
      icon: <TrendingUp className="w-6 h-6" />,
      xp: 750,
      earned: false,
      progress: 67,
      requiredValue: 30,
      currentValue: 20
    },
    {
      id: 4,
      title: 'Quick Learner',
      description: 'Complete lessons 50% faster than average',
      category: 'speed',
      icon: <Zap className="w-6 h-6" />,
      xp: 1000,
      earned: false,
      progress: 45,
      requiredValue: 20,
      currentValue: 9
    },
    {
      id: 5,
      title: 'Social Scholar',
      description: 'Help 10 classmates with questions',
      category: 'social',
      icon: <Users className="w-6 h-6" />,
      xp: 300,
      earned: false,
      progress: 30,
      requiredValue: 10,
      currentValue: 3
    },
    {
      id: 6,
      title: 'Subject Explorer',
      description: 'Complete lessons in 5 different subjects',
      category: 'academic',
      icon: <Globe className="w-6 h-6" />,
      xp: 400,
      earned: true,
      dateEarned: '2024-02-01',
      progress: 100,
      requiredValue: 5,
      currentValue: 5
    },
    {
      id: 7,
      title: 'Perfect Score',
      description: 'Get 100% on 3 consecutive quizzes',
      category: 'mastery',
      icon: <Star className="w-6 h-6" />,
      xp: 1500,
      earned: false,
      progress: 33,
      requiredValue: 3,
      currentValue: 1
    },
    {
      id: 8,
      title: 'Night Owl',
      description: 'Study past 10 PM for 7 days',
      category: 'consistency',
      icon: <Clock className="w-6 h-6" />,
      xp: 350,
      earned: false,
      progress: 28,
      requiredValue: 7,
      currentValue: 2
    },
  ];

  const badges: Badge[] = [
    {
      id: 1,
      name: 'Algebra Ace',
      description: 'Master algebra fundamentals',
      tier: 'gold',
      icon: <Target className="w-6 h-6" />,
      earned: true,
      earnedDate: '2024-01-20'
    },
    {
      id: 2,
      name: 'Reading Champion',
      description: 'Read 1000 pages',
      tier: 'silver',
      icon: <BookOpen className="w-6 h-6" />,
      earned: true,
      earnedDate: '2024-01-28'
    },
    {
      id: 3,
      name: 'Perfect Attendance',
      description: 'No missed classes for a month',
      tier: 'bronze',
      icon: <CheckCircle className="w-6 h-6" />,
      earned: true,
      earnedDate: '2024-02-15'
    },
    {
      id: 4,
      name: 'Critical Thinker',
      description: 'Solve 50 complex problems',
      tier: 'platinum',
      icon: <Brain className="w-6 h-6" />,
      earned: false
    },
    {
      id: 5,
      name: 'Team Player',
      description: 'Participate in 10 study groups',
      tier: 'silver',
      icon: <Users className="w-6 h-6" />,
      earned: false
    },
    {
      id: 6,
      name: 'Speed Demon',
      description: 'Fastest quiz completion in class',
      tier: 'gold',
      icon: <Zap className="w-6 h-6" />,
      earned: false
    },
  ];

  const leaderboard = [
    { rank: 1, name: 'You', xp: 15420, change: '+1200', avatarColor: 'bg-gradient-to-r from-yellow-400 to-orange-400' },
    { rank: 2, name: 'Alex Chen', xp: 14200, change: '+800', avatarColor: 'bg-gradient-to-r from-blue-400 to-cyan-400' },
    { rank: 3, name: 'Sarah Miller', xp: 13850, change: '+950', avatarColor: 'bg-gradient-to-r from-purple-400 to-pink-400' },
    { rank: 4, name: 'David Park', xp: 12100, change: '-200', avatarColor: 'bg-gradient-to-r from-green-400 to-emerald-400' },
    { rank: 5, name: 'Emma Wilson', xp: 11800, change: '+600', avatarColor: 'bg-gradient-to-r from-red-400 to-orange-400' },
  ];

  const filteredAchievements = achievements.filter(ach => {
    const matchesFilter = activeFilter === 'all' || ach.category === activeFilter;
    const matchesSearch = ach.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         ach.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const earnedAchievements = achievements.filter(a => a.earned);
  const totalXP = achievements.filter(a => a.earned).reduce((sum, a) => sum + a.xp, 0);
  const completionRate = Math.round((earnedAchievements.length / achievements.length) * 100);

  const getCategoryColor = (category: string) => {
    switch(category) {
      case 'academic': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
      case 'consistency': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'mastery': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300';
      case 'social': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'speed': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTierColor = (tier: string) => {
    switch(tier) {
      case 'bronze': return 'bg-gradient-to-r from-amber-700 to-amber-900';
      case 'silver': return 'bg-gradient-to-r from-gray-300 to-gray-500';
      case 'gold': return 'bg-gradient-to-r from-yellow-400 to-yellow-600';
      case 'platinum': return 'bg-gradient-to-r from-cyan-300 to-blue-400';
      default: return 'bg-gray-300';
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Achievements & Gamification</h1>
        <p className="text-gray-600 dark:text-gray-400">Track your progress, earn badges, and climb leaderboards</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm font-medium text-green-600">+3 this week</span>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">{earnedAchievements.length}</div>
          <div className="text-gray-600 dark:text-gray-400">Achievements Unlocked</div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
              <Star className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm font-medium text-green-600">{completionRate}%</span>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">{formatNumber(totalXP)}</div>
          <div className="text-gray-600 dark:text-gray-400">Total XP Points</div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm font-medium text-green-600">Rank #1</span>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">1st</div>
          <div className="text-gray-600 dark:text-gray-400">Leaderboard Position</div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
              <Medal className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm font-medium text-green-600">{badges.filter(b => b.earned).length}/6</span>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">4</div>
          <div className="text-gray-600 dark:text-gray-400">Badges Earned</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Achievements List */}
        <div className="lg:col-span-2">
          {/* Filters and Search */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm mb-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex space-x-2 overflow-x-auto">
                {['all', 'academic', 'consistency', 'mastery', 'social', 'speed'].map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                      activeFilter === filter
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    {filter.charAt(0).toUpperCase() + filter.slice(1)}
                  </button>
                ))}
              </div>
              
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search achievements..."
                  className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Achievements Grid */}
          <div className="grid md:grid-cols-2 gap-6">
            {filteredAchievements.map((achievement) => (
              <div 
                key={achievement.id}
                className={`bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border-2 transition-all ${
                  achievement.earned
                    ? 'border-yellow-500 bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/10 dark:to-orange-900/10'
                    : 'border-gray-200 dark:border-gray-700'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                    achievement.earned
                      ? 'bg-gradient-to-r from-yellow-400 to-orange-400'
                      : 'bg-gray-200 dark:bg-gray-700'
                  }`}>
                    <div className={achievement.earned ? 'text-white' : 'text-gray-500'}>
                      {achievement.icon}
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end">
                    <span className={`px-3 py-1 text-sm font-medium rounded-full ${getCategoryColor(achievement.category)}`}>
                      {achievement.category}
                    </span>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                      {achievement.xp} XP
                    </div>
                  </div>
                </div>
                
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{achievement.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">{achievement.description}</p>
                
                {!achievement.earned && achievement.progress !== undefined && (
                  <div className="mb-4">
                    <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
                      <span>Progress</span>
                      <span>{achievement.currentValue}/{achievement.requiredValue}</span>
                    </div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                        style={{ width: `${achievement.progress}%` }}
                      />
                    </div>
                  </div>
                )}
                
                <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center">
                    {achievement.earned ? (
                      <>
                        <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                        <span className="text-green-600 dark:text-green-400 font-medium">
                          Earned {achievement.dateEarned}
                        </span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-5 h-5 text-gray-400 mr-2" />
                        <span className="text-gray-500">Locked</span>
                      </>
                    )}
                  </div>
                  
                  <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                    <Share2 className="w-5 h-5 text-gray-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar - Leaderboard & Badges */}
        <div className="space-y-8">
          {/* Leaderboard */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Weekly Leaderboard</h2>
              <button className="text-blue-600 hover:text-blue-700 dark:text-blue-400 text-sm font-medium">
                View Full →
              </button>
            </div>
            
            <div className="space-y-4">
              {leaderboard.map((user) => (
                <div 
                  key={user.rank}
                  className={`p-4 rounded-xl ${
                    user.rank === 1
                      ? 'bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border-2 border-yellow-200 dark:border-yellow-800'
                      : 'bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        user.rank === 1 ? user.avatarColor : 'bg-gray-200 dark:bg-gray-600'
                      }`}>
                        <span className={`font-bold ${
                          user.rank === 1 ? 'text-white' : 'text-gray-700 dark:text-gray-300'
                        }`}>
                          {user.rank}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">{user.name}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{user.xp.toLocaleString()} XP</p>
                      </div>
                    </div>
                    
                    <div className={`flex items-center ${
                      user.change.startsWith('+') ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                    }`}>
                      {user.change.startsWith('+') ? (
                        <TrendingUp className="w-4 h-4 mr-1" />
                      ) : (
                        <TrendingDown className="w-4 h-4 mr-1" />
                      )}
                      <span className="font-medium">{user.change}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Badges Collection */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Badges Collection</h2>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {badges.filter(b => b.earned).length}/{badges.length}
              </span>
            </div>
            
            <div className="grid grid-cols-3 gap-4 mb-6">
              {badges.map((badge) => (
                <div 
                  key={badge.id}
                  className={`text-center p-4 rounded-xl border-2 transition-all ${
                    badge.earned
                      ? 'border-yellow-400 bg-yellow-50 dark:bg-yellow-900/10'
                      : 'border-gray-200 dark:border-gray-700 opacity-60'
                  }`}
                >
                  <div className={`w-12 h-12 mx-auto mb-3 rounded-full flex items-center justify-center ${getTierColor(badge.tier)}`}>
                    <div className="text-white">
                      {badge.icon}
                    </div>
                  </div>
                  
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-1 text-sm">{badge.name}</h4>
                  <span className={`text-xs font-medium ${
                    badge.tier === 'bronze' ? 'text-amber-700' :
                    badge.tier === 'silver' ? 'text-gray-600' :
                    badge.tier === 'gold' ? 'text-yellow-600' :
                    'text-cyan-600'
                  }`}>
                    {badge.tier}
                  </span>
                </div>
              ))}
            </div>
            
            <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Next Badge</h3>
              <div className="flex items-center space-x-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                  <Flame className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">Perfect Streak</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Complete 7 days without missing</p>
                </div>
              </div>
            </div>
          </div>

          {/* XP Progress */}
          <div className="bg-gradient-to-br from-blue-600 via-purple-600 to-cyan-500 rounded-2xl p-6 text-white">
            <h3 className="text-xl font-bold mb-4">XP Progress</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Current Level</span>
                  <span>15</span>
                </div>
                <div className="h-2 bg-white/30 rounded-full overflow-hidden">
                  <div className="h-full bg-white rounded-full" style={{ width: '85%' }} />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-white/20 rounded-xl">
                  <div className="text-2xl font-bold mb-1">3,420</div>
                  <div className="text-sm opacity-90">XP to next level</div>
                </div>
                <div className="p-3 bg-white/20 rounded-xl">
                  <div className="text-2xl font-bold mb-1">2.5x</div>
                  <div className="text-sm opacity-90">Multiplier active</div>
                </div>
              </div>
              
              <button className="w-full py-3 bg-white text-blue-600 rounded-xl font-semibold hover:bg-gray-100 transition-colors">
                Claim Daily Bonus
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const formatNumber = (num: number): string => {
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return num.toString();
};

export default StudentAchievementsPage;
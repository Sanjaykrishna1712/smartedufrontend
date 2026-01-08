// src/pages/Dashboard/StudentSettingsPage.tsx
import React, { useState } from 'react';
import { 
  Settings, 
  User, 
  Bell, 
  Shield, 
  Globe, 
  Moon, 
  Eye, 
  EyeOff, 
  Save, 
  X, 
  CheckCircle,
  Download,
  Upload,
  Trash2,
  Key,
  HelpCircle,
  MessageSquare,
  Calendar,
  BookOpen,
  Target,
  Zap,
  Users,
  CreditCard,
  ChevronRight
} from 'lucide-react';

interface NotificationSetting {
  id: number;
  label: string;
  description: string;
  enabled: boolean;
  category: 'learning' | 'system' | 'social' | 'reminders';
}

interface PrivacySetting {
  id: number;
  label: string;
  description: string;
  value: 'public' | 'private' | 'friends';
}

const StudentSettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [darkMode, setDarkMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [notifications, setNotifications] = useState<NotificationSetting[]>([
    { id: 1, label: 'Lesson Reminders', description: 'Get notified before scheduled lessons', enabled: true, category: 'learning' },
    { id: 2, label: 'Assignment Due Dates', description: 'Reminders for upcoming assignments', enabled: true, category: 'learning' },
    { id: 3, label: 'Study Group Invites', description: 'Notifications for group study sessions', enabled: true, category: 'social' },
    { id: 4, label: 'Achievement Unlocks', description: 'When you earn new achievements', enabled: true, category: 'system' },
    { id: 5, label: 'Weekly Progress Reports', description: 'Summary of your weekly performance', enabled: false, category: 'system' },
    { id: 6, label: 'New Course Materials', description: 'When teachers upload new content', enabled: true, category: 'learning' },
    { id: 7, label: 'AI Tutor Suggestions', description: 'Personalized learning suggestions', enabled: false, category: 'learning' },
    { id: 8, label: 'Leaderboard Updates', description: 'When your ranking changes', enabled: true, category: 'social' },
  ]);

  const [privacySettings, setPrivacySettings] = useState<PrivacySetting[]>([
    { id: 1, label: 'Profile Visibility', description: 'Who can see your profile', value: 'friends' },
    { id: 2, label: 'Progress Sharing', description: 'Share your learning progress', value: 'private' },
    { id: 3, label: 'Achievements Display', description: 'Show earned achievements', value: 'public' },
    { id: 4, label: 'Study Group Activity', description: 'Show when you\'re active in groups', value: 'friends' },
  ]);

  const [profileData, setProfileData] = useState({
    name: 'Sanjay',
    email: 'Sanjay@gmail.com',
    phone: '+91 8522972205',
    bio: 'Passionate about mathematics and computer science. Currently exploring AI and machine learning.',
    school: 'University of Technology',
    grade: '12th Grade',
    major: 'Computer Science',
  });

  const toggleNotification = (id: number) => {
    setNotifications(prev => prev.map(notif => 
      notif.id === id ? { ...notif, enabled: !notif.enabled } : notif
    ));
  };

  const updatePrivacySetting = (id: number, value: 'public' | 'private' | 'friends') => {
    setPrivacySettings(prev => prev.map(setting => 
      setting.id === id ? { ...setting, value } : setting
    ));
  };

  const handleSave = () => {
    alert('Settings saved successfully!');
  };

  const handleExportData = () => {
    alert('Data export started. You will receive an email with your data shortly.');
  };

  const handleDeleteAccount = () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      alert('Account deletion requested. Please check your email for confirmation.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Settings</h1>
        <p className="text-gray-600 dark:text-gray-400">Manage your account preferences and settings</p>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Settings Navigation */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg sticky top-6">
            <div className="p-4">
              <nav className="space-y-2">
                {[
                  { id: 'profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
                  { id: 'notifications', label: 'Notifications', icon: <Bell className="w-5 h-5" /> },
                  { id: 'privacy', label: 'Privacy & Security', icon: <Shield className="w-5 h-5" /> },
                  { id: 'appearance', label: 'Appearance', icon: <Moon className="w-5 h-5" /> },
                  { id: 'learning', label: 'Learning Preferences', icon: <BookOpen className="w-5 h-5" /> },
                  { id: 'account', label: 'Account', icon: <Settings className="w-5 h-5" /> },
                  { id: 'support', label: 'Help & Support', icon: <HelpCircle className="w-5 h-5" /> },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center space-x-3 p-3 rounded-xl transition-colors ${
                      activeTab === tab.id
                        ? 'bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/30 dark:to-purple-900/30 text-blue-600 dark:text-blue-400'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    {tab.icon}
                    <span className="font-medium">{tab.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>
        </div>

        {/* Settings Content */}
        <div className="lg:col-span-3">
          {/* Profile Settings */}
          {activeTab === 'profile' && (
            <div className="space-y-8">
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Profile Information</h2>
                  <User className="w-6 h-6 text-blue-500" />
                </div>

                <div className="space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center gap-6">
                    <div className="md:w-1/3">
                      <div className="w-32 h-32 mx-auto bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                        <span className="text-4xl text-white font-bold">JD</span>
                      </div>
                      <button className="w-full mt-4 px-4 py-2 text-blue-600 hover:text-blue-700 dark:text-blue-400 border border-blue-600 dark:border-blue-400 rounded-lg">
                        Change Photo
                      </button>
                    </div>

                    <div className="md:w-2/3 space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Full Name
                          </label>
                          <input
                            type="text"
                            value={profileData.name}
                            onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Email Address
                          </label>
                          <input
                            type="email"
                            value={profileData.email}
                            onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Bio
                        </label>
                        <textarea
                          value={profileData.bio}
                          onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                          rows={3}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        />
                      </div>

                      <div className="grid md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            School
                          </label>
                          <input
                            type="text"
                            value={profileData.school}
                            onChange={(e) => setProfileData({...profileData, school: e.target.value})}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Grade Level
                          </label>
                          <input
                            type="text"
                            value={profileData.grade}
                            onChange={(e) => setProfileData({...profileData, grade: e.target.value})}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Major/Interest
                          </label>
                          <input
                            type="text"
                            value={profileData.major}
                            onChange={(e) => setProfileData({...profileData, major: e.target.value})}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Learning Goals</h2>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="p-4 border-2 border-blue-200 dark:border-blue-800 rounded-xl">
                    <div className="flex items-center justify-between mb-3">
                      <Target className="w-6 h-6 text-blue-500" />
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 rounded-full text-sm">
                        Daily
                      </span>
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Daily Learning Target</h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-3">Complete 3 lessons per day</p>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 rounded-full" style={{ width: '67%' }} />
                    </div>
                    <div className="flex justify-between text-sm text-gray-500 mt-2">
                      <span>2/3 completed</span>
                      <span>67%</span>
                    </div>
                  </div>

                  <div className="p-4 border-2 border-green-200 dark:border-green-800 rounded-xl">
                    <div className="flex items-center justify-between mb-3">
                      <Zap className="w-6 h-6 text-green-500" />
                      <span className="px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 rounded-full text-sm">
                        Weekly
                      </span>
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Weekly Mastery</h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-3">Achieve 85%+ in weekly quizzes</p>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div className="h-full bg-green-500 rounded-full" style={{ width: '92%' }} />
                    </div>
                    <div className="flex justify-between text-sm text-gray-500 mt-2">
                      <span>92% average</span>
                      <span>On track</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Notifications Settings */}
          {activeTab === 'notifications' && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Notification Preferences</h2>
                <Bell className="w-6 h-6 text-blue-500" />
              </div>

              <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  {notifications.map((notif) => (
                    <div 
                      key={notif.id}
                      className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-gray-900 dark:text-white">{notif.label}</h3>
                        <button
                          onClick={() => toggleNotification(notif.id)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            notif.enabled 
                              ? 'bg-gradient-to-r from-blue-500 to-purple-500' 
                              : 'bg-gray-300 dark:bg-gray-600'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              notif.enabled ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{notif.description}</p>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        notif.category === 'learning' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30' :
                        notif.category === 'system' ? 'bg-gray-100 text-gray-800 dark:bg-gray-900/30' :
                        notif.category === 'social' ? 'bg-green-100 text-green-800 dark:bg-green-900/30' :
                        'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30'
                      }`}>
                        {notif.category}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-gray-800 dark:to-gray-900 rounded-xl">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Notification Schedule</h3>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <p className="text-gray-600 dark:text-gray-400">Choose when you receive notifications</p>
                    <select className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800">
                      <option>9:00 AM - 9:00 PM</option>
                      <option>8:00 AM - 8:00 PM</option>
                      <option>All day (24/7)</option>
                      <option>Custom hours</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Privacy & Security */}
          {activeTab === 'privacy' && (
            <div className="space-y-8">
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Privacy Settings</h2>
                  <Shield className="w-6 h-6 text-blue-500" />
                </div>

                <div className="space-y-6">
                  {privacySettings.map((setting) => (
                    <div key={setting.id} className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 border border-gray-200 dark:border-gray-700 rounded-xl">
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{setting.label}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{setting.description}</p>
                      </div>
                      
                      <div className="flex space-x-2">
                        {(['public', 'friends', 'private'] as const).map((option) => (
                          <button
                            key={option}
                            onClick={() => updatePrivacySetting(setting.id, option)}
                            className={`px-4 py-2 rounded-lg transition-colors ${
                              setting.value === option
                                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                            }`}
                          >
                            {option.charAt(0).toUpperCase() + option.slice(1)}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Security</h2>
                
                <div className="space-y-6">
                  <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Change Password</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Update your password regularly for security</p>
                      </div>
                      <button className="px-4 py-2 text-blue-600 hover:text-blue-700 dark:text-blue-400 border border-blue-600 dark:border-blue-400 rounded-lg">
                        Change
                      </button>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="relative">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Current Password
                        </label>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-10"
                        >
                          {showPassword ? <EyeOff className="w-5 h-5 text-gray-500" /> : <Eye className="w-5 h-5 text-gray-500" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Two-Factor Authentication</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Add an extra layer of security</p>
                      </div>
                      <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-md">
                        Enable 2FA
                      </button>
                    </div>
                  </div>

                  <div className="p-4 border border-red-200 dark:border-red-800 rounded-xl bg-red-50 dark:bg-red-900/10">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-red-900 dark:text-red-300 mb-1">Account Deletion</h3>
                        <p className="text-sm text-red-700 dark:text-red-400">This action cannot be undone</p>
                      </div>
                      <button
                        onClick={handleDeleteAccount}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                      >
                        Delete Account
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Appearance Settings */}
          {activeTab === 'appearance' && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Appearance</h2>
                <Moon className="w-6 h-6 text-blue-500" />
              </div>

              <div className="space-y-8">
                <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Dark Mode</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Toggle between light and dark themes</p>
                    </div>
                    <button
                      onClick={() => setDarkMode(!darkMode)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        darkMode 
                          ? 'bg-gradient-to-r from-blue-500 to-purple-500' 
                          : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          darkMode ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Theme Color</h3>
                  <div className="grid grid-cols-5 gap-4">
                    {['blue', 'green', 'purple', 'orange', 'cyan'].map((color) => (
                      <button
                        key={color}
                        className={`h-12 rounded-lg ${
                          color === 'blue' ? 'bg-gradient-to-r from-blue-500 to-cyan-500' :
                          color === 'green' ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                          color === 'purple' ? 'bg-gradient-to-r from-purple-500 to-pink-500' :
                          color === 'orange' ? 'bg-gradient-to-r from-orange-500 to-red-500' :
                          'bg-gradient-to-r from-cyan-500 to-blue-500'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Font Size</h3>
                  <div className="flex items-center space-x-4">
                    <span className="text-sm">Small</span>
                    <input
                      type="range"
                      min="12"
                      max="20"
                      defaultValue="16"
                      className="flex-1"
                    />
                    <span className="text-lg">Large</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Learning Preferences */}
          {activeTab === 'learning' && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Learning Preferences</h2>
                <BookOpen className="w-6 h-6 text-blue-500" />
              </div>

              <div className="space-y-6">
                <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Preferred Learning Style</h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    {['Visual', 'Auditory', 'Reading/Writing', 'Kinesthetic', 'Mixed'].map((style) => (
                      <button
                        key={style}
                        className="p-4 border border-gray-300 dark:border-gray-600 rounded-xl hover:border-blue-500 dark:hover:border-blue-500 transition-colors"
                      >
                        {style}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Daily Study Hours</h3>
                  <select className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800">
                    <option>1-2 hours</option>
                    <option>2-3 hours</option>
                    <option>3-4 hours</option>
                    <option>4+ hours</option>
                  </select>
                </div>

                <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Preferred Study Times</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {['Morning (6 AM - 12 PM)', 'Afternoon (12 PM - 6 PM)', 'Evening (6 PM - 10 PM)', 'Night (10 PM - 2 AM)'].map((time) => (
                      <button
                        key={time}
                        className="p-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:border-blue-500 dark:hover:border-blue-500 transition-colors text-left"
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Account Settings */}
          {activeTab === 'account' && (
            <div className="space-y-8">
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Account Management</h2>
                
                <div className="space-y-6">
                  <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Export Data</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Download all your learning data</p>
                      </div>
                      <button
                        onClick={handleExportData}
                        className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-md flex items-center"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Export Data
                      </button>
                    </div>
                  </div>

                  <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Linked Accounts</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Connect other services</p>
                      </div>
                      <div className="flex space-x-2">
                        <button className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg">
                          Google
                        </button>
                        <button className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg">
                          Microsoft
                        </button>
                        <button className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg">
                          GitHub
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Subscription</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Manage your subscription plan</p>
                      </div>
                      <button className="px-4 py-2 text-blue-600 hover:text-blue-700 dark:text-blue-400 border border-blue-600 dark:border-blue-400 rounded-lg">
                        View Plans
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-red-900 dark:text-red-300 mb-4">Danger Zone</h2>
                <div className="space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h3 className="font-semibold text-red-900 dark:text-red-300 mb-1">Delete Account</h3>
                      <p className="text-sm text-red-700 dark:text-red-400">Permanently delete your account and all data</p>
                    </div>
                    <button
                      onClick={handleDeleteAccount}
                      className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 whitespace-nowrap"
                    >
                      Delete Account
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Help & Support */}
          {activeTab === 'support' && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Help & Support</h2>
                <HelpCircle className="w-6 h-6 text-blue-500" />
              </div>

              <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="p-6 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-blue-500 dark:hover:border-blue-500 transition-colors">
                    <HelpCircle className="w-8 h-8 text-blue-500 mb-4" />
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Help Center</h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">Find answers to common questions</p>
                    <button className="text-blue-600 hover:text-blue-700 dark:text-blue-400">
                      Visit Help Center →
                    </button>
                  </div>

                  <div className="p-6 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-blue-500 dark:hover:border-blue-500 transition-colors">
                    <MessageSquare className="w-8 h-8 text-blue-500 mb-4" />
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Live Support</h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">Chat with our support team 24/7</p>
                    <button className="text-blue-600 hover:text-blue-700 dark:text-blue-400">
                      Start Chat →
                    </button>
                  </div>
                </div>

                <div className="p-6 border border-gray-200 dark:border-gray-700 rounded-xl">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Contact Information</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Email Support
                      </label>
                      <p className="text-gray-600 dark:text-gray-400">support@intellilearn.com</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Phone Support
                      </label>
                      <p className="text-gray-600 dark:text-gray-400">1-800-INTELLI (1-800-468-3554)</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Office Hours
                      </label>
                      <p className="text-gray-600 dark:text-gray-400">Monday - Friday, 9:00 AM - 6:00 PM EST</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Save Button */}
          {activeTab !== 'support' && (
            <div className="mt-8 flex justify-end">
              <button
                onClick={handleSave}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all flex items-center"
              >
                <Save className="w-5 h-5 mr-2" />
                Save Changes
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentSettingsPage;
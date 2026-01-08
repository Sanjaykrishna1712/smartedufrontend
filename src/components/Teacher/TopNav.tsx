import React, { useState } from 'react';
import { MessageSquare, Shield, LogOut, User, Settings, ChevronDown } from 'lucide-react';
import { BellIcon } from './BellIcon';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface TopNavProps {
  onToggleSidebar: () => void;
  sidebarCollapsed: boolean;
}

const TopNav: React.FC<TopNavProps> = ({ onToggleSidebar, sidebarCollapsed }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      setShowUserMenu(false);
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleProfileClick = () => {
    setShowUserMenu(false);
    navigate('/dashboard/teacher/profile');
  };

  const handleSettingsClick = () => {
    setShowUserMenu(false);
    navigate('/dashboard/teacher/settings');
  };

  // Get user initials for avatar
  const getUserInitials = () => {
    if (!user?.fullName) return 'T';
    return user.fullName
      .split(' ')
      .map(name => name[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Get user role display text
  const getUserRole = () => {
    if (!user) return 'Teacher';
    return user.role === 'teacher' ? 'Teacher' : 
           user.role === 'principal' ? 'Principal' : 
           user.role === 'admin' ? 'Administrator' : 'User';
  };

  return (
    <>
      <header 
        className={`
          bg-white dark:bg-gray-800 
          border-b border-gray-200 dark:border-gray-700 
          fixed top-0 right-0 z-40
          transition-all duration-300 ease-in-out
          ${sidebarCollapsed ? 'left-20' : 'left-64'}
          ${sidebarCollapsed ? 'w-[calc(100%-5rem)]' : 'w-[calc(100%-16rem)]'}
        `}
      >
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={onToggleSidebar}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                aria-label="Toggle sidebar"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900 dark:text-white">IntelliLearn</h1>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Teacher Portal</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Messages */}
              <button 
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg relative"
                onClick={() => setShowNotifications(!showNotifications)}
              >
                <MessageSquare className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  3
                </span>
              </button>

              {/* Notifications */}
              <button 
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                onClick={() => setShowNotifications(!showNotifications)}
              >
                <BellIcon className="w-5 h-5" />
              </button>

              {/* User Profile */}
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                    {getUserInitials()}
                  </div>
                  <div className="text-left">
                    <div className="font-medium text-gray-900 dark:text-white">
                      {user?.fullName || 'Loading...'}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {getUserRole()}
                      {user?.subject && ` • ${user.subject}`}
                    </div>
                  </div>
                  <ChevronDown className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                </button>

                {/* User Dropdown Menu */}
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50">
                    <button
                      onClick={handleProfileClick}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      <User className="w-4 h-4" />
                      My Profile
                    </button>
                    <button
                      onClick={handleSettingsClick}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      <Settings className="w-4 h-4" />
                      Settings
                    </button>
                    <div className="border-t border-gray-200 dark:border-gray-700 my-1"></div>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Notifications Panel */}
      {showNotifications && (
        <div className="fixed right-4 top-20 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-white">Notifications</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">You have 3 unread messages</p>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {[
              { id: 1, title: 'New Assignment', message: 'Math homework due tomorrow', time: '10 min ago' },
              { id: 2, title: 'Meeting Reminder', message: 'Staff meeting at 2 PM', time: '1 hour ago' },
              { id: 3, title: 'Grade Posted', message: 'Physics test grades are available', time: '2 hours ago' },
            ].map(notification => (
              <div key={notification.id} className="p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">{notification.title}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{notification.message}</p>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400">{notification.time}</span>
                </div>
              </div>
            ))}
          </div>
          <button 
            onClick={() => setShowNotifications(false)}
            className="w-full p-3 text-center text-blue-600 dark:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-b-lg"
          >
            Mark all as read
          </button>
        </div>
      )}

      {/* Close menus when clicking outside */}
      {(showUserMenu || showNotifications) && (
        <div 
          className="fixed inset-0 z-40"
          onClick={() => {
            setShowUserMenu(false);
            setShowNotifications(false);
          }}
        />
      )}
    </>
  );
};

export default TopNav;
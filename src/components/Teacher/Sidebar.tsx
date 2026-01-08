import React from 'react';
import { 
  BarChart3, Users, BookOpen, Hash, PieChart, Brain, MessageSquare,
  Calendar, Home, LogOut, Settings, User, ChevronLeft, ChevronRight
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
  requiresAuth?: boolean;
}

interface SidebarProps {
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  sidebarCollapsed,
  onToggleSidebar
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  
  // Extract active section from path
  const activeSection = location.pathname.split('/').pop() || 'overview';

  const sidebarItems: SidebarItem[] = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-5 h-5" />, path: '' },
    { id: 'students', label: 'Students', icon: <Users className="w-5 h-5" />, path: 'students' },
    { id: 'content', label: 'Content', icon: <BookOpen className="w-5 h-5" />, path: 'content' },
    { id: 'quizzes', label: 'Quizzes', icon: <Hash className="w-5 h-5" />, path: 'quizzes' },
    { id: 'analytics', label: 'Analytics', icon: <PieChart className="w-5 h-5" />, path: 'analytics' },
    { id: 'insights', label: 'AI Insights', icon: <Brain className="w-5 h-5" />, path: 'insights' },
    { id: 'communication', label: 'Communication', icon: <MessageSquare className="w-5 h-5" />, path: 'communication' },
    { id: 'calendar', label: 'Calendar', icon: <Calendar className="w-5 h-5" />, path: 'calendar' },
  ];

  const handleNavigation = (path: string) => {
    navigate(`/dashboard/teacher/${path}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleProfile = () => {
    navigate('/dashboard/teacher/profile');
  };

  const handleSettings = () => {
    navigate('/dashboard/teacher/settings');
  };

  const handleHome = () => {
    navigate('/');
  };

  // Filter sidebar items based on user permissions
  const filteredSidebarItems = sidebarItems.filter(item => {
    if (!item.requiresAuth) return true;
    return user?.role === 'teacher' || user?.role === 'admin';
  });

  // Get user initials for sidebar avatar
  const getUserInitials = () => {
    if (!user?.fullName) return 'T';
    return user.fullName
      .split(' ')
      .map(name => name[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <aside 
      className={`
        bg-white dark:bg-gray-800 
        border-r border-gray-200 dark:border-gray-700 
        fixed left-0 top-0 h-screen z-30
        transition-all duration-300 ease-in-out
        flex flex-col
        ${sidebarCollapsed ? 'w-20' : 'w-64'}
      `}
    >
      <nav className="flex-1 p-4 overflow-y-auto">
        
        
        

        {/* Navigation Items */}
        <div className="space-y-1">
          {filteredSidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavigation(item.path)}
              className={`
                w-full flex items-center gap-3 rounded-lg transition-colors group
                ${sidebarCollapsed ? 'px-3 py-3 justify-center' : 'px-4 py-3'}
                ${
                  activeSection === item.path || (item.path === '' && activeSection === 'teacher')
                    ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
                }
              `}
              title={sidebarCollapsed ? item.label : ''}
            >
              <div className={
                activeSection === item.path || (item.path === '' && activeSection === 'teacher')
                  ? 'text-white'
                  : 'text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-300'
              }>
                {item.icon}
              </div>
              {!sidebarCollapsed && (
                <span className="whitespace-nowrap font-medium">{item.label}</span>
              )}
            </button>
          ))}
        </div>

        </nav>

      {/* Bottom Section */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        {/* User Menu (collapsed mode) */}
        {sidebarCollapsed && (
          <div className="space-y-2">
            <button
              onClick={handleProfile}
              className="w-full p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg flex justify-center"
              title="Profile"
            >
              <User className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            </button>
           
            <button
              onClick={handleLogout}
              className="w-full p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg flex justify-center"
              title="Logout"
            >
              <LogOut className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            </button>
          </div>
        )}

        {/* User Menu (expanded mode) */}
        {!sidebarCollapsed && (
          <div className="space-y-2">
            <button
              onClick={handleProfile}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
            >
              <User className="w-4 h-4" />
              My Profile
            </button>
            
            
            <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        )}

        
      </div>
    </aside>
  );
};

export default Sidebar;
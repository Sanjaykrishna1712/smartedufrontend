import React from 'react';
import { 
  BarChart3, Users, BookOpen, Hash, PieChart, Brain, MessageSquare,
  Plus, Download, Calendar
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
}

const FixedSidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const activeSection = location.pathname.split('/').pop() || 'overview';

  const sidebarItems: SidebarItem[] = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-5 h-5" />, path: '' },
    { id: 'students', label: 'Students', icon: <Users className="w-5 h-5" />, path: 'students' },
    { id: 'content', label: 'Content', icon: <BookOpen className="w-5 h-5" />, path: 'content' },
    { id: 'quizzes', label: 'Quizzes', icon: <Hash className="w-5 h-5" />, path: 'quizzes' },
    { id: 'analytics', label: 'Analytics', icon: <PieChart className="w-5 h-5" />, path: 'analytics' },
    { id: 'insights', label: 'AI Insights', icon: <Brain className="w-5 h-5" />, path: 'insights' },
    { id: 'communication', label: 'Communication', icon: <MessageSquare className="w-5 h-5" />, path: 'communication' },
    { id: 'calendar', label: 'Calendar', icon: <Calendar className="w-5 h-5" />, path: 'calendar' }, // Added calendar here
  ];

  const handleNavigation = (path: string) => {
    navigate(`/dashboard/teacher/${path}`);
  };

  return (
    <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 fixed left-0 top-0 h-screen z-40">
      <nav className="p-4 h-full overflow-y-auto">
        {/* Logo/Brand */}
        

        {/* Navigation Items */}
        <div className="space-y-1">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavigation(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                activeSection === item.path || (item.path === '' && activeSection === 'teacher')
                  ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
          <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            Quick Actions
          </h3>
          <div className="space-y-2">
            <button 
              onClick={() => handleNavigation('calendar')} 
              className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
            >
              <Calendar className="w-4 h-4" />
              View Calendar
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
              <Plus className="w-4 h-4" />
              Create Assignment
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
              <Download className="w-4 h-4" />
              Export Reports
            </button>
          </div>
        </div>
      </nav>
    </aside>
  );
};

export default FixedSidebar;
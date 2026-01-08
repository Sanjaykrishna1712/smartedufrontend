// src/components/Layout/StudentSidebar.tsx
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  BookOpen,
  BarChart3,
  Trophy,
  MessageSquare,
  Upload,
  Calendar,
  HelpCircle,
  Settings,
  LogOut,
  Brain,
  Users,
  FileText,
  Target,
  GraduationCap
} from 'lucide-react';

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
  description?: string;
}

const StudentSidebar: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const location = useLocation();
  
  const sidebarItems: SidebarItem[] = [
    { 
      id: 'overview', 
      label: 'Dashboard Overview', 
      icon: <Home className="w-5 h-5" />, 
      path: '/dashboard/student',
      description: 'Main dashboard with learning stats and progress'
    },
    { 
      id: 'courses', 
      label: 'My Courses', 
      icon: <BookOpen className="w-5 h-5" />, 
      path: '/dashboard/student/courses',
      description: 'Access and manage your enrolled courses'
    },
    { 
      id: 'analytics', 
      label: 'Analytics', 
      icon: <BarChart3 className="w-5 h-5" />, 
      path: '/dashboard/student/analytics', 
      description: 'Detailed learning analytics and performance insights'
    },
    { 
      id: 'achievements', 
      label: 'Achievements', 
      icon: <Trophy className="w-5 h-5" />, 
      path: '/dashboard/student/achievements',
      description: 'View earned badges, trophies, and achievements'
    },
    { 
      id: 'ai-tutor', 
      label: 'AI Tutor Sessions', 
      icon: <MessageSquare className="w-5 h-5" />, 
      path: '/dashboard/student/ai-tutor',
      description: 'Interactive AI-powered tutoring and Q&A sessions'
    },
    { 
      id: 'upload', 
      label: 'Upload & Ask', 
      icon: <Upload className="w-5 h-5" />, 
      path: '/dashboard/student/upload',
      description: 'Upload study materials and ask questions'
    },
    { 
      id: 'calendar', 
      label: 'Calendar', 
      icon: <Calendar className="w-5 h-5" />, 
      path: '/dashboard/student/calendar',
      description: 'Schedule and view learning sessions & deadlines'
    },
    { 
      id: 'support', 
      label: 'Support Chat', 
      icon: <HelpCircle className="w-5 h-5" />, 
      path: '/dashboard/student/support',
      description: 'Get help from teachers and support staff'
    },
    
    { 
      id: 'assignments', 
      label: 'Assignments', 
      icon: <FileText className="w-5 h-5" />, 
      path: '/dashboard/student/assignments',
      description: 'View and submit assignments with deadlines'
    },
    { 
      id: 'goals', 
      label: 'Learning Goals', 
      icon: <Target className="w-5 h-5" />, 
      path: '/dashboard/student/goals',
      description: 'Set and track personalized learning objectives'
    },
    { 
      id: 'learning-path', 
      label: 'Learning Path', 
      icon: <GraduationCap className="w-5 h-5" />, 
      path: '/dashboard/student/learning-path',
      description: 'Personalized adaptive learning journey'
    },
    // In src/components/Layout/StudentSidebar.tsx
// Add this item to the sidebarItems array:
{
  id: 'profile',
  label: 'My Profile',
  icon: <Users className="w-5 h-5" />,
  path: '/dashboard/student/profile',
  description: 'View and edit your personal profile information'
},
  ];

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_role');
    localStorage.removeItem('onboarding_data');
    window.location.href = '/login';
  };

  return (
    <>
      <aside className={`fixed lg:sticky lg:top-16 h-[calc(100vh-64px)] w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } z-30`}>
        <div className="h-full flex flex-col">
          {/* Top Section */}
          <div className="flex-shrink-0 pt-6 pb-4 px-4">
            

            {/* Mobile Search */}
            <div className="mb-6 md:hidden">
              <div className="relative">
                <input
                  type="search"
                  placeholder="Search..."
                  className="w-full pl-4 pr-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Navigation - Scrollable */}
          <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
            {sidebarItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <div key={item.id} className="relative group">
                  <Link
                    to={item.path}
                    onClick={() => window.innerWidth < 1024 && onClose()}
                    className={`flex items-center space-x-3 p-3 rounded-xl transition-colors ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/30 dark:to-purple-900/30 text-blue-600 dark:text-blue-400'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <div className={`${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'}`}>
                      {item.icon}
                    </div>
                    <span className="font-medium">{item.label}</span>
                  </Link>
                  
                  
                </div>
              );
            })}
          </nav>

          
        </div>
      </aside>

      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={onClose}
        />
      )}
    </>
  );
};

export default StudentSidebar;
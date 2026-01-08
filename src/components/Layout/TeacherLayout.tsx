import React, { useState } from 'react';
import Sidebar from '../../components/Teacher/Sidebar';
import TopNav from '../../components/Teacher/TopNav';
import KeyboardShortcuts from '../../components/Teacher/KeyboardShortcuts';

interface TeacherLayoutProps {
  children: React.ReactNode;
}

const TeacherLayout: React.FC<TeacherLayoutProps> = ({ children }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleToggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Pass sidebarCollapsed prop to TopNav */}
      <TopNav 
        onToggleSidebar={handleToggleSidebar} 
        sidebarCollapsed={sidebarCollapsed}
      />
      <Sidebar 
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={handleToggleSidebar}
      />
      
      <main 
        className={`
          pt-16
          transition-all duration-300 ease-in-out
          ${sidebarCollapsed ? 'ml-20' : 'ml-64'}
        `}
      >
        <div className="p-6">
          {children}
          <KeyboardShortcuts />
        </div>
      </main>
    </div>
  );
};

export default TeacherLayout;
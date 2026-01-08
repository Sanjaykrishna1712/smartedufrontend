import React from 'react';
import type { LucideIcon } from "lucide-react";

interface RecentActivityProps {
  id: number;
  user: string;
  action: string;
  target: string;
  time: string;
  icon: LucideIcon;
}

const RecentActivity: React.FC<RecentActivityProps> = ({
  user,
  action,
  target,
  time,
  icon: Icon
}) => {
  return (
    <div className="flex items-center p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors">
      <div className="flex-shrink-0 mr-4">
        <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center">
          <Icon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-900 dark:text-white">
          <span className="font-medium">{user}</span> {action} <span className="font-medium">{target}</span>
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          {time}
        </p>
      </div>
    </div>
  );
};

export default RecentActivity;
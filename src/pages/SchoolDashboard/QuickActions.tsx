import React from 'react';
import { Link } from 'react-router-dom';
import type { LucideIcon } from "lucide-react";

interface QuickActionsProps {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
  color: string;
}

const QuickActions: React.FC<QuickActionsProps> = ({
  title,
  description,
  icon: Icon,
  href,
  color
}) => {
  return (
    <Link
      to={href}
      className="block group bg-white dark:bg-gray-800 rounded-xl shadow-sm p-5 hover:shadow-md transition-all duration-300 hover:scale-[1.02] border border-gray-200 dark:border-gray-700 hover:border-blue-200 dark:hover:border-blue-700"
    >
      <div className="flex items-start">
        <div className={`${color} p-3 rounded-lg mr-4 group-hover:scale-110 transition-transform`}>
          <Icon className="h-5 w-5 text-white" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {title}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            {description}
          </p>
        </div>
      </div>
      <div className="mt-4 flex items-center text-sm text-blue-600 dark:text-blue-400 font-medium">
        <span>Take action</span>
        <svg className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </Link>
  );
};

export default QuickActions;
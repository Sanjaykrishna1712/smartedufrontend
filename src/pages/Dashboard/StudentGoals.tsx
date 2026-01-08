// src/pages/Dashboard/StudentGoals.tsx
import React, { useState } from 'react';
import { Target, Trophy, TrendingUp, Plus, Edit, Trash2 } from 'lucide-react';

const StudentGoals = () => {
  const [goals, setGoals] = useState([
    { id: 1, title: 'Complete Algebra Course', progress: 75, target: 100, deadline: '2024-02-01', category: 'Mathematics' },
    { id: 2, title: 'Read 5 English Books', progress: 2, target: 5, deadline: '2024-03-15', category: 'Literature' },
    { id: 3, title: 'Achieve 90% in Science', progress: 85, target: 90, deadline: '2024-01-31', category: 'Science' },
    { id: 4, title: 'Learn Python Basics', progress: 40, target: 100, deadline: '2024-02-28', category: 'Programming' },
  ]);

  const addNewGoal = () => {
    // Implementation for adding new goal
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Learning Goals</h1>
        <p className="text-gray-600 dark:text-gray-400">Set and track your learning objectives</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Goals List */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Your Learning Goals</h2>
              <button 
                onClick={addNewGoal}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>New Goal</span>
              </button>
            </div>

            <div className="space-y-4">
              {goals.map((goal) => (
                <div key={goal.id} className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                        <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">{goal.title}</h3>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded-full">
                            {goal.category}
                          </span>
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            Deadline: {goal.deadline}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                        <Edit className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                      </button>
                      <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                        <Trash2 className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                      </button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-3">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600 dark:text-gray-400">Progress</span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {goal.progress}/{goal.target} ({Math.round((goal.progress/goal.target)*100)}%)
                      </span>
                    </div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                        style={{ width: `${(goal.progress/goal.target)*100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Goals Sidebar */}
        <div className="space-y-6">
          {/* Achievement Stats */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Goal Achievement</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Trophy className="w-8 h-8 text-green-500" />
                  <div>
                    <p className="font-bold text-2xl text-gray-900 dark:text-white">2</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Goals Achieved</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="flex items-center space-x-3">
                  <TrendingUp className="w-8 h-8 text-blue-500" />
                  <div>
                    <p className="font-bold text-2xl text-gray-900 dark:text-white">68%</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Average Progress</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Create New Goal Form */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Create New Goal</h3>
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Goal Title
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg"
                  placeholder="e.g., Complete Calculus Course"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Category
                </label>
                <select className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg">
                  <option>Mathematics</option>
                  <option>Science</option>
                  <option>Literature</option>
                  <option>Programming</option>
                  <option>History</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Target
                  </label>
                  <input
                    type="number"
                    className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg"
                    placeholder="100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Deadline
                  </label>
                  <input
                    type="date"
                    className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:opacity-90 transition-opacity"
              >
                Create Goal
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentGoals;
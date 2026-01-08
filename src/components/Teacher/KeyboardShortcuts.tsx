import React from 'react';

const KeyboardShortcuts: React.FC = () => {
  return (
    <div className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
      <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs">Ctrl</kbd> + 
      <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs mx-1">S</kbd> to save •
      <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs mx-2">Ctrl</kbd> + 
      <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs mx-1">E</kbd> to edit •
      <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs mx-2">/</kbd> to search
    </div>
  );
};

export default KeyboardShortcuts;
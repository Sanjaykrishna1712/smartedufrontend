// src/pages/Dashboard/StudentUploadPage.tsx
import React from 'react';
import { Globe, Maximize2, RefreshCw, Home } from 'lucide-react';

const StudentUploadPage: React.FC = () => {
  const [iframeKey, setIframeKey] = React.useState(0);
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  const reloadIframe = () => {
    setIframeKey(prev => prev + 1);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${isFullscreen ? 'p-0' : 'p-4 lg:p-6'}`}>
      {!isFullscreen && (
        <div className="max-w-7xl mx-auto mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Cerevyn AI Platform</h1>
              <p className="text-gray-600 dark:text-gray-400">Embedded AI-powered learning platform</p>
            </div>
            
          </div>
        </div>
      )}

      <div className={`${isFullscreen ? 'fixed inset-0 z-50' : 'max-w-7xl mx-auto'}`}>
        {/* Control Bar */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <div>
                <h2 className="font-bold text-gray-900 dark:text-white">Cerevyn AI</h2>
                <p className="text-xs text-gray-600 dark:text-gray-400 truncate max-w-md">
                  https://cere-shikshak-cerevyn.azurewebsites.net/
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={reloadIframe}
                className="px-3 py-1.5 flex items-center space-x-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reload</span>
              </button>
              <button
                onClick={toggleFullscreen}
                className="px-3 py-1.5 flex items-center space-x-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                <Maximize2 className="w-4 h-4" />
                <span>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Iframe */}
        <div className={`bg-white dark:bg-gray-800 ${!isFullscreen ? 'rounded-b-2xl shadow-xl' : ''}`}>
          <iframe
            key={iframeKey}
            src="https://cere-shikshak-cerevyn.azurewebsites.net/"
            title="Cerevyn AI Platform"
            className="w-full h-[calc(100vh-180px)] lg:h-[calc(100vh-150px)] border-0"
            sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-modals allow-same-origin"
            allow="camera; microphone; fullscreen; clipboard-read; clipboard-write; autoplay"
            referrerPolicy="no-referrer-when-downgrade"
            loading="lazy"
          />
        </div>
      </div>

      {!isFullscreen && (
        <div className="max-w-7xl mx-auto mt-6">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
            <h3 className="font-bold text-gray-900 dark:text-white mb-3">Platform Features</h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">AI Textbook Analysis</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Upload textbooks and get intelligent summaries, key point extraction, and contextual understanding.
                </p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Interactive Q&A</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Ask specific questions about your study material and get detailed, contextual answers powered by AI.
                </p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Smart Recommendations</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Get personalized study recommendations, practice problems, and additional resources based on your content.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentUploadPage;
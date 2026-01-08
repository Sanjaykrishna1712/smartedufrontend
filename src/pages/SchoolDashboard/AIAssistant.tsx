// src/pages/AIAssistant.tsx
import React, { useState } from 'react';
import { 
  Upload, 
  FileText, 
  BookOpen, 
  MessageSquare, 
  Download,
  Filter,
  Calendar,
  Users,
  BarChart,
  Sparkles,
  Brain,
  Clock,
  CheckCircle,
  AlertCircle,
  Eye,
  FileSpreadsheet
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface DocumentAnalysis {
  id: string;
  fileName: string;
  uploadedAt: string;
  status: 'processing' | 'completed' | 'failed';
  insights: string[];
  summary: string;
  type: 'lesson-plan' | 'student-work' | 'assessment' | 'curriculum';
}

interface ClassSummary {
  classId: string;
  className: string;
  subject: string;
  teacher: string;
  studentCount: number;
  lastSession: string;
  performanceTrend: 'improving' | 'declining' | 'stable';
  keyInsights: string[];
  recommendations: string[];
  averageScore: number;
}

const AIAssistant: React.FC = () => {
  const { user } = useAuth();
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'documents' | 'summary'>('documents');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  // Mock data - replace with API calls
  const documentAnalyses: DocumentAnalysis[] = [
    {
      id: '1',
      fileName: 'Math_Week5_Lesson_Plan.pdf',
      uploadedAt: '2024-01-15 10:30 AM',
      status: 'completed',
      type: 'lesson-plan',
      insights: [
        'Identified gaps in algebra concepts',
        'Suggested interactive activities for visual learners',
        'Recommended differentiated instruction strategies'
      ],
      summary: 'This lesson plan covers quadratic equations but could benefit from more real-world application examples.'
    },
    {
      id: '2',
      fileName: 'Science_Midterm_Results.xlsx',
      uploadedAt: '2024-01-14 02:15 PM',
      status: 'completed',
      type: 'assessment',
      insights: [
        '20% of students struggling with photosynthesis concepts',
        'Strong performance in chemistry sections',
        'Recommend targeted review sessions for biology topics'
      ],
      summary: 'Overall class average is 78%. Need to address specific learning gaps in biology.'
    },
    {
      id: '3',
      fileName: 'English_Essay_Rubric.docx',
      uploadedAt: '2024-01-13 09:45 AM',
      status: 'processing',
      type: 'curriculum',
      insights: [],
      summary: ''
    }
  ];

  const classSummaries: ClassSummary[] = [
    {
      classId: 'class-1',
      className: 'Mathematics 10A',
      subject: 'Mathematics',
      teacher: 'Mr. Johnson',
      studentCount: 28,
      lastSession: '2024-01-15',
      performanceTrend: 'improving',
      averageScore: 85,
      keyInsights: [
        'Students show strong algebra skills',
        'Geometry concepts need reinforcement',
        'Engagement increased with new interactive tools'
      ],
      recommendations: [
        'Incorporate more visual geometry problems',
        'Group work for complex problem-solving',
        'Weekly review sessions for struggling students'
      ]
    },
    {
      classId: 'class-2',
      className: 'Science 9B',
      subject: 'Science',
      teacher: 'Ms. Rodriguez',
      studentCount: 32,
      lastSession: '2024-01-14',
      performanceTrend: 'stable',
      averageScore: 78,
      keyInsights: [
        'Consistent performance across all topics',
        'Lab participation at 95%',
        'Homework completion rate improved'
      ],
      recommendations: [
        'Introduce advanced projects for top performers',
        'Cross-curricular connections with mathematics',
        'Field trip to science museum'
      ]
    },
    {
      classId: 'class-3',
      className: 'English Literature 11',
      subject: 'English',
      teacher: 'Mrs. Chen',
      studentCount: 25,
      lastSession: '2024-01-12',
      performanceTrend: 'declining',
      averageScore: 72,
      keyInsights: [
        'Reading comprehension scores dropped',
        'Creative writing skills improving',
        'Class participation decreasing'
      ],
      recommendations: [
        'Implement reading workshops',
        'Peer review sessions for essays',
        'One-on-one conferences with struggling students'
      ]
    }
  ];

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newFiles = Array.from(files);
      setUploadedFiles(prev => [...prev, ...newFiles]);
      setIsAnalyzing(true);
      
      // Simulate AI analysis
      setTimeout(() => {
        setIsAnalyzing(false);
        // Here you would typically call your AI analysis API
      }, 2000);
    }
  };

  const handleAnalyzeAll = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
    }, 3000);
  };

  const getStatusColor = (status: DocumentAnalysis['status']) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100 dark:bg-green-900 dark:text-green-300';
      case 'processing': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900 dark:text-yellow-300';
      case 'failed': return 'text-red-600 bg-red-100 dark:bg-red-900 dark:text-red-300';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getPerformanceColor = (trend: ClassSummary['performanceTrend']) => {
    switch (trend) {
      case 'improving': return 'text-green-600';
      case 'declining': return 'text-red-600';
      case 'stable': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 dark:from-blue-700 dark:to-purple-800 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-3">
              <Brain className="h-8 w-8" />
              <h1 className="text-2xl font-bold">AI Learning Assistant</h1>
            </div>
            <p className="mt-2 text-blue-100 dark:text-blue-200">
              Analyze documents, generate class insights, and get personalized recommendations powered by AI
            </p>
          </div>
          <Sparkles className="h-12 w-12 opacity-80" />
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('documents')}
            className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
              activeTab === 'documents'
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            <FileText className="h-5 w-5" />
            <span>Document Analysis</span>
          </button>
          <button
            onClick={() => setActiveTab('summary')}
            className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
              activeTab === 'summary'
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            <BookOpen className="h-5 w-5" />
            <span>Class Summary & Insights</span>
          </button>
          <button className="py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 opacity-50 cursor-not-allowed">
            <MessageSquare className="h-5 w-5" />
            <span>AI Chat Assistant (Coming Soon)</span>
          </button>
        </nav>
      </div>

      {/* Document Analysis Tab */}
      {activeTab === 'documents' && (
        <div className="space-y-6">
          {/* Upload Section */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Upload Documents for AI Analysis
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Upload lesson plans, student work, assessments, or curriculum documents
                </p>
              </div>
              <Sparkles className="h-6 w-6 text-purple-500" />
            </div>

            <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-8 text-center hover:border-blue-500 dark:hover:border-blue-400 transition-colors">
              <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <div className="space-y-2">
                <p className="text-lg font-medium text-gray-900 dark:text-white">
                  Drag and drop files or click to browse
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Supports PDF, DOCX, PPTX, XLSX (Max 50MB)
                </p>
              </div>
              <input
                type="file"
                multiple
                onChange={handleFileUpload}
                accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx"
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload">
                <div className="mt-6">
                  <button className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors">
                    <Upload className="h-5 w-5 mr-2" />
                    Select Files
                  </button>
                </div>
              </label>
            </div>

            {/* Uploaded Files Preview */}
            {uploadedFiles.length > 0 && (
              <div className="mt-6">
                <h3 className="text-md font-semibold text-gray-900 dark:text-white mb-4">
                  Files to Analyze
                </h3>
                <div className="space-y-2">
                  {uploadedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <FileText className="h-5 w-5 text-gray-400" />
                        <span className="text-sm text-gray-900 dark:text-white">
                          {file.name}
                        </span>
                        <span className="text-xs text-gray-500">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </span>
                      </div>
                      {isAnalyzing ? (
                        <div className="flex items-center space-x-2 text-yellow-600">
                          <Clock className="h-4 w-4 animate-pulse" />
                          <span className="text-sm">Analyzing...</span>
                        </div>
                      ) : (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Analyze Button */}
            {uploadedFiles.length > 0 && !isAnalyzing && (
              <div className="mt-6">
                <button
                  onClick={handleAnalyzeAll}
                  className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-medium rounded-lg transition-all flex items-center justify-center"
                >
                  <Brain className="h-5 w-5 mr-2" />
                  Analyze All Documents with AI
                </button>
              </div>
            )}
          </div>

          {/* Recent Analyses */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Recent Document Analyses
              </h2>
            </div>
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {documentAnalyses.map((doc) => (
                <div key={doc.id} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      <div className={`p-2 rounded-lg ${getStatusColor(doc.status)}`}>
                        <FileText className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white">
                          {doc.fileName}
                        </h3>
                        <div className="flex items-center space-x-3 mt-1">
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            <Clock className="h-3 w-3 inline mr-1" />
                            {doc.uploadedAt}
                          </span>
                          <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(doc.status)}`}>
                            {doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-sm font-medium">
                      <Eye className="h-5 w-5" />
                    </button>
                  </div>

                  {doc.status === 'completed' && (
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Key Insights
                        </h4>
                        <ul className="space-y-1">
                          {doc.insights.map((insight, idx) => (
                            <li key={idx} className="flex items-start text-sm text-gray-600 dark:text-gray-400">
                              <CheckCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                              {insight}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          AI Summary
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg">
                          {doc.summary}
                        </p>
                      </div>
                      <div className="flex space-x-3">
                        <button className="inline-flex items-center px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                          <Download className="h-4 w-4 mr-2" />
                          Download Report
                        </button>
                        <button className="inline-flex items-center px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium">
                          <MessageSquare className="h-4 w-4 mr-2" />
                          Ask AI Follow-up
                        </button>
                      </div>
                    </div>
                  )}

                  {doc.status === 'processing' && (
                    <div className="flex items-center justify-center py-8">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
                        <p className="text-gray-600 dark:text-gray-400">
                          AI is analyzing your document...
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Class Summary Tab */}
      {activeTab === 'summary' && (
        <div className="space-y-6">
          {/* Filter Controls */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Class Performance Insights
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  AI-generated summaries and recommendations based on class data
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <select
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                  >
                    <option value="all">All Classes</option>
                    {classSummaries.map(cls => (
                      <option key={cls.classId} value={cls.classId}>
                        {cls.className}
                      </option>
                    ))}
                  </select>
                </div>
                <button className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium">
                  <FileSpreadsheet className="h-4 w-4 mr-2" />
                  Export Reports
                </button>
              </div>
            </div>

            {/* Overall Summary Card */}
            {selectedClass === 'all' && (
              <div className="mb-6 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-6 rounded-xl">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    School-wide Overview
                  </h3>
                  <BarChart className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Average Score</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">78.3%</p>
                    <p className="text-sm text-green-600">+2.1% from last month</p>
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Top Performing Subject</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">Mathematics</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Average: 85.2%</p>
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <p className="text-sm text-gray-500 dark:text-gray-400">AI Recommendations</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">12</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Implemented: 8</p>
                  </div>
                </div>
              </div>
            )}

            {/* Class Cards */}
            <div className="grid grid-cols-1 gap-6">
              {(selectedClass === 'all' ? classSummaries : classSummaries.filter(c => c.classId === selectedClass)).map(cls => (
                <div key={cls.classId} className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-6 hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {cls.className}
                        </h3>
                        <span className={`text-sm font-medium ${getPerformanceColor(cls.performanceTrend)}`}>
                          {cls.performanceTrend.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
                        <span className="flex items-center">
                          <Users className="h-4 w-4 mr-1" />
                          {cls.studentCount} students
                        </span>
                        <span className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          Last session: {cls.lastSession}
                        </span>
                        <span className="flex items-center">
                          <BarChart className="h-4 w-4 mr-1" />
                          Avg Score: {cls.averageScore}%
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500 dark:text-gray-400">Teacher</p>
                      <p className="font-medium text-gray-900 dark:text-white">{cls.teacher}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                    {/* Key Insights */}
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center">
                        <Brain className="h-5 w-5 text-purple-500 mr-2" />
                        AI Insights
                      </h4>
                      <ul className="space-y-2">
                        {cls.keyInsights.map((insight, idx) => (
                          <li key={idx} className="flex items-start text-sm">
                            <div className={`mt-1 mr-2 h-2 w-2 rounded-full ${
                              idx === 0 ? 'bg-green-500' : 
                              idx === 1 ? 'bg-blue-500' : 
                              'bg-purple-500'
                            }`} />
                            <span className="text-gray-600 dark:text-gray-300">{insight}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Recommendations */}
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center">
                        <Sparkles className="h-5 w-5 text-blue-500 mr-2" />
                        AI Recommendations
                      </h4>
                      <ul className="space-y-2">
                        {cls.recommendations.map((rec, idx) => (
                          <li key={idx} className="flex items-start text-sm">
                            <CheckCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                            <span className="text-gray-600 dark:text-gray-300">{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-between items-center mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      <span className="flex items-center">
                        <AlertCircle className="h-4 w-4 mr-1" />
                        Last updated: Today at 9:42 AM
                      </span>
                    </div>
                    <div className="flex space-x-3">
                      <button className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                        View Detailed Report
                      </button>
                      <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium">
                        Generate Custom Analysis
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Suggestions */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-6">
            <div className="flex items-center space-x-3 mb-4">
              <Sparkles className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                AI Suggestions for Improvement
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                  Professional Development
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Schedule workshop on differentiated instruction strategies
                </p>
              </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                  Resource Allocation
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Increase math resources for grades 9-10 based on performance data
                </p>
              </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                  Parent Engagement
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Create personalized progress reports for upcoming parent-teacher conferences
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIAssistant;
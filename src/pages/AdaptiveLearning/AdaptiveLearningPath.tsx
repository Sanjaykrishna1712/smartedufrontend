// src/pages/AdaptiveLearning/AdaptiveLearningPath.tsx
import React, { useState, useEffect } from 'react';
import { 
  Brain, 
  Target, 
  Zap, 
  Lock, 
  CheckCircle, 
  AlertCircle, 
  TrendingUp, 
  Clock, 
  Filter,
  RefreshCw,
  ChevronRight,
  ChevronLeft,
  Download,
  Share2,
  Star,
  Award,
  BarChart3,
  Settings,
  Eye,
  EyeOff,
  PlayCircle,
  BookOpen,
  TestTube,
  Code,
  Calculator,
  Atom,
  Book,
  Globe,
  Music,
  Palette,
  History,
  Map,
  BrainCircuit,
  Sparkles,
  CircuitBoard,
  Network,
  GitBranch,
  GitFork,
  GitMerge,
  GitPullRequest,
  GitCommit,
  GitCompare,
  GitBranchPlus,
  GitMergeIcon,
  GitPullRequestIcon,
  GitCommitIcon
} from 'lucide-react';

// Type Definitions
interface LearningNode {
  id: string;
  title: string;
  description: string;
  subject: string;
  type: 'concept' | 'lesson' | 'practice' | 'assessment' | 'project';
  status: 'completed' | 'current' | 'upcoming' | 'locked' | 'revision';
  mastery: number; // 0-100%
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  prerequisites: string[];
  nextNodes: string[];
  estimatedTime: string; // in minutes
  xpReward: number;
  tags: string[];
  lastAccessed?: string;
  aiConfidence: number; // 0-100%, AI's confidence in recommendation
  adaptiveReason?: string; // Why AI placed this here
}

interface SkillMetric {
  name: string;
  currentScore: number;
  targetScore: number;
  trend: 'up' | 'down' | 'stable';
  priority: 'high' | 'medium' | 'low';
}

interface AIAdaptation {
  id: string;
  timestamp: string;
  type: 'reroute' | 'difficulty_adjust' | 'prerequisite_added' | 'practice_inserted' | 'fast_track';
  description: string;
  reason: string;
  affectedNodes: string[];
}

interface LearningPath {
  id: string;
  name: string;
  description: string;
  totalNodes: number;
  completedNodes: number;
  estimatedCompletionTime: string;
  currentStreak: number;
  totalXp: number;
  level: number;
  lastUpdated: string;
  aiStatus: 'analyzing' | 'optimizing' | 'stable' | 'needs_review';
}

const AdaptiveLearningPath: React.FC = () => {
  // State Management
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'timeline' | 'tree' | 'radial'>('timeline');
  const [showAdaptations, setShowAdaptations] = useState(true);
  const [aiMessage, setAiMessage] = useState('');
  const [pathData, setPathData] = useState<LearningPath>({
    id: 'math-path-2024',
    name: 'Mathematics Learning Journey',
    description: 'AI-optimized path based on your performance and goals',
    totalNodes: 42,
    completedNodes: 18,
    estimatedCompletionTime: '12 weeks',
    currentStreak: 28,
    totalXp: 15420,
    level: 7,
    lastUpdated: 'Just now',
    aiStatus: 'optimizing'
  });

  // Learning Nodes Data (Mock API response)
  const [learningNodes, setLearningNodes] = useState<LearningNode[]>([
    {
      id: 'alg-1',
      title: 'Algebra Basics',
      description: 'Introduction to variables and equations',
      subject: 'Mathematics',
      type: 'concept',
      status: 'completed',
      mastery: 95,
      difficulty: 'beginner',
      prerequisites: [],
      nextNodes: ['alg-2', 'func-1'],
      estimatedTime: '45',
      xpReward: 150,
      tags: ['fundamental', 'quick'],
      lastAccessed: '2024-01-15',
      aiConfidence: 92,
      adaptiveReason: 'Strong foundation needed for advanced topics'
    },
    {
      id: 'alg-2',
      title: 'Quadratic Equations',
      description: 'Solving equations of degree 2',
      subject: 'Mathematics',
      type: 'lesson',
      status: 'current',
      mastery: 75,
      difficulty: 'intermediate',
      prerequisites: ['alg-1'],
      nextNodes: ['calc-1', 'stat-1'],
      estimatedTime: '90',
      xpReward: 250,
      tags: ['critical', 'practice-heavy'],
      aiConfidence: 88,
      adaptiveReason: 'You showed strong algebraic reasoning, ready for challenge'
    },
    {
      id: 'calc-1',
      title: 'Introduction to Calculus',
      description: 'Limits, derivatives, and basic integrals',
      subject: 'Mathematics',
      type: 'concept',
      status: 'upcoming',
      mastery: 0,
      difficulty: 'advanced',
      prerequisites: ['alg-2'],
      nextNodes: ['calc-2'],
      estimatedTime: '120',
      xpReward: 350,
      tags: ['advanced', 'theory-heavy'],
      aiConfidence: 75,
      adaptiveReason: 'Based on your fast learning pace'
    },
    {
      id: 'func-1',
      title: 'Functions & Graphs',
      description: 'Understanding function behavior and graphing',
      subject: 'Mathematics',
      type: 'practice',
      status: 'revision',
      mastery: 65,
      difficulty: 'intermediate',
      prerequisites: ['alg-1'],
      nextNodes: ['func-2'],
      estimatedTime: '60',
      xpReward: 200,
      tags: ['visual', 'application'],
      lastAccessed: '2024-01-18',
      aiConfidence: 82,
      adaptiveReason: 'Weak area identified, added revision session'
    },
    {
      id: 'stat-1',
      title: 'Basic Statistics',
      description: 'Mean, median, mode and data analysis',
      subject: 'Mathematics',
      type: 'assessment',
      status: 'locked',
      mastery: 0,
      difficulty: 'beginner',
      prerequisites: ['alg-2'],
      nextNodes: ['stat-2'],
      estimatedTime: '75',
      xpReward: 180,
      tags: ['practical', 'data-driven'],
      aiConfidence: 68
    },
    {
      id: 'geom-1',
      title: 'Geometry Foundations',
      description: 'Shapes, angles, and basic theorems',
      subject: 'Mathematics',
      type: 'project',
      status: 'locked',
      mastery: 0,
      difficulty: 'intermediate',
      prerequisites: ['alg-1', 'func-1'],
      nextNodes: ['geom-2'],
      estimatedTime: '150',
      xpReward: 500,
      tags: ['spatial', 'creative'],
      aiConfidence: 60
    }
  ]);

  // Skill Metrics
  const [skillMetrics, setSkillMetrics] = useState<SkillMetric[]>([
    { name: 'Algebraic Reasoning', currentScore: 85, targetScore: 95, trend: 'up', priority: 'high' },
    { name: 'Problem Solving', currentScore: 72, targetScore: 90, trend: 'up', priority: 'high' },
    { name: 'Conceptual Understanding', currentScore: 68, targetScore: 85, trend: 'stable', priority: 'medium' },
    { name: 'Speed & Accuracy', currentScore: 78, targetScore: 95, trend: 'up', priority: 'medium' },
    { name: 'Application', currentScore: 65, targetScore: 80, trend: 'down', priority: 'high' },
    { name: 'Creativity', currentScore: 55, targetScore: 75, trend: 'stable', priority: 'low' }
  ]);

  // AI Adaptations Log
  const [adaptations, setAdaptations] = useState<AIAdaptation[]>([
    {
      id: 'adapt-1',
      timestamp: '10 minutes ago',
      type: 'practice_inserted',
      description: 'Added Functions & Graphs practice session',
      reason: 'Your last quiz showed 35% error rate in function graphing',
      affectedNodes: ['func-1']
    },
    {
      id: 'adapt-2',
      timestamp: '2 hours ago',
      type: 'difficulty_adjust',
      description: 'Increased Calculus difficulty to Advanced',
      reason: 'You completed prerequisite topics 40% faster than average',
      affectedNodes: ['calc-1']
    },
    {
      id: 'adapt-3',
      timestamp: '1 day ago',
      type: 'fast_track',
      description: 'Skipped Basic Algebra review',
      reason: 'Perfect scores in last 3 algebra assessments',
      affectedNodes: ['alg-1']
    },
    {
      id: 'adapt-4',
      timestamp: '3 days ago',
      type: 'reroute',
      description: 'Re-ordered path to prioritize Statistics',
      reason: 'Upcoming exam focuses heavily on data analysis',
      affectedNodes: ['stat-1', 'stat-2', 'stat-3']
    }
  ]);

  // Effects
  useEffect(() => {
    // Simulate AI analyzing and updating path
    const interval = setInterval(() => {
      if (pathData.aiStatus === 'analyzing') {
        setPathData(prev => ({
          ...prev,
          aiStatus: 'optimizing',
          lastUpdated: 'Just now'
        }));
        
        // Simulate AI adjustment
        const newAdaptation: AIAdaptation = {
          id: `adapt-${Date.now()}`,
          timestamp: 'Just now',
          type: 'practice_inserted',
          description: 'AI is optimizing your learning path...',
          reason: 'Continuous performance analysis',
          affectedNodes: []
        };
        
        setAdaptations(prev => [newAdaptation, ...prev.slice(0, 4)]);
        setAiMessage('I just optimized your path based on your recent progress!');
        
        // Clear message after 5 seconds
        setTimeout(() => setAiMessage(''), 5000);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [pathData.aiStatus]);

  // Handlers
  const handleNodeClick = (nodeId: string) => {
    setSelectedNode(nodeId);
  };

  const handleStartNode = (nodeId: string) => {
    const node = learningNodes.find(n => n.id === nodeId);
    if (node) {
      alert(`Starting: ${node.title}\n\nAI Recommendation: ${node.adaptiveReason || 'This is the optimal next step for your learning journey.'}`);
      
      // Update node status if starting
      if (node.status === 'upcoming') {
        setLearningNodes(prev => prev.map(n => 
          n.id === nodeId ? { ...n, status: 'current' } : n
        ));
      }
    }
  };

  const handleCompleteNode = (nodeId: string) => {
    const node = learningNodes.find(n => n.id === nodeId);
    if (node) {
      setLearningNodes(prev => prev.map(n => {
        if (n.id === nodeId) {
          // Mark as completed and unlock next nodes
          const updatedNode = { 
            ...n, 
            status: 'completed' as const,
            mastery: Math.min(100, n.mastery + 25),
            lastAccessed: new Date().toISOString().split('T')[0]
          };
          
          // Update path stats
          setPathData(prev => ({
            ...prev,
            completedNodes: prev.completedNodes + 1,
            totalXp: prev.totalXp + updatedNode.xpReward,
            level: Math.floor((prev.totalXp + updatedNode.xpReward) / 2000) + 1
          }));
          
          return updatedNode;
        }
        
        // Unlock nodes that have this as prerequisite
        if (n.prerequisites.includes(nodeId) && n.status === 'locked') {
          return { ...n, status: 'upcoming' as const };
        }
        
        return n;
      }));
      
      // Trigger AI analysis
      setPathData(prev => ({ ...prev, aiStatus: 'analyzing' }));
      setAiMessage('Great work! Analyzing your performance to optimize the next steps...');
    }
  };

  const handleRequestRevision = (nodeId: string) => {
    setLearningNodes(prev => prev.map(n => 
      n.id === nodeId ? { ...n, status: 'revision' as const } : n
    ));
    setAiMessage('Revision added. The AI will provide extra practice materials.');
  };

  const handleSimulateAIUpdate = () => {
    setPathData(prev => ({ ...prev, aiStatus: 'analyzing' }));
    setAiMessage('AI is analyzing your performance and updating your learning path...');
    
    // Simulate random adaptation
    const adaptationTypes: AIAdaptation['type'][] = [
      'reroute', 'difficulty_adjust', 'prerequisite_added', 'practice_inserted', 'fast_track'
    ];
    
    const randomType = adaptationTypes[Math.floor(Math.random() * adaptationTypes.length)];
    const newAdaptation: AIAdaptation = {
      id: `adapt-${Date.now()}`,
      timestamp: 'Just now',
      type: randomType,
      description: `AI adjusted path: ${randomType.replace('_', ' ')}`,
      reason: 'Continuous optimization based on learning patterns',
      affectedNodes: ['alg-2', 'func-1']
    };
    
    setAdaptations(prev => [newAdaptation, ...prev]);
  };

  // Helper Functions
  const getNodeIcon = (type: LearningNode['type']) => {
    switch(type) {
      case 'concept': return <Brain className="w-5 h-5" />;
      case 'lesson': return <BookOpen className="w-5 h-5" />;
      case 'practice': return <TestTube className="w-5 h-5" />;
      case 'assessment': return <Target className="w-5 h-5" />;
      case 'project': return <Code className="w-5 h-5" />;
      default: return <BookOpen className="w-5 h-5" />;
    }
  };

  const getStatusColor = (status: LearningNode['status']) => {
    switch(status) {
      case 'completed': return 'bg-green-500 border-green-500 text-white';
      case 'current': return 'bg-blue-500 border-blue-500 text-white animate-pulse';
      case 'upcoming': return 'bg-gray-300 dark:bg-gray-700 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300';
      case 'locked': return 'bg-gray-200 dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-500';
      case 'revision': return 'bg-orange-500 border-orange-500 text-white';
      default: return 'bg-gray-300 border-gray-300';
    }
  };

  const getDifficultyColor = (difficulty: LearningNode['difficulty']) => {
    switch(difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'advanced': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300';
      case 'expert': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getAIIcon = (status: LearningPath['aiStatus']) => {
    switch(status) {
      case 'analyzing': return <RefreshCw className="w-4 h-4 animate-spin" />;
      case 'optimizing': return <CircuitBoard className="w-4 h-4 animate-pulse" />;
      case 'stable': return <CheckCircle className="w-4 h-4" />;
      case 'needs_review': return <AlertCircle className="w-4 h-4" />;
      default: return <Brain className="w-4 h-4" />;
    }
  };

  const getAdaptationIcon = (type: AIAdaptation['type']) => {
    switch(type) {
      case 'reroute': return <GitBranch className="w-4 h-4" />;
      case 'difficulty_adjust': return <TrendingUp className="w-4 h-4" />;
      case 'prerequisite_added': return <GitFork className="w-4 h-4" />;
      case 'practice_inserted': return <GitMerge className="w-4 h-4" />;
      case 'fast_track': return <Zap className="w-4 h-4" />;
      default: return <GitCommit className="w-4 h-4" />;
    }
  };

  // Selected Node Details
  const selectedNodeData = learningNodes.find(node => node.id === selectedNode) || learningNodes[1];

  // Render Components
  const renderPathHeader = () => (
    <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500 rounded-2xl p-6 text-white">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <BrainCircuit className="w-8 h-8" />
            <div>
              <h1 className="text-2xl font-bold">{pathData.name}</h1>
              <p className="text-blue-100">{pathData.description}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4 mt-3">
            <div className="flex items-center space-x-2">
              {getAIIcon(pathData.aiStatus)}
              <span className="text-sm">
                AI Status: <span className="font-bold capitalize">{pathData.aiStatus}</span>
              </span>
            </div>
            <span className="text-sm">•</span>
            <span className="text-sm">Last updated: {pathData.lastUpdated}</span>
          </div>
        </div>
        
        <button
          onClick={handleSimulateAIUpdate}
          className="mt-4 md:mt-0 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-xl flex items-center space-x-2 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Request AI Update</span>
        </button>
      </div>
      
      {/* Progress Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white/10 p-4 rounded-xl">
          <div className="text-2xl font-bold">{pathData.completedNodes}/{pathData.totalNodes}</div>
          <div className="text-sm text-blue-100">Nodes Completed</div>
          <div className="h-1.5 bg-white/20 rounded-full mt-2 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-green-400 to-cyan-400 rounded-full"
              style={{ width: `${(pathData.completedNodes / pathData.totalNodes) * 100}%` }}
            />
          </div>
        </div>
        
        <div className="bg-white/10 p-4 rounded-xl">
          <div className="text-2xl font-bold">{pathData.estimatedCompletionTime}</div>
          <div className="text-sm text-blue-100">Estimated Time</div>
        </div>
        
        <div className="bg-white/10 p-4 rounded-xl">
          <div className="text-2xl font-bold">{pathData.currentStreak} days</div>
          <div className="text-sm text-blue-100">Current Streak</div>
        </div>
        
        <div className="bg-white/10 p-4 rounded-xl">
          <div className="text-2xl font-bold">Level {pathData.level}</div>
          <div className="text-sm text-blue-100">{pathData.totalXp.toLocaleString()} XP</div>
        </div>
      </div>
      
      {/* AI Message */}
      {aiMessage && (
        <div className="mt-4 p-3 bg-white/10 rounded-xl animate-fadeIn">
          <div className="flex items-start space-x-3">
            <Brain className="w-5 h-5 mt-0.5" />
            <div>
              <p className="font-medium">AI Assistant:</p>
              <p className="text-sm text-blue-100">{aiMessage}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderLearningPathVisualization = () => (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Learning Path Visualization</h2>
          <p className="text-gray-600 dark:text-gray-400">Interactive roadmap of your learning journey</p>
        </div>
        
        <div className="flex space-x-2">
          <button
            onClick={() => setViewMode('timeline')}
            className={`px-3 py-2 rounded-lg transition-colors ${viewMode === 'timeline' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
          >
            Timeline
          </button>
          <button
            onClick={() => setViewMode('tree')}
            className={`px-3 py-2 rounded-lg transition-colors ${viewMode === 'tree' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
          >
            Tree View
          </button>
          <button
            onClick={() => setViewMode('radial')}
            className={`px-3 py-2 rounded-lg transition-colors ${viewMode === 'radial' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
          >
            Radial
          </button>
        </div>
      </div>
      
      {/* Path Visualization */}
      <div className="relative min-h-[400px] bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 rounded-xl p-6 overflow-x-auto">
        {viewMode === 'timeline' ? renderTimelineView() : 
         viewMode === 'tree' ? renderTreeView() : 
         renderRadialView()}
      </div>
    </div>
  );

  const renderTimelineView = () => (
    <div className="space-y-6">
      {/* Connection Lines */}
      <div className="absolute top-20 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500 opacity-20"></div>
      
      {/* Nodes */}
      <div className="flex space-x-6 relative z-10">
        {learningNodes.map((node, index) => (
          <div key={node.id} className="flex flex-col items-center">
            {/* Node */}
            <button
              onClick={() => handleNodeClick(node.id)}
              className={`relative w-16 h-16 rounded-full border-4 flex items-center justify-center transition-all transform hover:scale-110 ${getStatusColor(node.status)}`}
            >
              {getNodeIcon(node.type)}
              
              {/* AI Confidence Indicator */}
              {node.aiConfidence > 80 && (
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                  <span className="text-xs font-bold text-white">{node.aiConfidence}</span>
                </div>
              )}
            </button>
            
            {/* Node Info */}
            <div className="mt-3 text-center max-w-[140px]">
              <h4 className="font-semibold text-gray-900 dark:text-white text-sm truncate">
                {node.title}
              </h4>
              <div className={`text-xs px-2 py-1 rounded-full mt-1 ${getDifficultyColor(node.difficulty)}`}>
                {node.difficulty}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                {node.mastery}% mastery
              </div>
            </div>
            
            {/* Connector Line (except last) */}
            {index < learningNodes.length - 1 && (
              <div className="absolute top-8 left-full w-12 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500"></div>
            )}
          </div>
        ))}
      </div>
      
      {/* Legend */}
      <div className="flex flex-wrap gap-3 mt-8">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-green-500 rounded-full"></div>
          <span className="text-sm text-gray-600 dark:text-gray-400">Completed</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-blue-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-600 dark:text-gray-400">Current</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-gray-400 rounded-full"></div>
          <span className="text-sm text-gray-600 dark:text-gray-400">Upcoming</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-orange-500 rounded-full"></div>
          <span className="text-sm text-gray-600 dark:text-gray-400">Revision</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-gray-700 rounded-full"></div>
          <span className="text-sm text-gray-600 dark:text-gray-400">Locked</span>
        </div>
      </div>
    </div>
  );

  const renderTreeView = () => (
    <div className="flex justify-center">
      <div className="relative">
        {/* Tree Structure */}
        <div className="space-y-8">
          {/* Level 1 */}
          <div className="flex justify-center space-x-8">
            {learningNodes.slice(0, 2).map(node => (
              <div key={node.id} className="text-center">
                <button
                  onClick={() => handleNodeClick(node.id)}
                  className={`w-12 h-12 rounded-full border-4 flex items-center justify-center ${getStatusColor(node.status)}`}
                >
                  {getNodeIcon(node.type)}
                </button>
                <div className="mt-2 text-xs font-medium">{node.title}</div>
              </div>
            ))}
          </div>
          
          {/* Connection Lines */}
          <div className="flex justify-center">
            <div className="w-0.5 h-8 bg-gradient-to-b from-blue-500 to-purple-500"></div>
          </div>
          
          {/* Level 2 */}
          <div className="flex justify-center space-x-12">
            {learningNodes.slice(2, 4).map(node => (
              <div key={node.id} className="text-center">
                <button
                  onClick={() => handleNodeClick(node.id)}
                  className={`w-12 h-12 rounded-full border-4 flex items-center justify-center ${getStatusColor(node.status)}`}
                >
                  {getNodeIcon(node.type)}
                </button>
                <div className="mt-2 text-xs font-medium">{node.title}</div>
              </div>
            ))}
          </div>
          
          {/* Connection Lines */}
          <div className="flex justify-center space-x-24">
            <div className="w-0.5 h-8 bg-gradient-to-b from-purple-500 to-cyan-500"></div>
            <div className="w-0.5 h-8 bg-gradient-to-b from-purple-500 to-cyan-500"></div>
          </div>
          
          {/* Level 3 */}
          <div className="flex justify-center space-x-24">
            {learningNodes.slice(4).map(node => (
              <div key={node.id} className="text-center">
                <button
                  onClick={() => handleNodeClick(node.id)}
                  className={`w-12 h-12 rounded-full border-4 flex items-center justify-center ${getStatusColor(node.status)}`}
                >
                  {getNodeIcon(node.type)}
                </button>
                <div className="mt-2 text-xs font-medium">{node.title}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderRadialView = () => (
    <div className="flex justify-center items-center">
      <div className="relative w-64 h-64">
        {/* Central Node */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
            <Brain className="w-8 h-8 text-white" />
          </div>
        </div>
        
        {/* Orbital Nodes */}
        {learningNodes.map((node, index) => {
          const angle = (index / learningNodes.length) * 2 * Math.PI;
          const radius = 120;
          const x = radius * Math.cos(angle);
          const y = radius * Math.sin(angle);
          
          return (
            
            <div
              key={node.id}
              className="absolute"
              style={{
                left: `calc(50% + ${x}px)`,
                top: `calc(50% + ${y}px)`,
                transform: 'translate(-50%, -50%)'
              }}
            >
              <button
                onClick={() => handleNodeClick(node.id)}
                className={`w-10 h-10 rounded-full border-2 flex items-center justify-center ${getStatusColor(node.status)}`}
              >
                {getNodeIcon(node.type)}
              </button>
            </div>
          );
        })}
        
        {/* Connection Lines */}
        <svg className="absolute inset-0 w-full h-full">
          {learningNodes.map((node, index) => {
            const angle = (index / learningNodes.length) * 2 * Math.PI;
            const radius = 120;
            const x1 = 128 + radius * Math.cos(angle);
            const y1 = 128 + radius * Math.sin(angle);
            
            return (
              <line
                key={`line-${node.id}`}
                x1="128"
                y1="128"
                x2={x1}
                y2={y1}
                stroke="url(#gradient)"
                strokeWidth="2"
                opacity="0.3"
              />
            );
          })}
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );

  const renderSelectedNodeDetails = () => (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Topic Details</h2>
          <p className="text-gray-600 dark:text-gray-400">Deep dive into selected learning node</p>
        </div>
        <div className="flex space-x-2">
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
            <Share2 className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
            <Download className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      {selectedNodeData && (
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${getStatusColor(selectedNodeData.status).split(' ')[0]}`}>
                  {getNodeIcon(selectedNodeData.type)}
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{selectedNodeData.title}</h3>
                  <div className="flex items-center space-x-3 mt-1">
                    <span className="text-gray-600 dark:text-gray-400">{selectedNodeData.subject}</span>
                    <span className="text-gray-400">•</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(selectedNodeData.difficulty)}`}>
                      {selectedNodeData.difficulty}
                    </span>
                  </div>
                </div>
              </div>
              
              <p className="text-gray-700 dark:text-gray-300">{selectedNodeData.description}</p>
            </div>
            
            <div className="text-right">
              <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {selectedNodeData.mastery}%
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Mastery Level</div>
            </div>
          </div>
          
          {/* AI Insights */}
          {selectedNodeData.adaptiveReason && (
            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-xl p-4">
              <div className="flex items-start space-x-3">
                <Brain className="w-5 h-5 text-blue-500 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-1">AI Insight</h4>
                  <p className="text-gray-700 dark:text-gray-300">{selectedNodeData.adaptiveReason}</p>
                  <div className="flex items-center space-x-4 mt-3">
                    <div className="flex items-center space-x-1">
                      <CircuitBoard className="w-4 h-4 text-purple-500" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        AI Confidence: {selectedNodeData.aiConfidence}%
                      </span>
                    </div>
                    {selectedNodeData.lastAccessed && (
                      <>
                        <span className="text-gray-400">•</span>
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          Last accessed: {selectedNodeData.lastAccessed}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Details Grid */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Node Information</h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Type:</span>
                  <span className="font-medium text-gray-900 dark:text-white capitalize">{selectedNodeData.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Estimated Time:</span>
                  <span className="font-medium text-gray-900 dark:text-white">{selectedNodeData.estimatedTime} minutes</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">XP Reward:</span>
                  <span className="font-medium text-yellow-600 dark:text-yellow-400">{selectedNodeData.xpReward} XP</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Status:</span>
                  <span className="font-medium capitalize">{selectedNodeData.status}</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Prerequisites</h4>
              {selectedNodeData.prerequisites.length > 0 ? (
                <div className="space-y-2">
                  {selectedNodeData.prerequisites.map((prereq, index) => {
                    const prereqNode = learningNodes.find(n => n.id === prereq);
                    return prereqNode ? (
                      <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        <span className="font-medium text-gray-900 dark:text-white">{prereqNode.title}</span>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center ${getStatusColor(prereqNode.status).split(' ')[0]}`}>
                          {getNodeIcon(prereqNode.type)}
                        </div>
                      </div>
                    ) : null;
                  })}
                </div>
              ) : (
                <p className="text-gray-600 dark:text-gray-400">No prerequisites required</p>
              )}
            </div>
          </div>
          
          {/* Tags */}
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Tags</h4>
            <div className="flex flex-wrap gap-2">
              {selectedNodeData.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 text-blue-800 dark:text-blue-300 rounded-full text-sm"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="flex space-x-4 pt-6 border-t border-gray-200 dark:border-gray-700">
            {selectedNodeData.status === 'current' && (
              <button
                onClick={() => handleCompleteNode(selectedNodeData.id)}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:shadow-lg transition-all"
              >
                <CheckCircle className="w-5 h-5 inline mr-2" />
                Mark as Complete
              </button>
            )}
            
            {selectedNodeData.status === 'upcoming' && (
              <button
                onClick={() => handleStartNode(selectedNodeData.id)}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl hover:shadow-lg transition-all"
              >
                <PlayCircle className="w-5 h-5 inline mr-2" />
                Start Learning
              </button>
            )}
            
            {selectedNodeData.status === 'completed' && (
              <button
                onClick={() => handleRequestRevision(selectedNodeData.id)}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-yellow-500 text-white rounded-xl hover:shadow-lg transition-all"
              >
                <RefreshCw className="w-5 h-5 inline mr-2" />
                Request Revision
              </button>
            )}
            
            <button className="px-6 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              View Resources
            </button>
          </div>
        </div>
      )}
    </div>
  );

  const renderSkillMastery = () => (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Skill Mastery Breakdown</h2>
          <p className="text-gray-600 dark:text-gray-400">AI analysis of your strengths and weaknesses</p>
        </div>
        <button className="text-blue-600 hover:text-blue-700 dark:text-blue-400 font-medium">
          View Detailed Report →
        </button>
      </div>
      
      <div className="space-y-6">
        {/* Skill Bars */}
        {skillMetrics.map((skill, index) => (
          <div key={index} className="space-y-2">
            <div className="flex justify-between">
              <div className="flex items-center space-x-3">
                <span className="font-medium text-gray-900 dark:text-white">{skill.name}</span>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                  skill.priority === 'high' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' :
                  skill.priority === 'medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
                  'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                }`}>
                  {skill.priority} priority
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-gray-900 dark:text-white">{skill.currentScore}%</span>
                {skill.trend === 'up' && <TrendingUp className="w-4 h-4 text-green-500" />}
                {skill.trend === 'down' && <TrendingUp className="w-4 h-4 text-red-500 rotate-180" />}
                {skill.trend === 'stable' && <span className="text-gray-400">—</span>}
              </div>
            </div>
            
            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              {/* Current Progress */}
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full relative"
                style={{ width: `${skill.currentScore}%` }}
              >
                {/* Target Indicator */}
                <div 
                  className="absolute top-0 bottom-0 w-0.5 bg-white"
                  style={{ left: `${skill.targetScore}%` }}
                >
                  <div className="absolute -top-2 -right-1 w-3 h-3 bg-white rounded-full border-2 border-blue-500"></div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
              <span>Current: {skill.currentScore}%</span>
              <span>Target: {skill.targetScore}%</span>
            </div>
          </div>
        ))}
        
        {/* AI Recommendations */}
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-gray-900 dark:to-gray-800 rounded-xl p-4">
          <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
            <Sparkles className="w-5 h-5 mr-2 text-purple-500" />
            AI Recommendations
          </h4>
          <ul className="space-y-2">
            <li className="flex items-center">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
              <span className="text-gray-700 dark:text-gray-300">Focus on <strong>Application</strong> skills (65% → 80%)</span>
            </li>
            <li className="flex items-center">
              <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
              <span className="text-gray-700 dark:text-gray-300">Maintain strong <strong>Algebraic Reasoning</strong> (85%)</span>
            </li>
            <li className="flex items-center">
              <div className="w-2 h-2 bg-yellow-500 rounded-full mr-3"></div>
              <span className="text-gray-700 dark:text-gray-300">Practice more <strong>Problem Solving</strong> speed exercises</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );

  const renderAIAdaptations = () => (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">AI Adaptations Log</h2>
          <p className="text-gray-600 dark:text-gray-400">How AI is personalizing your learning path</p>
        </div>
        <button
          onClick={() => setShowAdaptations(!showAdaptations)}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
        >
          {showAdaptations ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
        </button>
      </div>
      
      {showAdaptations && (
        <div className="space-y-4">
          {adaptations.map((adaptation, index) => (
            <div 
              key={adaptation.id}
              className="p-4 border-2 border-gray-200 dark:border-gray-700 rounded-xl hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
            >
              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 flex items-center justify-center">
                  {getAdaptationIcon(adaptation.type)}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-gray-900 dark:text-white">{adaptation.description}</h4>
                    <span className="text-sm text-gray-500">{adaptation.timestamp}</span>
                  </div>
                  
                  <div className="flex items-center space-x-2 mb-3">
                    <span className="text-xs font-medium px-2 py-1 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 rounded-full">
                      {adaptation.type.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-gray-500">•</span>
                    <span className="text-xs text-gray-600 dark:text-gray-400">
                      Affected {adaptation.affectedNodes.length} nodes
                    </span>
                  </div>
                  
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                    <div className="flex items-start space-x-2">
                      <Brain className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        <span className="font-medium">Reason:</span> {adaptation.reason}
                      </p>
                    </div>
                  </div>
                  
                  {adaptation.affectedNodes.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {adaptation.affectedNodes.map((nodeId, idx) => {
                        const node = learningNodes.find(n => n.id === nodeId);
                        return node ? (
                          <span
                            key={idx}
                            className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 rounded-full"
                          >
                            {node.title}
                          </span>
                        ) : null;
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderMotivationPanel = () => (
    <div className="bg-gradient-to-br from-yellow-500 via-orange-500 to-red-500 rounded-2xl p-6 text-white">
      <div className="flex items-center space-x-3 mb-6">
        <Award className="w-8 h-8" />
        <div>
          <h3 className="text-xl font-bold">Milestone Celebration!</h3>
          <p className="text-yellow-100">You're making amazing progress</p>
        </div>
      </div>
      
      <div className="space-y-4">
        <div className="bg-white/20 p-4 rounded-xl">
          <div className="text-3xl font-bold mb-2">🎉 75%</div>
          <p className="text-sm text-yellow-100">Overall path completion rate</p>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/10 p-3 rounded-lg text-center">
            <div className="text-xl font-bold">28</div>
            <div className="text-xs">Day Streak</div>
          </div>
          <div className="bg-white/10 p-3 rounded-lg text-center">
            <div className="text-xl font-bold">18/42</div>
            <div className="text-xs">Nodes Done</div>
          </div>
        </div>
        
        <button className="w-full mt-4 px-4 py-3 bg-white text-orange-600 font-bold rounded-xl hover:bg-gray-100 transition-colors">
          Share Achievement
        </button>
      </div>
    </div>
  );

  return (
    
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 p-4 lg:p-8">
      {/* Header */}
      {renderPathHeader()}
      
      {/* Main Content */}
      <div className="grid lg:grid-cols-3 gap-8 mt-8">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-8">
          {renderLearningPathVisualization()}
          {renderSelectedNodeDetails()}
          {renderAIAdaptations()}
        </div>
        
        {/* Right Column */}
        <div className="space-y-8">
          {renderSkillMastery()}
          {renderMotivationPanel()}
          
          {/* Quick Stats */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">Path Statistics</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Completion Rate</span>
                  <span className="text-sm font-bold text-blue-600">
                    {Math.round((pathData.completedNodes / pathData.totalNodes) * 100)}%
                  </span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-green-400 to-cyan-400 rounded-full"
                    style={{ width: `${(pathData.completedNodes / pathData.totalNodes) * 100}%` }}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {learningNodes.filter(n => n.status === 'completed').length}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Completed</div>
                </div>
                <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {learningNodes.filter(n => n.status === 'current' || n.status === 'revision').length}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">In Progress</div>
                </div>
              </div>
              
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Avg. Mastery:</span>
                  <span className="font-bold text-gray-900 dark:text-white">
                    {Math.round(learningNodes.filter(n => n.mastery > 0).reduce((acc, n) => acc + n.mastery, 0) / learningNodes.filter(n => n.mastery > 0).length)}%
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm mt-2">
                  <span className="text-gray-600 dark:text-gray-400">AI Updates:</span>
                  <span className="font-bold text-gray-900 dark:text-white">{adaptations.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Mobile Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4 lg:hidden">
        <div className="flex justify-between">
          <button className="px-4 py-2 text-blue-600 dark:text-blue-400">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl">
            Continue Learning
          </button>
          <button className="px-4 py-2 text-blue-600 dark:text-blue-400">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdaptiveLearningPath;
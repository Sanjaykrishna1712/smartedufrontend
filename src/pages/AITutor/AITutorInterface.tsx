// src/pages/AITutor/AITutorInterface.tsx
import React, { useState, useEffect, useRef } from 'react';
import { 
  Brain, 
  MessageSquare, 
  Send, 
  Mic, 
  MicOff, 
  Paperclip, 
  X, 
  Maximize2,
  Minimize2,
  Sparkles,
  BookOpen,
  Calculator,
  Atom,
  Code,
  Music,
  Palette,
  Globe,
  History,
  Zap,
  Target,
  Lightbulb,
  HelpCircle,
  RefreshCw,
  TrendingUp,
  Award,
  Download,
  Share2,
  MoreVertical,
  CheckCircle,
  AlertCircle,
  Clock,
  Volume2,
  Eye,
  EyeOff,
  ChevronRight,
  ChevronLeft,
  BarChart3,
  Settings,
  User,
  Star,
  Trophy,
  Bookmark,
  Timer,
  Calendar,
  Filter,
  Search,
  Menu
} from 'lucide-react';

// Type Definitions
interface Message {
  id: string;
  sender: 'ai' | 'user';
  content: string;
  timestamp: Date;
  type: 'text' | 'hint' | 'example' | 'question' | 'explanation' | 'practice';
  topic?: string;
  aiConfidence?: number;
  attachments?: {
    type: 'image' | 'formula' | 'diagram' | 'code';
    url?: string;
    content?: string;
  }[];
  quickActions?: {
    label: string;
    action: string;
    icon: string;
  }[];
}

interface AITutorState {
  name: string;
  avatar: string;
  mood: 'helpful' | 'excited' | 'thoughtful' | 'encouraging';
  currentTopic: string;
  conversationHistory: Message[];
  isTyping: boolean;
  voiceEnabled: boolean;
  difficultyLevel: 'beginner' | 'intermediate' | 'advanced';
  sessionXP: number;
  questionsAnswered: number;
  hintsGiven: number;
}

interface PracticeProblem {
  id: string;
  question: string;
  type: 'multiple_choice' | 'fill_blank' | 'step_by_step';
  options?: string[];
  correctAnswer: string | number;
  explanation: string;
  difficulty: number;
  topic: string;
  timeLimit?: number; // in seconds
}

const AITutorInterface: React.FC = () => {
  // State Management
  const [tutorState, setTutorState] = useState<AITutorState>({
    name: 'Cerevy',
    avatar: '👩‍🏫',
    mood: 'helpful',
    currentTopic: 'Mathematics',
    conversationHistory: [],
    isTyping: false,
    voiceEnabled: false,
    difficultyLevel: 'intermediate',
    sessionXP: 0,
    questionsAnswered: 0,
    hintsGiven: 0
  });

  const [userInput, setUserInput] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'practice' | 'history'>('chat');
  const [currentProblem, setCurrentProblem] = useState<PracticeProblem | null>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [showExplanation, setShowExplanation] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState('Mathematics');
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Sample initial messages
  const initialMessages: Message[] = [
    {
      id: '1',
      sender: 'ai',
      content: "Hi! I'm Cerevy, your AI tutor. I'm here to help you understand concepts, solve problems, and learn effectively. What would you like to learn about today?",
      timestamp: new Date(Date.now() - 300000), // 5 minutes ago
      type: 'text',
      topic: 'Introduction',
      aiConfidence: 95,
      quickActions: [
        { label: 'Math Help', action: 'math_help', icon: '🧮' },
        { label: 'Science', action: 'science_help', icon: '🔬' },
        { label: 'Practice Problem', action: 'practice', icon: '📝' },
        { label: 'Explain Concept', action: 'explain', icon: '💡' }
      ]
    },
    {
      id: '2',
      sender: 'user',
      content: "Can you help me understand quadratic equations?",
      timestamp: new Date(Date.now() - 180000), // 3 minutes ago
      type: 'text',
      topic: 'Mathematics'
    },
    {
      id: '3',
      sender: 'ai',
      content: "Absolutely! Quadratic equations are equations of the form ax² + bx + c = 0. They're super important in algebra and have many real-world applications like projectile motion! Would you like me to:\n\n1. Explain the basics step-by-step\n2. Show you how to solve them\n3. Give you a practice problem\n4. Share some real-world examples",
      timestamp: new Date(Date.now() - 120000), // 2 minutes ago
      type: 'explanation',
      topic: 'Quadratic Equations',
      aiConfidence: 92,
      attachments: [
        {
          type: 'formula',
          content: 'x = [-b ± √(b² - 4ac)] / 2a'
        }
      ],
      quickActions: [
        { label: 'Explain Step-by-Step', action: 'explain_steps', icon: '📖' },
        { label: 'Show Example', action: 'show_example', icon: '🎯' },
        { label: 'Practice Problem', action: 'practice_quadratic', icon: '✏️' },
        { label: 'Real-world Use', action: 'real_world', icon: '🌍' }
      ]
    }
  ];

  // Sample practice problems
  const practiceProblems: PracticeProblem[] = [
    {
      id: 'p1',
      question: 'Solve for x: x² - 5x + 6 = 0',
      type: 'multiple_choice',
      options: ['x = 2, 3', 'x = 1, 6', 'x = -2, -3', 'x = 2.5, 2.5'],
      correctAnswer: 0,
      explanation: 'The equation factors to (x-2)(x-3)=0, so solutions are x=2 and x=3.',
      difficulty: 1,
      topic: 'Quadratic Equations',
      timeLimit: 60
    },
    {
      id: 'p2',
      question: 'The quadratic formula is used to solve equations of the form:',
      type: 'fill_blank',
      correctAnswer: 'ax² + bx + c = 0',
      explanation: 'The standard form of a quadratic equation is ax² + bx + c = 0.',
      difficulty: 1,
      topic: 'Quadratic Equations'
    },
    {
      id: 'p3',
      question: 'Solve: 2x² + 4x - 6 = 0',
      type: 'step_by_step',
      correctAnswer: 'x = 1, x = -3',
      explanation: 'Step 1: Divide by 2: x² + 2x - 3 = 0\nStep 2: Factor: (x+3)(x-1)=0\nStep 3: Solutions: x=1, x=-3',
      difficulty: 2,
      topic: 'Quadratic Equations'
    }
  ];

  // Subjects
  const subjects = [
    { name: 'Mathematics', icon: <Calculator className="w-5 h-5" />, color: 'from-blue-500 to-cyan-500' },
    { name: 'Physics', icon: <Atom className="w-5 h-5" />, color: 'from-purple-500 to-pink-500' },
    { name: 'Chemistry', icon: <Zap className="w-5 h-5" />, color: 'from-green-500 to-emerald-500' },
    { name: 'Computer Science', icon: <Code className="w-5 h-5" />, color: 'from-orange-500 to-yellow-500' },
    { name: 'History', icon: <History className="w-5 h-5" />, color: 'from-red-500 to-orange-500' },
    { name: 'Languages', icon: <Globe className="w-5 h-5" />, color: 'from-indigo-500 to-purple-500' },
    { name: 'Arts', icon: <Palette className="w-5 h-5" />, color: 'from-pink-500 to-rose-500' },
    { name: 'Music', icon: <Music className="w-5 h-5" />, color: 'from-teal-500 to-cyan-500' }
  ];

  // Initialize with sample data
  useEffect(() => {
    setTutorState(prev => ({
      ...prev,
      conversationHistory: initialMessages
    }));
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [tutorState.conversationHistory, tutorState.isTyping]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Handlers
  const handleSendMessage = () => {
    if (!userInput.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: 'user',
      content: userInput,
      timestamp: new Date(),
      type: 'text',
      topic: tutorState.currentTopic
    };

    // Add user message
    setTutorState(prev => ({
      ...prev,
      conversationHistory: [...prev.conversationHistory, userMessage],
      isTyping: true,
      questionsAnswered: prev.questionsAnswered + 1
    }));

    // Clear input
    setUserInput('');

    // Simulate AI thinking
    setTimeout(() => {
      generateAIResponse(userInput);
    }, 1000 + Math.random() * 1000); // Random delay for realism
  };

  const generateAIResponse = (userMessage: string) => {
    // This would typically call an AI API
    // For demo, we'll generate simulated responses
    
    const responses = [
      "Great question! Let me explain that step by step...",
      "I'd be happy to help with that! Here's what you need to know...",
      "That's an interesting question! Let me break it down for you...",
      "I can help with that! Let me provide a clear explanation...",
      "Perfect timing! I was just reviewing that topic. Here's what I suggest..."
    ];

    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    const quickActions = [
      { label: 'Explain Again', action: 'explain_again', icon: '🔄' },
      { label: 'Give Example', action: 'example', icon: '📚' },
      { label: 'Practice Problem', action: 'practice', icon: '✏️' },
      { label: 'Real-world Use', action: 'real_world', icon: '🌍' }
    ];

    const aiMessage: Message = {
      id: Date.now().toString(),
      sender: 'ai',
      content: randomResponse + "\n\n" + generateFollowUpContent(userMessage),
      timestamp: new Date(),
      type: 'explanation',
      topic: tutorState.currentTopic,
      aiConfidence: 85 + Math.floor(Math.random() * 15), // 85-99%
      attachments: Math.random() > 0.5 ? [{
        type: 'formula',
        content: getRandomFormula()
      }] : undefined,
      quickActions
    };

    setTutorState(prev => ({
      ...prev,
      conversationHistory: [...prev.conversationHistory, aiMessage],
      isTyping: false,
      sessionXP: prev.sessionXP + 10,
      mood: ['helpful', 'excited', 'thoughtful', 'encouraging'][Math.floor(Math.random() * 4)] as any
    }));
  };

  const generateFollowUpContent = (question: string): string => {
    const topics = {
      'quadratic': "Would you like to practice solving quadratic equations? I can give you a problem to try!",
      'physics': "This relates to Newton's laws of motion. Want me to explain how it works?",
      'chemistry': "This involves chemical reactions. I can show you a diagram of the process.",
      'programming': "This is a common programming concept. Would you like to see some example code?",
      'default': "Is there anything specific about this you'd like me to focus on?"
    };

    const lowerQuestion = question.toLowerCase();
    if (lowerQuestion.includes('quadratic')) return topics.quadratic;
    if (lowerQuestion.includes('physics')) return topics.physics;
    if (lowerQuestion.includes('chemistry')) return topics.chemistry;
    if (lowerQuestion.includes('program') || lowerQuestion.includes('code')) return topics.programming;
    return topics.default;
  };

  const getRandomFormula = (): string => {
    const formulas = [
      'E = mc²',
      'F = ma',
      'a² + b² = c²',
      'PV = nRT',
      'v = u + at',
      'A = πr²',
      'sin²θ + cos²θ = 1'
    ];
    return formulas[Math.floor(Math.random() * formulas.length)];
  };

  const handleQuickAction = (action: string) => {
    const actions: Record<string, string> = {
      'math_help': "I'd like to learn about Mathematics concepts.",
      'science_help': "Can you explain some Science topics?",
      'practice': "Give me a practice problem to solve.",
      'explain': "Please explain this concept in detail.",
      'explain_steps': "Show me step-by-step how to solve it.",
      'show_example': "Can you show me an example?",
      'practice_quadratic': "I want to practice quadratic equations.",
      'real_world': "How is this used in real life?"
    };

    if (actions[action]) {
      setUserInput(actions[action]);
      setTimeout(() => handleSendMessage(), 100);
    }
  };

  const handleStartPractice = (problemId?: string) => {
    const problem = problemId 
      ? practiceProblems.find(p => p.id === problemId)
      : practiceProblems[Math.floor(Math.random() * practiceProblems.length)];
    
    if (problem) {
      setCurrentProblem(problem);
      setActiveTab('practice');
      setUserAnswer('');
      setShowExplanation(false);
      
      // Add to conversation
      const practiceMessage: Message = {
        id: Date.now().toString(),
        sender: 'ai',
        content: `Let's practice! Here's a ${problem.difficulty === 1 ? 'beginner' : problem.difficulty === 2 ? 'intermediate' : 'advanced'} level problem on ${problem.topic}:`,
        timestamp: new Date(),
        type: 'practice',
        topic: problem.topic
      };
      
      setTutorState(prev => ({
        ...prev,
        conversationHistory: [...prev.conversationHistory, practiceMessage]
      }));
    }
  };

  const handleSubmitAnswer = () => {
    if (!currentProblem || !userAnswer.trim()) return;

    const isCorrect = checkAnswer(currentProblem, userAnswer);
    
    setShowExplanation(true);
    
    // Update XP
    setTutorState(prev => ({
      ...prev,
      sessionXP: prev.sessionXP + (isCorrect ? 25 : 10)
    }));

    // Add result to chat
    const resultMessage: Message = {
      id: Date.now().toString(),
      sender: 'ai',
      content: isCorrect 
        ? "🎉 Correct! Great job! You've mastered this concept." 
        : "Almost! Let me explain why...",
      timestamp: new Date(),
      type: 'explanation',
      topic: currentProblem.topic
    };

    setTutorState(prev => ({
      ...prev,
      conversationHistory: [...prev.conversationHistory, resultMessage]
    }));
  };

  const checkAnswer = (problem: PracticeProblem, answer: string): boolean => {
    if (problem.type === 'multiple_choice') {
      const correctOption = problem.options?.[problem.correctAnswer as number];
      return answer.trim().toLowerCase() === correctOption?.toLowerCase();
    }
    return answer.trim().toLowerCase() === problem.correctAnswer.toString().toLowerCase();
  };

  const handleVoiceToggle = () => {
    if (!isRecording) {
      // Start voice recording
      setIsRecording(true);
      // In real app, this would use Web Speech API
      setTimeout(() => {
        setIsRecording(false);
        setUserInput("How do I solve quadratic equations?"); // Simulated voice input
      }, 2000);
    } else {
      setIsRecording(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const handleClearChat = () => {
    if (window.confirm('Clear conversation history?')) {
      setTutorState(prev => ({
        ...prev,
        conversationHistory: initialMessages
      }));
    }
  };

  // Helper functions
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getMoodIcon = (mood: string) => {
    switch(mood) {
      case 'excited': return '✨';
      case 'thoughtful': return '💭';
      case 'encouraging': return '🌟';
      default: return '💡';
    }
  };

  // Render Components
  const renderHeader = () => (
    <div className={`flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 ${
      isFullscreen ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : 'bg-white dark:bg-gray-800'
    }`}>
      <div className="flex items-center space-x-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
          isFullscreen ? 'bg-white/20' : 'bg-gradient-to-r from-blue-500 to-purple-500'
        }`}>
          <span className="text-xl">{tutorState.avatar}</span>
        </div>
        <div>
          <h2 className="font-bold text-lg">{tutorState.name} - AI Tutor</h2>
          <div className="flex items-center space-x-2 text-sm opacity-90">
            <span className="flex items-center">
              <Sparkles className="w-3 h-3 mr-1" />
              {getMoodIcon(tutorState.mood)} {tutorState.mood}
            </span>
            <span>•</span>
            <span>Topic: {tutorState.currentTopic}</span>
          </div>
        </div>
      </div>
      
      <div className="flex items-center space-x-2">
        <button
          onClick={() => setTutorState(prev => ({ ...prev, voiceEnabled: !prev.voiceEnabled }))}
          className={`p-2 rounded-lg ${tutorState.voiceEnabled 
            ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' 
            : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
          title={tutorState.voiceEnabled ? 'Voice enabled' : 'Enable voice'}
        >
          {tutorState.voiceEnabled ? <Volume2 className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
        
        <button
          onClick={toggleFullscreen}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
          title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
        </button>
        
        
      </div>
    </div>
  );

  const renderTabs = () => (
    <div className="flex border-b border-gray-200 dark:border-gray-700">
      <button
        onClick={() => setActiveTab('chat')}
        className={`flex-1 py-3 text-center font-medium transition-colors ${
          activeTab === 'chat'
            ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400'
            : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'
        }`}
      >
        <MessageSquare className="w-4 h-4 inline mr-2" />
        Chat
      </button>
      <button
        onClick={() => setActiveTab('practice')}
        className={`flex-1 py-3 text-center font-medium transition-colors ${
          activeTab === 'practice'
            ? 'border-b-2 border-green-500 text-green-600 dark:text-green-400'
            : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'
        }`}
      >
        <Target className="w-4 h-4 inline mr-2" />
        Practice
      </button>
      <button
        onClick={() => setActiveTab('history')}
        className={`flex-1 py-3 text-center font-medium transition-colors ${
          activeTab === 'history'
            ? 'border-b-2 border-purple-500 text-purple-600 dark:text-purple-400'
            : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'
        }`}
      >
        <History className="w-4 h-4 inline mr-2" />
        History
      </button>
    </div>
  );

  const renderChatArea = () => (
    <div className="flex-1 overflow-y-auto p-4 space-y-6">
      {tutorState.conversationHistory.map((message) => (
        <div
          key={message.id}
          className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          <div className={`max-w-[80%] rounded-2xl p-4 ${
            message.sender === 'user'
              ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-br-none'
              : 'bg-gray-100 dark:bg-gray-700 rounded-bl-none'
          }`}>
            {/* Message header */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                {message.sender === 'ai' && (
                  <>
                    <div className="w-6 h-6 rounded-full bg-gradient-to-r from-blue-400 to-purple-400 flex items-center justify-center">
                      <Brain className="w-3 h-3 text-white" />
                    </div>
                    <span className="font-medium">{tutorState.name}</span>
                  </>
                )}
                {message.sender === 'user' && (
                  <>
                    <div className="w-6 h-6 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center">
                      <User className="w-3 h-3" />
                    </div>
                    <span className="font-medium">You</span>
                  </>
                )}
              </div>
              <span className="text-xs opacity-75">
                {formatTime(message.timestamp)}
              </span>
            </div>
            
            {/* Message content */}
            <div className="whitespace-pre-wrap">{message.content}</div>
            
            {/* Attachments */}
            {message.attachments && message.attachments.length > 0 && (
              <div className="mt-3 space-y-2">
                {message.attachments.map((attachment, idx) => (
                  <div
                    key={idx}
                    className="bg-white/20 dark:bg-gray-800/50 rounded-lg p-3"
                  >
                    {attachment.type === 'formula' && (
                      <div className="font-mono text-center text-lg bg-white/10 p-2 rounded">
                        {attachment.content}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
            
            {/* AI Confidence */}
            {message.sender === 'ai' && message.aiConfidence && (
              <div className="mt-2 text-xs opacity-75 flex items-center">
                <TrendingUp className="w-3 h-3 mr-1" />
                AI Confidence: {message.aiConfidence}%
              </div>
            )}
            
            {/* Quick Actions */}
            {message.sender === 'ai' && message.quickActions && (
              <div className="mt-3 flex flex-wrap gap-2">
                {message.quickActions.map((action, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleQuickAction(action.action)}
                    className="px-3 py-1.5 text-sm bg-white/20 hover:bg-white/30 dark:bg-gray-800/50 dark:hover:bg-gray-700/50 rounded-full transition-colors flex items-center"
                  >
                    <span className="mr-1.5">{action.icon}</span>
                    {action.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
      
      {/* Typing indicator */}
      {tutorState.isTyping && (
        <div className="flex justify-start">
          <div className="bg-gray-100 dark:bg-gray-700 rounded-2xl rounded-bl-none p-4">
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 rounded-full bg-gradient-to-r from-blue-400 to-purple-400 flex items-center justify-center">
                <Brain className="w-3 h-3 text-white" />
              </div>
              <span className="font-medium">{tutorState.name} is typing</span>
            </div>
            <div className="flex space-x-1 mt-2">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
            </div>
          </div>
        </div>
      )}
      
      <div ref={chatEndRef} />
    </div>
  );

  const renderPracticeArea = () => (
    <div className="flex-1 overflow-y-auto p-4">
      {currentProblem ? (
        <div className="space-y-6">
          {/* Problem Card */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Practice Problem</h3>
                <div className="flex items-center space-x-3 mt-2">
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 rounded-full text-sm">
                    {currentProblem.topic}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm ${
                    currentProblem.difficulty === 1 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                      : currentProblem.difficulty === 2
                      ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                      : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                  }`}>
                    {currentProblem.difficulty === 1 ? 'Beginner' : 
                     currentProblem.difficulty === 2 ? 'Intermediate' : 'Advanced'}
                  </span>
                  {currentProblem.timeLimit && (
                    <span className="px-3 py-1 bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300 rounded-full text-sm flex items-center">
                      <Timer className="w-3 h-3 mr-1" />
                      {currentProblem.timeLimit}s
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => handleStartPractice()}
                className="px-4 py-2 text-blue-600 hover:text-blue-700 dark:text-blue-400"
              >
                New Problem
              </button>
            </div>
            
            {/* Problem Question */}
            <div className="mb-6">
              <p className="text-lg text-gray-800 dark:text-gray-200 mb-4">{currentProblem.question}</p>
              
              {currentProblem.type === 'multiple_choice' && currentProblem.options && (
                <div className="space-y-3">
                  {currentProblem.options.map((option, index) => (
                    <button
                      key={index}
                      onClick={() => setUserAnswer(option)}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                        userAnswer === option
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                      }`}
                    >
                      <div className="flex items-center">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mr-3 ${
                          userAnswer === option
                            ? 'border-blue-500 bg-blue-500 text-white'
                            : 'border-gray-300'
                        }`}>
                          {String.fromCharCode(65 + index)}
                        </div>
                        <span className="text-gray-800 dark:text-gray-200">{option}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
              
              {(currentProblem.type === 'fill_blank' || currentProblem.type === 'step_by_step') && (
                <textarea
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder={currentProblem.type === 'step_by_step' 
                    ? "Type your step-by-step solution here..." 
                    : "Enter your answer here..."}
                  className="w-full h-32 p-4 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={4}
                />
              )}
            </div>
            
            {/* Action Buttons */}
            <div className="flex space-x-4">
              <button
                onClick={handleSubmitAnswer}
                disabled={!userAnswer.trim()}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CheckCircle className="w-5 h-5 inline mr-2" />
                Submit Answer
              </button>
              
              <button
                onClick={() => setShowExplanation(!showExplanation)}
                className="px-6 py-3 border-2 border-blue-500 text-blue-600 dark:text-blue-400 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
              >
                <HelpCircle className="w-5 h-5 inline mr-2" />
                {showExplanation ? 'Hide' : 'Show'} Explanation
              </button>
            </div>
            
            {/* Explanation */}
            {showExplanation && (
              <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-xl">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center">
                  <Lightbulb className="w-5 h-5 mr-2 text-yellow-500" />
                  Explanation
                </h4>
                <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                  {currentProblem.explanation}
                </p>
              </div>
            )}
          </div>
          
          {/* AI Tips */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-6">
            <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center">
              <Sparkles className="w-5 h-5 mr-2 text-purple-500" />
              AI Learning Tips
            </h4>
            <ul className="space-y-3">
              <li className="flex items-start">
                <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 mr-3"></div>
                <span className="text-gray-700 dark:text-gray-300">Try explaining the concept in your own words</span>
              </li>
              <li className="flex items-start">
                <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 mr-3"></div>
                <span className="text-gray-700 dark:text-gray-300">Create a mind map of related concepts</span>
              </li>
              <li className="flex items-start">
                <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 mr-3"></div>
                <span className="text-gray-700 dark:text-gray-300">Practice with 3 more similar problems</span>
              </li>
            </ul>
          </div>
        </div>
      ) : (
        <div className="text-center py-12">
          <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Practice Mode</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Get personalized practice problems to test your understanding</p>
          <button
            onClick={() => handleStartPractice()}
            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl hover:shadow-lg transition-all"
          >
            Start Practice Session
          </button>
        </div>
      )}
    </div>
  );

  const renderHistoryArea = () => (
    <div className="flex-1 overflow-y-auto p-4">
      <div className="mb-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Learning History</h3>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow">
            <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {tutorState.questionsAnswered}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Questions Asked</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow">
            <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {tutorState.sessionXP}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Session XP</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow">
            <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {tutorState.hintsGiven}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Hints Used</div>
          </div>
        </div>
        
        {/* Subjects Grid */}
        <h4 className="font-bold text-gray-900 dark:text-white mb-4">Subjects Explored</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {subjects.map((subject, index) => (
            <button
              key={index}
              onClick={() => setSelectedSubject(subject.name)}
              className={`p-4 rounded-xl text-center transition-all ${
                selectedSubject === subject.name
                  ? 'bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-2 border-blue-500'
                  : 'bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <div className={`w-12 h-12 bg-gradient-to-r ${subject.color} rounded-lg flex items-center justify-center mx-auto mb-2`}>
                <div className="text-white">
                  {subject.icon}
                </div>
              </div>
              <span className="font-medium text-gray-900 dark:text-white">{subject.name}</span>
            </button>
          ))}
        </div>
        
        {/* Conversation History */}
        <h4 className="font-bold text-gray-900 dark:text-white mb-4">Recent Conversations</h4>
        <div className="space-y-3">
          {tutorState.conversationHistory
            .filter(msg => msg.sender === 'user')
            .slice(0, 5)
            .map((message, index) => (
              <div
                key={index}
                className="p-4 bg-white dark:bg-gray-800 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="font-medium text-gray-900 dark:text-white">You asked:</span>
                  <span className="text-sm text-gray-500">{formatTime(message.timestamp)}</span>
                </div>
                <p className="text-gray-700 dark:text-gray-300 truncate">{message.content}</p>
                {message.topic && (
                  <span className="inline-block mt-2 px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 rounded-full text-xs">
                    {message.topic}
                  </span>
                )}
              </div>
            ))}
        </div>
      </div>
      
      <button
        onClick={handleClearChat}
        className="w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-red-600 dark:text-red-400"
      >
        Clear Conversation History
      </button>
    </div>
  );

  const renderInputArea = () => (
    <div className="p-4 border-t border-gray-200 dark:border-gray-700">
      <div className="flex items-end space-x-3">
        {/* Quick Subject Selector */}
        <div className="relative group">
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
            <BookOpen className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
          <div className="absolute bottom-full left-0 mb-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
            <div className="p-2">
              <div className="px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300">Select Subject</div>
              {subjects.slice(0, 4).map((subject, index) => (
                <button
                  key={index}
                  onClick={() => setTutorState(prev => ({ ...prev, currentTopic: subject.name }))}
                  className="w-full flex items-center space-x-3 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                >
                  <div className={`w-8 h-8 bg-gradient-to-r ${subject.color} rounded-lg flex items-center justify-center`}>
                    <div className="text-white">
                      {subject.icon}
                    </div>
                  </div>
                  <span>{subject.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        
        {/* Voice Input */}
        <button
          onClick={handleVoiceToggle}
          className={`p-2 rounded-lg ${
            isRecording
              ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 animate-pulse'
              : 'hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
          title={isRecording ? 'Stop recording' : 'Start voice input'}
        >
          {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>
        
        {/* Text Input */}
        <div className="flex-1 relative">
          <textarea
            ref={inputRef}
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask your AI tutor anything..."
            className="w-full min-h-[44px] max-h-32 py-3 px-4 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            rows={1}
          />
          <div className="absolute right-2 bottom-2 flex space-x-1">
            <button className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
              <Paperclip className="w-4 h-4 text-gray-500" />
            </button>
            <button className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
              <Timer className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </div>
        
        {/* Send Button */}
        <button
          onClick={handleSendMessage}
          disabled={!userInput.trim()}
          className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
      
      {/* Quick Actions */}
      <div className="mt-3 flex space-x-2 overflow-x-auto">
        {[
          { label: 'Explain concept', icon: '💡', action: 'explain' },
          { label: 'Give example', icon: '📚', action: 'example' },
          { label: 'Practice problem', icon: '✏️', action: 'practice' },
          { label: 'Step-by-step', icon: '📝', action: 'steps' },
          { label: 'Real-world use', icon: '🌍', action: 'real_world' },
          { label: 'Quiz me', icon: '🎯', action: 'quiz' }
        ].map((action, index) => (
          <button
            key={index}
            onClick={() => handleQuickAction(action.action)}
            className="px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors whitespace-nowrap flex items-center"
          >
            <span className="mr-1.5">{action.icon}</span>
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );

  const renderSidebar = () => (
    <div className="hidden lg:block w-80 border-l border-gray-200 dark:border-gray-700">
      <div className="p-4 h-full overflow-y-auto">
        {/* AI Stats */}
        <div className="mb-6">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">AI Tutor Stats</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm text-gray-600 dark:text-gray-400">Helpfulness</span>
                <span className="text-sm font-bold text-green-600">95%</span>
              </div>
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-green-400 to-emerald-400 rounded-full w-[95%]"></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm text-gray-600 dark:text-gray-400">Response Speed</span>
                <span className="text-sm font-bold text-blue-600">1.2s avg</span>
              </div>
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full w-[90%]"></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm text-gray-600 dark:text-gray-400">Accuracy</span>
                <span className="text-sm font-bold text-purple-600">98%</span>
              </div>
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-purple-400 to-pink-400 rounded-full w-[98%]"></div>
              </div>
            </div>
          </div>
        </div>
        
        {/* XP Progress */}
        <div className="mb-6 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-gray-800 dark:to-gray-900 rounded-xl">
          <div className="flex items-center justify-between mb-3">
            <span className="font-bold text-gray-900 dark:text-white">Session XP</span>
            <Award className="w-5 h-5 text-yellow-500" />
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{tutorState.sessionXP} XP</div>
          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full"
              style={{ width: `${Math.min(tutorState.sessionXP / 100 * 100, 100)}%` }}
            ></div>
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">Earn 100 XP for bonus rewards!</p>
        </div>
        
        {/* Learning Tips */}
        <div className="mb-6">
          <h3 className="font-bold text-gray-900 dark:text-white mb-3">Learning Tips</h3>
          <div className="space-y-3">
            <div className="p-3 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-gray-800 dark:to-gray-900 rounded-lg">
              <div className="flex items-center mb-2">
                <Lightbulb className="w-4 h-4 text-yellow-500 mr-2" />
                <span className="font-medium">Ask follow-up questions</span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Don't hesitate to ask "why" or "how" for deeper understanding</p>
            </div>
            <div className="p-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-gray-800 dark:to-gray-900 rounded-lg">
              <div className="flex items-center mb-2">
                <Target className="w-4 h-4 text-green-500 mr-2" />
                <span className="font-medium">Practice regularly</span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Daily practice sessions improve retention by 75%</p>
            </div>
            <div className="p-3 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-gray-800 dark:to-gray-900 rounded-lg">
              <div className="flex items-center mb-2">
                <BookOpen className="w-4 h-4 text-blue-500 mr-2" />
                <span className="font-medium">Take notes</span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Summarize explanations in your own words</p>
            </div>
          </div>
        </div>
        
        {/* Quick Actions */}
        <div>
          <h3 className="font-bold text-gray-900 dark:text-white mb-3">Quick Actions</h3>
          <div className="space-y-2">
            <button
              onClick={() => handleStartPractice()}
              className="w-full flex items-center justify-between p-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl hover:shadow-lg transition-all"
            >
              <span>Start Practice Session</span>
              <Target className="w-5 h-5" />
            </button>
            <button className="w-full flex items-center justify-between p-3 border-2 border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              <span>Download Notes</span>
              <Download className="w-5 h-5" />
            </button>
            <button className="w-full flex items-center justify-between p-3 border-2 border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              <span>Share Progress</span>
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // src/pages/AITutor/AITutorInterface.tsx
// Change the entire return statement at the end of the file:

return (
  <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
    <div className={`max-w-7xl mx-auto ${isFullscreen ? 'h-screen' : ''}`}>
      <div className={`bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 ${
        isFullscreen ? 'h-full' : 'my-8'
      }`}>
        {/* Header */}
        {renderHeader()}
        
        {/* Tabs */}
        {renderTabs()}
        
        {/* Main Content Area */}
        <div className="flex-1 flex overflow-hidden" style={{ height: isFullscreen ? 'calc(100vh - 160px)' : '600px' }}>
          {/* Chat/Practice/History Area */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {activeTab === 'chat' && renderChatArea()}
            {activeTab === 'practice' && renderPracticeArea()}
            {activeTab === 'history' && renderHistoryArea()}
            
            {/* Input Area (only for chat tab) */}
            {activeTab === 'chat' && renderInputArea()}
          </div>
          
          {/* Sidebar */}
          {!isFullscreen && renderSidebar()}
        </div>
      </div>
    </div>
    
    {/* Fullscreen overlay */}
    {isFullscreen && (
      <div className="fixed inset-0 z-40 bg-white dark:bg-gray-900">
        <div className="h-full">
          {/* Fullscreen content is already rendered above */}
        </div>
      </div>
    )}
  </div>
);}

export default AITutorInterface;
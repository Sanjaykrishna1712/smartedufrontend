import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, 
  Users, 
  Clock,
  CheckCircle, 
  Send, 
  Paperclip, 
  Video, 
  Phone, 
  User,
  Star,
  Search,
  FileText,
  Mic,
  Smile,
  MoreVertical,
  ChevronRight,
  MessageCircle,
  Zap,
  Brain,
  Shield,
  Award,
  HelpCircle,
  X,
  Download,
  Calendar,
  Mail,
  Globe,
  Volume2,
  ThumbsUp,
  Share2,
  Copy,
  AlertCircle
} from 'lucide-react';

interface Message {
  id: number;
  text: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  senderRole: string;
  timestamp: string;
  read: boolean;
  likes: number;
  attachments?: {
    type: 'file' | 'image' | 'link';
    name: string;
    size?: string;
  }[];
}

interface Student {
  id: string;
  name: string;
  avatar: string;
  role: string;
  online: boolean;
  course: string;
  year: string;
}

const StudentSupportPage: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { 
      id: 1, 
      text: "Hi everyone! I'm having trouble with quadratic equations.", 
      senderId: 'student1',
      senderName: 'Alex Johnson',
      senderAvatar: 'AJ',
      senderRole: 'Computer Science',
      timestamp: '10:30 AM', 
      read: true,
      likes: 3
    },
    { 
      id: 2, 
      text: "Hello! I can help with that. Which specific part are you struggling with?", 
      senderId: 'student2',
      senderName: 'Maria Garcia',
      senderAvatar: 'MG',
      senderRole: 'Mathematics',
      timestamp: '10:32 AM', 
      read: true,
      likes: 5
    },
    { 
      id: 3, 
      text: "I don't understand how to factor complex equations like x² + 5x + 6 = 0", 
      senderId: 'student1',
      senderName: 'Alex Johnson',
      senderAvatar: 'AJ',
      senderRole: 'Computer Science',
      timestamp: '10:33 AM', 
      read: true,
      likes: 2
    },
    { 
      id: 4, 
      text: "Let me explain with an example. For x² + 5x + 6 = 0, we look for two numbers that multiply to 6 and add to 5. That's 2 and 3, so it factors to (x+2)(x+3)=0.", 
      senderId: 'student2',
      senderName: 'Maria Garcia',
      senderAvatar: 'MG',
      senderRole: 'Mathematics',
      timestamp: '10:35 AM', 
      read: false,
      likes: 8
    },
    { 
      id: 5, 
      text: "Here's a helpful resource I can share with you:", 
      senderId: 'student3',
      senderName: 'David Chen',
      senderAvatar: 'DC',
      senderRole: 'Engineering',
      timestamp: '10:36 AM', 
      read: false,
      likes: 4,
      attachments: [
        { type: 'link', name: 'Interactive Quadratic Solver', size: 'Online Tool' }
      ]
    },
    { 
      id: 6, 
      text: "Anyone available to help with React useState hooks? I'm stuck!", 
      senderId: 'student4',
      senderName: 'Sarah Williams',
      senderAvatar: 'SW',
      senderRole: 'Web Development',
      timestamp: '10:40 AM', 
      read: false,
      likes: 2
    },
    { 
      id: 7, 
      text: "Sure! What specific issue are you facing with useState?", 
      senderId: 'student5',
      senderName: 'Michael Brown',
      senderAvatar: 'MB',
      senderRole: 'Frontend Developer',
      timestamp: '10:42 AM', 
      read: false,
      likes: 1
    },
  ]);
  
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showVoiceInput, setShowVoiceInput] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'resources' | 'members'>('chat');
  const [filteredMessages, setFilteredMessages] = useState<Message[]>(messages);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const students: Student[] = [
    { id: 'student1', name: 'Alex Johnson', avatar: 'AJ', role: 'Computer Science', online: true, course: 'B.Tech CS', year: '3rd Year' },
    { id: 'student2', name: 'Maria Garcia', avatar: 'MG', role: 'Mathematics', online: true, course: 'B.Sc Math', year: '2nd Year' },
    { id: 'student3', name: 'David Chen', avatar: 'DC', role: 'Engineering', online: true, course: 'B.E Mechanical', year: '4th Year' },
    { id: 'student4', name: 'Sarah Williams', avatar: 'SW', role: 'Web Development', online: false, course: 'B.Tech IT', year: '1st Year' },
    { id: 'student5', name: 'Michael Brown', avatar: 'MB', role: 'Frontend Developer', online: true, course: 'M.Tech CS', year: '2nd Year' },
    { id: 'student6', name: 'Emma Wilson', avatar: 'EW', role: 'Data Science', online: true, course: 'B.Sc DS', year: '3rd Year' },
    { id: 'student7', name: 'James Miller', avatar: 'JM', role: 'Physics', online: false, course: 'B.Sc Physics', year: '4th Year' },
    { id: 'student8', name: 'Lisa Taylor', avatar: 'LT', role: 'Chemistry', online: true, course: 'B.Sc Chemistry', year: '2nd Year' },
  ];

  const studyResources = [
    { id: 1, title: 'Calculus Cheat Sheet', type: 'PDF', size: '2.4 MB', downloads: 124 },
    { id: 2, title: 'React Hooks Guide', type: 'Article', size: '5 min read', downloads: 89 },
    { id: 3, title: 'Physics Formula Sheet', type: 'PDF', size: '1.8 MB', downloads: 156 },
    { id: 4, title: 'Python Programming Exercises', type: 'Notebook', size: '3.2 MB', downloads: 203 },
  ];

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Filter messages based on search
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredMessages(messages);
    } else {
      const filtered = messages.filter(msg =>
        msg.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
        msg.senderName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        msg.senderRole.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredMessages(filtered);
    }
  }, [searchQuery, messages]);

  const scrollToBottom = () => {
    if (messagesEndRef.current && chatContainerRef.current) {
      const scrollHeight = chatContainerRef.current.scrollHeight;
      const clientHeight = chatContainerRef.current.clientHeight;
      
      // Only scroll if we're near the bottom
      const isNearBottom = chatContainerRef.current.scrollTop + clientHeight >= scrollHeight - 100;
      
      if (isNearBottom) {
        messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const sendMessage = () => {
    if (newMessage.trim()) {
      const newMsg: Message = {
        id: messages.length + 1,
        text: newMessage,
        senderId: 'currentUser',
        senderName: 'You',
        senderAvatar: 'ME',
        senderRole: 'Student',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: true,
        likes: 0
      };
      setMessages([...messages, newMsg]);
      setNewMessage('');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const newMsg: Message = {
        id: messages.length + 1,
        text: `I've uploaded a file: ${file.name}`,
        senderId: 'currentUser',
        senderName: 'You',
        senderAvatar: 'ME',
        senderRole: 'Student',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: true,
        likes: 0,
        attachments: [
          { type: 'file', name: file.name, size: `${(file.size / 1024 / 1024).toFixed(1)} MB` }
        ]
      };
      setMessages([...messages, newMsg]);
    }
  };

  const handleQuickAction = (action: string) => {
    const actions: Record<string, string> = {
      'math_help': 'Need help with math homework!',
      'code_help': 'Can someone help me debug this code?',
      'study_group': 'Looking for study group for upcoming exam',
      'resources': 'Does anyone have good resources for...'
    };
    
    if (actions[action]) {
      setNewMessage(actions[action]);
    }
  };

  const likeMessage = (messageId: number) => {
    setMessages(messages.map(msg => 
      msg.id === messageId ? { ...msg, likes: msg.likes + 1 } : msg
    ));
  };

  const renderMessages = () => (
    <div 
      ref={chatContainerRef}
      className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent"
    >
      {filteredMessages.map((message) => (
        <div
          key={message.id}
          className={`flex ${message.senderId === 'currentUser' ? 'justify-end' : 'justify-start'} animate-fadeIn`}
        >
          <div className={`max-w-[85%] md:max-w-[70%] rounded-2xl p-4 transition-all duration-300 hover:shadow-md ${
            message.senderId === 'currentUser'
              ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-br-none shadow-lg'
              : 'bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 border border-gray-100 dark:border-gray-700 rounded-bl-none shadow-sm'
          }`}>
            <div className="flex items-start space-x-3 mb-2">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm ${
                message.senderId === 'currentUser' 
                  ? 'bg-gradient-to-r from-blue-400 to-blue-500' 
                  : 'bg-gradient-to-r from-purple-400 to-pink-400'
              }`}>
                <span className="text-white font-bold">
                  {message.senderAvatar}
                </span>
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div>
                    <span className={`text-sm font-semibold ${message.senderId === 'currentUser' ? 'text-blue-100' : 'text-gray-700 dark:text-gray-300'}`}>
                      {message.senderName}
                    </span>
                    <span className={`text-xs ml-2 ${message.senderId === 'currentUser' ? 'text-blue-200' : 'text-gray-500 dark:text-gray-400'}`}>
                      {message.timestamp}
                    </span>
                  </div>
                  {message.senderId !== 'currentUser' && (
                    <button 
                      onClick={() => likeMessage(message.id)}
                      className="flex items-center space-x-1 text-gray-500 hover:text-red-500 transition-colors"
                    >
                      <ThumbsUp className="w-4 h-4" />
                      <span className="text-xs">{message.likes}</span>
                    </button>
                  )}
                </div>
                <span className={`text-xs ${message.senderId === 'currentUser' ? 'text-blue-200' : 'text-gray-500 dark:text-gray-400'}`}>
                  {message.senderRole}
                </span>
              </div>
            </div>
            
            <p className="mb-2 text-sm md:text-base leading-relaxed">{message.text}</p>
            
            {message.attachments && message.attachments.length > 0 && (
              <div className="mt-3 space-y-2">
                {message.attachments.map((attachment, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] ${
                      message.senderId === 'currentUser'
                        ? 'bg-blue-500/20 border border-blue-400/30'
                        : 'bg-gray-100/80 dark:bg-gray-700/80 border border-gray-200/50 dark:border-gray-600/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {attachment.type === 'file' ? (
                          <FileText className="w-5 h-5 text-blue-500" />
                        ) : attachment.type === 'image' ? (
                          <div className="w-8 h-8 bg-gradient-to-r from-purple-400 to-pink-400 rounded-lg flex items-center justify-center">
                            <span className="text-white text-xs">IMG</span>
                          </div>
                        ) : (
                          <Globe className="w-5 h-5 text-green-500" />
                        )}
                        <div>
                          <p className="font-medium text-sm">{attachment.name}</p>
                          {attachment.size && (
                            <p className="text-xs opacity-75 mt-0.5">{attachment.size}</p>
                          )}
                        </div>
                      </div>
                      <button className="p-2 hover:bg-white/20 dark:hover:bg-gray-600/50 rounded-lg transition-colors">
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {message.senderId === 'currentUser' && (
              <div className="flex items-center justify-end space-x-3 text-xs mt-2 opacity-75">
                <div className="flex items-center">
                  <ThumbsUp className="w-3 h-3 mr-1" />
                  <span>{message.likes}</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="w-3 h-3 mr-1 text-green-300" />
                  <span className="text-green-200">Sent</span>
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
      <div ref={messagesEndRef} />
    </div>
  );

  const renderResources = () => (
    <div className="p-6">
      <div className="mb-8">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Study Resources</h3>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Shared by students and teachers</p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-4">
        {studyResources.map((resource) => (
          <div key={resource.id} className="bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-300 hover:border-blue-300 dark:hover:border-blue-500/30">
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 bg-gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-xl flex items-center justify-center">
                <FileText className="w-7 h-7 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 dark:text-white">{resource.title}</h4>
                <div className="flex items-center space-x-4 mt-2 text-sm">
                  <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded">
                    {resource.type}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400">{resource.size}</span>
                  <span className="text-gray-500 dark:text-gray-400 flex items-center">
                    <Download className="w-3 h-3 mr-1" />
                    {resource.downloads}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex justify-end space-x-2 mt-4">
              <button className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                Preview
              </button>
              <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-md transition-all text-sm">
                Download
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderMembers = () => (
    <div className="p-6">
     
      
      <div className="grid md:grid-cols-2 gap-4">
        {students.map((student) => (
          <div key={student.id} className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-300 hover:border-blue-300 dark:hover:border-blue-500/30">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-sm ${
                  student.online ? 'bg-gradient-to-r from-green-400 to-emerald-400' : 'bg-gradient-to-r from-gray-400 to-gray-500'
                }`}>
                  <span className="text-white font-bold">
                    {student.avatar}
                  </span>
                </div>
                <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white dark:border-gray-800 ${
                  student.online ? 'bg-green-500' : 'bg-gray-400'
                }`} />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-gray-900 dark:text-white">{student.name}</h4>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    student.online 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                      : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                  }`}>
                    {student.online ? 'Online' : 'Offline'}
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{student.role}</p>
                <div className="flex items-center space-x-3 mt-2 text-xs text-gray-500 dark:text-gray-400">
                  <span>{student.course}</span>
                  <span>•</span>
                  <span>{student.year}</span>
                </div>
              </div>
            </div>
            <div className="flex space-x-2 mt-4">
              <button className="flex-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                Message
              </button>
              <button className="flex-1 px-3 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-md transition-all text-sm">
                Connect
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-gray-900 p-4 md:p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
              Student Community Hub
            </h1>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl">
              Connect, collaborate, and learn together with students worldwide
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 px-4 py-2 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium">
                {students.filter(s => s.online).length} Online
              </span>
            </div>
            <button className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all duration-300 hover:scale-105 active:scale-95">
              New Discussion
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Left Sidebar - Community Stats */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-xl border border-gray-200 dark:border-gray-700 sticky top-6">
              

              {/* Stats Cards */}
              
              {/* Search */}
              <div className="mb-6">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search conversations..."
                    className="w-full pl-10 pr-4 py-3 bg-gray-100/50 dark:bg-gray-700/50 border border-gray-300/50 dark:border-gray-600/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-500"
                  />
                </div>
              </div>

              
              

              {/* Online Now */}
              <div className="mt-8">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Online Now</h3>
                <div className="flex -space-x-2">
                  {students.slice(0, 5).map((student) => (
                    <div key={student.id} className="relative">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 border-white dark:border-gray-800 ${
                        student.online ? 'bg-gradient-to-r from-green-400 to-emerald-400' : 'bg-gradient-to-r from-gray-400 to-gray-500'
                      }`}>
                        <span className="text-white text-xs font-bold">
                          {student.avatar.slice(0, 2)}
                        </span>
                      </div>
                    </div>
                  ))}
                  {students.length > 5 && (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-700 flex items-center justify-center border-2 border-white dark:border-gray-800">
                      <span className="text-white text-xs font-bold">+{students.length - 5}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden h-[calc(100vh-180px)] flex flex-col">
              {/* Chat Header */}
              <div className="p-5 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-white to-gray-50/50 dark:from-gray-800 dark:to-gray-900/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center shadow-md">
                      <MessageSquare className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">Public Student Chat</h3>
                      <div className="flex items-center space-x-4 mt-1">
                        <span className="text-sm text-gray-600 dark:text-gray-400 flex items-center">
                          <div className="w-2 h-2 bg-green-500 rounded-full mr-1.5 animate-pulse"></div>
                          {students.filter(s => s.online).length} Online
                        </span>
                        <span className="text-sm text-gray-600 dark:text-gray-400">{messages.length} Messages</span>
                        <span className="text-sm text-gray-600 dark:text-gray-400 flex items-center">
                          <Globe className="w-3 h-3 mr-1" />
                          Global
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:shadow-md transition-all flex items-center space-x-2">
                      <Share2 className="w-4 h-4" />
                      <span>Invite</span>
                    </button>
                  </div>
                </div>
                
                {/* Tabs */}
                <div className="flex border-b border-gray-200 dark:border-gray-700 mt-6 -mx-5 -mb-5">
                  <button
                    onClick={() => setActiveTab('chat')}
                    className={`flex-1 py-4 text-center font-medium transition-all duration-300 flex items-center justify-center space-x-2 ${
                      activeTab === 'chat'
                        ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-900/10'
                        : 'hover:bg-gray-50/50 dark:hover:bg-gray-700/50 text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    <MessageSquare className="w-5 h-5" />
                    <span>Chat</span>
                    {messages.filter(m => m.senderId !== 'currentUser' && !m.read).length > 0 && (
                      <span className="px-2 py-0.5 bg-blue-600 text-white text-xs rounded-full">
                        {messages.filter(m => m.senderId !== 'currentUser' && !m.read).length}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => setActiveTab('resources')}
                    className={`flex-1 py-4 text-center font-medium transition-all duration-300 flex items-center justify-center space-x-2 ${
                      activeTab === 'resources'
                        ? 'border-b-2 border-green-500 text-green-600 dark:text-green-400 bg-green-50/50 dark:bg-green-900/10'
                        : 'hover:bg-gray-50/50 dark:hover:bg-gray-700/50 text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    <FileText className="w-5 h-5" />
                    <span>Resources</span>
                    <span className="px-2 py-0.5 bg-green-600 text-white text-xs rounded-full">
                      {studyResources.length}
                    </span>
                  </button>
                  <button
                    onClick={() => setActiveTab('members')}
                    className={`flex-1 py-4 text-center font-medium transition-all duration-300 flex items-center justify-center space-x-2 ${
                      activeTab === 'members'
                        ? 'border-b-2 border-purple-500 text-purple-600 dark:text-purple-400 bg-purple-50/50 dark:bg-purple-900/10'
                        : 'hover:bg-gray-50/50 dark:hover:bg-gray-700/50 text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    <Users className="w-5 h-5" />
                    <span>Members</span>
                    <span className="px-2 py-0.5 bg-purple-600 text-white text-xs rounded-full">
                      {students.length}
                    </span>
                  </button>
                </div>
              </div>

              {/* Content Area */}
              <div className="flex-1 overflow-hidden">
                {activeTab === 'chat' && renderMessages()}
                {activeTab === 'resources' && renderResources()}
                {activeTab === 'members' && renderMembers()}
              </div>

              {/* Message Input (only for chat tab) */}
              {activeTab === 'chat' && (
                <div className="p-5 border-t border-gray-200 dark:border-gray-700 bg-gradient-to-r from-white to-gray-50/50 dark:from-gray-800 dark:to-gray-900/50">
                  {showVoiceInput ? (
                    <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-6 text-center backdrop-blur-sm">
                      <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse shadow-lg">
                        <Mic className="w-8 h-8 text-white" />
                      </div>
                      <p className="text-gray-700 dark:text-gray-300 mb-4 font-medium">Listening... Speak your question now</p>
                      <div className="flex items-center justify-center space-x-3">
                        <button
                          onClick={() => setShowVoiceInput(false)}
                          className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all duration-300 hover:shadow-lg"
                        >
                          Stop Listening
                        </button>
                        <button className="px-6 py-3 border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-end space-x-3">
                        <div className="flex space-x-1">
                          <button
                            onClick={() => fileInputRef.current?.click()}
                            className="p-3 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors"
                          >
                            <Paperclip className="w-5 h-5 text-gray-500" />
                          </button>
                          <button
                            onClick={() => setShowVoiceInput(true)}
                            className="p-3 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors"
                          >
                            <Mic className="w-5 h-5 text-gray-500" />
                          </button>
                        </div>
                        
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileUpload}
                          className="hidden"
                          accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
                        />
                        
                        <div className="flex-1 relative">
                          <textarea
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                sendMessage();
                              }
                            }}
                            placeholder="Type your message to the community... (Shift + Enter for new line)"
                            className="w-full min-h-[52px] max-h-32 py-4 px-5 pr-24 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none placeholder-gray-500 dark:placeholder-gray-400 shadow-sm"
                            rows={1}
                          />
                          <div className="absolute right-3 bottom-3 flex space-x-2">
                            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                              <Smile className="w-5 h-5 text-gray-500" />
                            </button>
                          </div>
                        </div>
                        
                        <button
                          onClick={sendMessage}
                          disabled={!newMessage.trim()}
                          className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-105 active:scale-95 disabled:hover:scale-100 flex items-center space-x-2"
                        >
                          <Send className="w-5 h-5" />
                          <span className="font-medium">Send</span>
                        </button>
                      </div>
                      
                      {/* Quick Actions */}
                      <div className="mt-4 flex flex-wrap gap-2">
                        {[
                          { label: "Math Help", action: "math_help", icon: "🧮", color: "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" },
                          { label: "Code Help", action: "code_help", icon: "💻", color: "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400" },
                          { label: "Study Group", action: "study_group", icon: "👥", color: "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400" },
                          { label: "Resources", action: "resources", icon: "📚", color: "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400" },
                        ].map((quickAction, index) => (
                          <button
                            key={index}
                            onClick={() => handleQuickAction(quickAction.action)}
                            className={`px-4 py-2.5 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 ${quickAction.color} flex items-center space-x-2`}
                          >
                            <span className="text-lg">{quickAction.icon}</span>
                            <span className="font-medium text-sm">{quickAction.label}</span>
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add CSS animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default StudentSupportPage;
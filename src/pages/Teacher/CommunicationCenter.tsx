import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare, Send, Search, Filter, Plus, Paperclip, Mic,
  Image, Smile, Video, FileText, Download, Archive, Trash2,
  Pin, Star, MoreVertical, Eye, EyeOff, Clock, Check, CheckCheck,
  UserPlus, Users, Hash, AtSign, Bold, Italic, Link, List,
  Heading, Quote, Code, Calendar, Bell, Share2, Copy,
  Volume2, VolumeX, Video as VideoIcon, Phone, Info,
  ChevronLeft, ChevronRight, Maximize2, Minimize2, RefreshCw,
  User, Settings, LogOut, Lock, Globe, Shield, Zap,
  ThumbsUp, ThumbsDown, Award, Gift, Crown, TrendingUp
} from 'lucide-react';

// Types
interface Message {
  id: string;
  sender: 'student' | 'teacher' | 'system';
  studentId?: string;
  studentName: string;
  studentAvatar: string;
  content: string;
  timestamp: Date;
  read: boolean;
  urgent: boolean;
  pinned: boolean;
  attachments?: Attachment[];
  reactions?: Reaction[];
  type: 'text' | 'image' | 'file' | 'assignment' | 'announcement';
}

interface Attachment {
  id: string;
  name: string;
  type: 'image' | 'pdf' | 'doc' | 'video' | 'audio';
  size: string;
  url: string;
}

interface Reaction {
  emoji: string;
  count: number;
  users: string[];
}

interface Conversation {
  id: string;
  studentId: string;
  studentName: string;
  studentAvatar: string;
  lastMessage: string;
  lastMessageTime: Date;
  unreadCount: number;
  subject: string;
  status: 'online' | 'offline' | 'away';
  performance: 'excellent' | 'good' | 'average' | 'poor';
  tags: string[];
}

interface Announcement {
  id: string;
  title: string;
  content: string;
  author: string;
  timestamp: Date;
  priority: 'high' | 'medium' | 'low';
  recipients: number;
  readCount: number;
  attachments: number;
  status: 'sent' | 'scheduled' | 'draft';
}

interface ClassGroup {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  unreadCount: number;
  lastActivity: Date;
}

// Dummy data
const CONVERSATIONS: Conversation[] = [
  {
    id: '1',
    studentId: 'S001',
    studentName: 'Alex Johnson',
    studentAvatar: 'AJ',
    lastMessage: 'I need help with the calculus assignment...',
    lastMessageTime: new Date(),
    unreadCount: 3,
    subject: 'Mathematics',
    status: 'online',
    performance: 'excellent',
    tags: ['urgent', 'assignment']
  },
  {
    id: '2',
    studentId: 'S002',
    studentName: 'Sarah Miller',
    studentAvatar: 'SM',
    lastMessage: 'Can you explain question 5 from the quiz?',
    lastMessageTime: new Date(Date.now() - 3600000),
    unreadCount: 1,
    subject: 'Science',
    status: 'away',
    performance: 'good',
    tags: ['clarification']
  },
  {
    id: '3',
    studentId: 'S003',
    studentName: 'David Chen',
    studentAvatar: 'DC',
    lastMessage: 'Thanks for the feedback on my essay!',
    lastMessageTime: new Date(Date.now() - 7200000),
    unreadCount: 0,
    subject: 'English',
    status: 'offline',
    performance: 'excellent',
    tags: ['feedback']
  },
  {
    id: '4',
    studentId: 'S004',
    studentName: 'Emma Wilson',
    studentAvatar: 'EW',
    lastMessage: 'I will be absent tomorrow for a doctor appointment',
    lastMessageTime: new Date(Date.now() - 10800000),
    unreadCount: 0,
    subject: 'General',
    status: 'offline',
    performance: 'poor',
    tags: ['attendance']
  },
  {
    id: '5',
    studentId: 'S005',
    studentName: 'Mike Brown',
    studentAvatar: 'MB',
    lastMessage: 'Project submission deadline extension?',
    lastMessageTime: new Date(Date.now() - 86400000),
    unreadCount: 2,
    subject: 'Computer Science',
    status: 'online',
    performance: 'average',
    tags: ['deadline', 'urgent']
  },
  {
    id: '6',
    studentId: 'S006',
    studentName: 'Lisa Taylor',
    studentAvatar: 'LT',
    lastMessage: 'Shared a document with you',
    lastMessageTime: new Date(Date.now() - 172800000),
    unreadCount: 0,
    subject: 'History',
    status: 'away',
    performance: 'good',
    tags: ['document']
  },
];

const MESSAGES: Message[] = [
  {
    id: '1',
    sender: 'student',
    studentId: 'S001',
    studentName: 'Alex Johnson',
    studentAvatar: 'AJ',
    content: 'Good morning Professor, I need help with the calculus assignment from chapter 5.',
    timestamp: new Date(Date.now() - 1800000),
    read: true,
    urgent: true,
    pinned: false,
    type: 'text',
    attachments: [
      { id: 'a1', name: 'assignment.pdf', type: 'pdf', size: '2.4 MB', url: '#' }
    ]
  },
  {
    id: '2',
    sender: 'teacher',
    studentName: 'Prof. Smith',
    studentAvatar: 'PS',
    content: 'Hi Alex, which specific problem are you struggling with? I can schedule a quick session to go through it.',
    timestamp: new Date(Date.now() - 1200000),
    read: true,
    urgent: false,
    pinned: false,
    type: 'text'
  },
  {
    id: '3',
    sender: 'student',
    studentId: 'S001',
    studentName: 'Alex Johnson',
    studentAvatar: 'AJ',
    content: 'Mostly the optimization problems, especially the ones involving rates. Could we meet tomorrow after class?',
    timestamp: new Date(Date.now() - 900000),
    read: true,
    urgent: false,
    pinned: true,
    type: 'text'
  },
  {
    id: '4',
    sender: 'system',
    studentName: 'System',
    studentAvatar: 'SYS',
    content: 'Assignment deadline extended by 24 hours',
    timestamp: new Date(Date.now() - 600000),
    read: false,
    urgent: true,
    pinned: false,
    type: 'announcement'
  },
  {
    id: '5',
    sender: 'teacher',
    studentName: 'Prof. Smith',
    studentAvatar: 'PS',
    content: 'Yes, I have time at 3 PM tomorrow. Does that work for you? Also, check out this video explanation:',
    timestamp: new Date(Date.now() - 300000),
    read: true,
    urgent: false,
    pinned: false,
    type: 'text',
    attachments: [
      { id: 'a2', name: 'optimization_tutorial.mp4', type: 'video', size: '45 MB', url: '#' }
    ],
    reactions: [
      { emoji: '👍', count: 1, users: ['Alex Johnson'] },
      { emoji: '🎯', count: 1, users: ['Prof. Smith'] }
    ]
  },
];

const ANNOUNCEMENTS: Announcement[] = [
  {
    id: '1',
    title: 'Mid-term Exam Schedule',
    content: 'The mid-term exam schedule has been posted. Please check the calendar for your specific exam times.',
    author: 'Prof. John Smith',
    timestamp: new Date(Date.now() - 86400000),
    priority: 'high',
    recipients: 156,
    readCount: 142,
    attachments: 1,
    status: 'sent'
  },
  {
    id: '2',
    title: 'Library Resources Available',
    content: 'New digital resources have been added to the library for calculus and physics courses.',
    author: 'Prof. John Smith',
    timestamp: new Date(Date.now() - 172800000),
    priority: 'medium',
    recipients: 156,
    readCount: 125,
    attachments: 3,
    status: 'sent'
  },
  {
    id: '3',
    title: 'Science Fair Registration',
    content: 'Registration for the annual science fair is now open. Deadline is next Friday.',
    author: 'Prof. John Smith',
    timestamp: new Date(Date.now() - 259200000),
    priority: 'high',
    recipients: 156,
    readCount: 98,
    attachments: 2,
    status: 'sent'
  },
  {
    id: '4',
    title: 'Holiday Break Reminder',
    content: 'Reminder: No classes next week due to holiday break. Classes resume on Monday.',
    author: 'Prof. John Smith',
    timestamp: new Date(Date.now() + 86400000),
    priority: 'medium',
    recipients: 156,
    readCount: 0,
    attachments: 0,
    status: 'scheduled'
  },
];

const CLASS_GROUPS: ClassGroup[] = [
  {
    id: '1',
    name: 'Mathematics Honors',
    description: 'Advanced mathematics discussion group',
    memberCount: 24,
    unreadCount: 5,
    lastActivity: new Date(Date.now() - 3600000)
  },
  {
    id: '2',
    name: 'Science Club',
    description: 'Science experiments and discussions',
    memberCount: 32,
    unreadCount: 12,
    lastActivity: new Date(Date.now() - 7200000)
  },
  {
    id: '3',
    name: 'Literature Circle',
    description: 'Book discussions and analysis',
    memberCount: 18,
    unreadCount: 0,
    lastActivity: new Date(Date.now() - 86400000)
  },
  {
    id: '4',
    name: 'Computer Science Projects',
    description: 'Collaborative coding projects',
    memberCount: 28,
    unreadCount: 3,
    lastActivity: new Date(Date.now() - 43200000)
  },
];

const CommunicationCenter: React.FC = () => {
  const [conversations, setConversations] = useState<Conversation[]>(CONVERSATIONS);
  const [messages, setMessages] = useState<Message[]>(MESSAGES);
  const [announcements, setAnnouncements] = useState<Announcement[]>(ANNOUNCEMENTS);
  const [classGroups, setClassGroups] = useState<ClassGroup[]>(CLASS_GROUPS);
  const [activeTab, setActiveTab] = useState<'messages' | 'announcements' | 'groups'>('messages');
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(CONVERSATIONS[0]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showNewAnnouncement, setShowNewAnnouncement] = useState(false);
  const [showNewGroup, setShowNewGroup] = useState(false);
  const [messageFilter, setMessageFilter] = useState<'all' | 'unread' | 'urgent' | 'pinned'>('all');
  const [isTyping, setIsTyping] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachments, setShowAttachments] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<ClassGroup | null>(null);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter conversations
  const filteredConversations = conversations.filter(conv => {
    const matchesSearch = conv.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         conv.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         conv.lastMessage.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || conv.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  // Filter messages based on selected filter
  const filteredMessages = messages.filter(msg => {
    if (messageFilter === 'all') return true;
    if (messageFilter === 'unread') return !msg.read;
    if (messageFilter === 'urgent') return msg.urgent;
    if (messageFilter === 'pinned') return msg.pinned;
    return true;
  });

  // Filter announcements
  const filteredAnnouncements = announcements.filter(ann =>
    ann.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ann.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedConversation) return;

    const newMsg: Message = {
      id: (messages.length + 1).toString(),
      sender: 'teacher',
      studentName: 'Prof. Smith',
      studentAvatar: 'PS',
      content: newMessage,
      timestamp: new Date(),
      read: true,
      urgent: false,
      pinned: false,
      type: 'text'
    };

    setMessages([...messages, newMsg]);
    setNewMessage('');
    
    // Update conversation last message
    setConversations(convs => convs.map(conv => 
      conv.id === selectedConversation.id 
        ? { ...conv, lastMessage: newMessage, lastMessageTime: new Date(), unreadCount: 0 }
        : conv
    ));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const markAsRead = (conversationId: string) => {
    setConversations(convs => convs.map(conv => 
      conv.id === conversationId ? { ...conv, unreadCount: 0 } : conv
    ));
  };

  const togglePinMessage = (messageId: string) => {
    setMessages(msgs => msgs.map(msg => 
      msg.id === messageId ? { ...msg, pinned: !msg.pinned } : msg
    ));
  };

  const addReaction = (messageId: string, emoji: string) => {
    setMessages(msgs => msgs.map(msg => {
      if (msg.id === messageId) {
        const existingReaction = msg.reactions?.find(r => r.emoji === emoji);
        if (existingReaction) {
          return {
            ...msg,
            reactions: msg.reactions?.map(r => 
              r.emoji === emoji ? { ...r, count: r.count + 1 } : r
            )
          };
        } else {
          return {
            ...msg,
            reactions: [...(msg.reactions || []), { emoji, count: 1, users: ['Prof. Smith'] }]
          };
        }
      }
      return msg;
    }));
  };

  const sendAnnouncement = (title: string, content: string, priority: Announcement['priority']) => {
    const newAnnouncement: Announcement = {
      id: (announcements.length + 1).toString(),
      title,
      content,
      author: 'Prof. John Smith',
      timestamp: new Date(),
      priority,
      recipients: 156,
      readCount: 0,
      attachments: 0,
      status: 'sent'
    };
    setAnnouncements([newAnnouncement, ...announcements]);
    setShowNewAnnouncement(false);
  };

  const createGroup = (name: string, description: string) => {
    const newGroup: ClassGroup = {
      id: (classGroups.length + 1).toString(),
      name,
      description,
      memberCount: 0,
      unreadCount: 0,
      lastActivity: new Date()
    };
    setClassGroups([...classGroups, newGroup]);
    setShowNewGroup(false);
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getPerformanceColor = (performance: Conversation['performance']) => {
    switch (performance) {
      case 'excellent': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'good': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'average': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'poor': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    }
  };

  const getStatusDot = (status: Conversation['status']) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'away': return 'bg-yellow-500';
      case 'offline': return 'bg-gray-400';
    }
  };

  const getPriorityColor = (priority: Announcement['priority']) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'low': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const fileType = file.type.startsWith('image/') ? 'image' :
                       file.type.includes('pdf') ? 'pdf' :
                       file.type.includes('video/') ? 'video' :
                       file.type.includes('audio/') ? 'audio' : 'doc';
      
      const newMessage: Message = {
        id: (messages.length + 1).toString(),
        sender: 'teacher',
        studentName: 'Prof. Smith',
        studentAvatar: 'PS',
        content: `Shared a file: ${file.name}`,
        timestamp: new Date(),
        read: true,
        urgent: false,
        pinned: false,
        type: 'file',
        attachments: [{
          id: 'file-' + Date.now(),
          name: file.name,
          type: fileType as any,
          size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
          url: URL.createObjectURL(file)
        }]
      };
      
      setMessages([...messages, newMessage]);
      
      // Update conversation
      if (selectedConversation) {
        setConversations(convs => convs.map(conv => 
          conv.id === selectedConversation.id 
            ? { ...conv, lastMessage: `Shared: ${file.name}`, lastMessageTime: new Date() }
            : conv
        ));
      }
    }
  };

  const startVideoCall = () => {
    alert('Starting video call with ' + selectedConversation?.studentName);
  };

  const startVoiceCall = () => {
    alert('Starting voice call with ' + selectedConversation?.studentName);
  };

  const totalUnreadMessages = conversations.reduce((sum, conv) => sum + conv.unreadCount, 0);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Communication Center</h3>
            <p className="text-gray-600 dark:text-gray-400">Communicate with students and send announcements</p>
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center gap-2 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
              <Download className="w-4 h-4" />
              Export
            </button>
            <button 
              onClick={() => setShowNewAnnouncement(true)}
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg flex items-center gap-2 hover:opacity-90 transition-opacity"
            >
              <Send className="w-4 h-4" />
              New Announcement
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { id: 'messages', label: 'Messages', icon: <MessageSquare className="w-4 h-4" />, badge: totalUnreadMessages },
            { id: 'announcements', label: 'Announcements', icon: <Bell className="w-4 h-4" />, badge: announcements.length },
            { id: 'groups', label: 'Groups', icon: <Users className="w-4 h-4" />, badge: classGroups.length },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                activeTab === tab.id
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {tab.icon}
              {tab.label}
              {tab.badge > 0 && (
                <span className={`ml-2 px-2 py-1 rounded-full text-xs ${
                  activeTab === tab.id
                    ? 'bg-white/20'
                    : 'bg-gray-200 dark:bg-gray-600'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Sidebar - Conversations/Announcements/Groups List */}
          <div className="lg:col-span-1">
            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 h-full">
              {/* Search and Filters */}
              <div className="mb-4">
                <div className="relative mb-3">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder={`Search ${activeTab === 'messages' ? 'students' : activeTab === 'announcements' ? 'announcements' : 'groups'}...`}
                    className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                {activeTab === 'messages' && (
                  <div className="flex gap-2">
                    <select
                      className="flex-1 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                    >
                      <option value="all">All Status</option>
                      <option value="online">Online</option>
                      <option value="away">Away</option>
                      <option value="offline">Offline</option>
                    </select>
                    <button className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Filter className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Conversations List */}
              {activeTab === 'messages' && (
                <div className="space-y-2">
                  {filteredConversations.map((conversation) => (
                    <div
                      key={conversation.id}
                      onClick={() => {
                        setSelectedConversation(conversation);
                        markAsRead(conversation.id);
                      }}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        selectedConversation?.id === conversation.id
                          ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                      } ${conversation.unreadCount > 0 ? 'bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700' : ''}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="relative">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold">
                            {conversation.studentAvatar}
                          </div>
                          <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white dark:border-gray-900 ${getStatusDot(conversation.status)}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start">
                            <div className="font-medium text-gray-900 dark:text-white truncate">
                              {conversation.studentName}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              {formatTime(conversation.lastMessageTime)}
                            </div>
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400 truncate mb-1">
                            {conversation.lastMessage}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-1 rounded text-xs font-medium ${getPerformanceColor(conversation.performance)}`}>
                              {conversation.subject}
                            </span>
                            {conversation.tags.map((tag, index) => (
                              <span key={index} className="px-2 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                        {conversation.unreadCount > 0 && (
                          <span className="px-2 py-1 bg-blue-500 text-white text-xs rounded-full min-w-[20px] text-center">
                            {conversation.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Announcements List */}
              {activeTab === 'announcements' && (
                <div className="space-y-3">
                  {filteredAnnouncements.map((announcement) => (
                    <div
                      key={announcement.id}
                      onClick={() => setSelectedAnnouncement(announcement)}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        selectedAnnouncement?.id === announcement.id
                          ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold text-gray-900 dark:text-white truncate">
                          {announcement.title}
                        </h4>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(announcement.priority)}`}>
                          {announcement.priority}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">
                        {announcement.content}
                      </p>
                      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                        <span>{formatTime(announcement.timestamp)}</span>
                        <span>{announcement.readCount}/{announcement.recipients} read</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Groups List */}
              {activeTab === 'groups' && (
                <div className="space-y-3">
                  {classGroups.map((group) => (
                    <div
                      key={group.id}
                      onClick={() => setSelectedGroup(group)}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        selectedGroup?.id === group.id
                          ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center">
                          <Users className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <h4 className="font-semibold text-gray-900 dark:text-white">
                              {group.name}
                            </h4>
                            {group.unreadCount > 0 && (
                              <span className="px-2 py-1 bg-blue-500 text-white text-xs rounded-full">
                                {group.unreadCount}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                            {group.description}
                          </p>
                          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                            <span>{group.memberCount} members</span>
                            <span>{formatTime(group.lastActivity)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* New Group Button */}
              {activeTab === 'groups' && (
                <button
                  onClick={() => setShowNewGroup(true)}
                  className="w-full mt-4 px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                >
                  <Plus className="w-4 h-4" />
                  Create New Group
                </button>
              )}
            </div>
          </div>

          {/* Main Chat/Content Area */}
          <div className="lg:col-span-3">
            {activeTab === 'messages' && selectedConversation ? (
              <div className="bg-gray-50 dark:bg-gray-900 rounded-lg h-full flex flex-col">
                {/* Chat Header */}
                <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-t-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-lg">
                          {selectedConversation.studentAvatar}
                        </div>
                        <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-gray-800 ${getStatusDot(selectedConversation.status)}`} />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 dark:text-white">{selectedConversation.studentName}</h4>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${getPerformanceColor(selectedConversation.performance)}`}>
                            {selectedConversation.subject}
                          </span>
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {selectedConversation.status}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={startVoiceCall}
                        className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                      >
                        <Phone className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={startVideoCall}
                        className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                      >
                        <VideoIcon className="w-5 h-5" />
                      </button>
                      <button className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors">
                        <Info className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => setIsFullscreen(!isFullscreen)}
                        className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                      >
                        {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Message Filters */}
                <div className="p-3 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Filter:</span>
                    {['all', 'unread', 'urgent', 'pinned'].map((filter) => (
                      <button
                        key={filter}
                        onClick={() => setMessageFilter(filter as any)}
                        className={`px-3 py-1 rounded-full text-sm transition-colors ${
                          messageFilter === filter
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                        }`}
                      >
                        {filter.charAt(0).toUpperCase() + filter.slice(1)}
                      </button>
                    ))}
                    <span className="ml-auto text-sm text-gray-600 dark:text-gray-400">
                      {filteredMessages.length} messages
                    </span>
                  </div>
                </div>

                {/* Messages Container */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {filteredMessages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.sender === 'teacher' ? 'justify-end' : 'justify-start'} ${replyTo?.id === message.id ? 'ring-2 ring-blue-500' : ''}`}
                    >
                      <div className={`max-w-xl ${message.sender === 'teacher' ? 'ml-auto' : 'mr-auto'}`}>
                        {/* System Messages */}
                        {message.sender === 'system' && (
                          <div className="text-center mb-4">
                            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm">
                              <Shield className="w-4 h-4" />
                              {message.content}
                            </div>
                          </div>
                        )}

                        {/* Regular Messages */}
                        {message.sender !== 'system' && (
                          <div className={`rounded-2xl p-4 ${message.sender === 'teacher' ? 'bg-blue-500 text-white rounded-tr-none' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-tl-none'}`}>
                            {/* Message Header */}
                            <div className="flex items-center gap-2 mb-2">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${message.sender === 'teacher' ? 'bg-white/20' : 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'}`}>
                                {message.studentAvatar}
                              </div>
                              <div>
                                <div className={`font-semibold ${message.sender === 'teacher' ? 'text-white/90' : 'text-gray-900 dark:text-white'}`}>
                                  {message.studentName}
                                </div>
                                <div className={`text-xs ${message.sender === 'teacher' ? 'text-white/70' : 'text-gray-500 dark:text-gray-400'}`}>
                                  {formatTime(message.timestamp)}
                                  {message.read && message.sender === 'teacher' && (
                                    <CheckCheck className="inline w-3 h-3 ml-1" />
                                  )}
                                  {message.urgent && (
                                    <span className="ml-2 px-1 py-0.5 bg-red-500 text-white text-xs rounded">URGENT</span>
                                  )}
                                  {message.pinned && (
                                    <Pin className="inline w-3 h-3 ml-1" />
                                  )}
                                </div>
                              </div>
                              <div className="ml-auto flex gap-1">
                                <button
                                  onClick={() => togglePinMessage(message.id)}
                                  className={`p-1 rounded ${message.pinned ? 'text-yellow-500' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                                >
                                  <Pin className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setReplyTo(message)}
                                  className="p-1 rounded text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                >
                                  <Share2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            {/* Message Content */}
                            <div className={`mb-3 ${message.sender === 'teacher' ? 'text-white' : 'text-gray-700 dark:text-gray-300'}`}>
                              {message.content}
                            </div>

                            {/* Attachments */}
                            {message.attachments && message.attachments.length > 0 && (
                              <div className="space-y-2 mb-3">
                                {message.attachments.map((attachment) => (
                                  <div key={attachment.id} className="flex items-center gap-3 p-3 bg-white/10 dark:bg-gray-700/50 rounded-lg">
                                    {attachment.type === 'image' ? (
                                      <Image className="w-8 h-8 text-blue-400" />
                                    ) : attachment.type === 'pdf' ? (
                                      <FileText className="w-8 h-8 text-red-400" />
                                    ) : attachment.type === 'video' ? (
                                      <Video className="w-8 h-8 text-purple-400" />
                                    ) : attachment.type === 'audio' ? (
                                      <Mic className="w-8 h-8 text-green-400" />
                                    ) : (
                                      <FileText className="w-8 h-8 text-gray-400" />
                                    )}
                                    <div className="flex-1">
                                      <div className="font-medium text-sm">{attachment.name}</div>
                                      <div className="text-xs opacity-75">{attachment.size}</div>
                                    </div>
                                    <button className="px-3 py-1 bg-white/20 dark:bg-gray-600 text-sm rounded hover:bg-white/30 dark:hover:bg-gray-500 transition-colors">
                                      Download
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Reactions */}
                            {message.reactions && message.reactions.length > 0 && (
                              <div className="flex flex-wrap gap-2 mb-2">
                                {message.reactions.map((reaction, index) => (
                                  <button
                                    key={index}
                                    onClick={() => addReaction(message.id, reaction.emoji)}
                                    className="px-2 py-1 bg-white/10 dark:bg-gray-700 rounded-lg text-sm hover:bg-white/20 dark:hover:bg-gray-600 transition-colors"
                                  >
                                    <span className="mr-1">{reaction.emoji}</span>
                                    <span>{reaction.count}</span>
                                  </button>
                                ))}
                              </div>
                            )}

                            {/* Reaction Buttons */}
                            <div className="flex gap-2">
                              {['👍', '❤️', '🎯', '👏', '❓'].map((emoji) => (
                                <button
                                  key={emoji}
                                  onClick={() => addReaction(message.id, emoji)}
                                  className="p-1.5 bg-white/10 dark:bg-gray-700 rounded-lg hover:bg-white/20 dark:hover:bg-gray-600 transition-colors"
                                >
                                  {emoji}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                {/* Reply Indicator */}
                {replyTo && (
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border-t border-blue-200 dark:border-blue-700">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Share2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        <span className="text-sm text-blue-600 dark:text-blue-400">Replying to {replyTo.studentName}</span>
                        <span className="text-sm text-gray-600 dark:text-gray-400 truncate">"{replyTo.content.substring(0, 50)}..."</span>
                      </div>
                      <button
                        onClick={() => setReplyTo(null)}
                        className="p-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Message Input */}
                <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-b-lg">
                  <div className="flex gap-2">
                    {/* Attachment Buttons */}
                    <div className="flex gap-1">
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                      >
                        <Paperclip className="w-5 h-5" />
                      </button>
                      <button className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors">
                        <Image className="w-5 h-5" />
                      </button>
                      <button className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors">
                        <Mic className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                        className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                      >
                        <Smile className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Hidden File Input */}
                    <input
                      type="file"
                      ref={fileInputRef}
                      className="hidden"
                      onChange={handleFileUpload}
                      multiple
                    />

                    {/* Message Input */}
                    <div className="flex-1 relative">
                      <textarea
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all"
                        placeholder="Type your message here..."
                        rows={2}
                        value={newMessage}
                        onChange={(e) => {
                          setNewMessage(e.target.value);
                          setIsTyping(e.target.value.length > 0);
                        }}
                        onKeyPress={handleKeyPress}
                      />
                      {isTyping && (
                        <div className="absolute -top-8 left-0 px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm">
                          Typing...
                        </div>
                      )}
                    </div>

                    {/* Send Button */}
                    <button
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim()}
                      className={`px-4 py-3 rounded-lg flex items-center gap-2 transition-all ${
                        !newMessage.trim()
                          ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                          : 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white hover:opacity-90'
                      }`}
                    >
                      <Send className="w-5 h-5" />
                      Send
                    </button>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex items-center gap-3 mt-3">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Quick actions:</span>
                    <div className="flex gap-2">
                      <button className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                        Schedule Meeting
                      </button>
                      <button className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                        Send Assignment
                      </button>
                      <button className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                        AI Suggestions
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : activeTab === 'announcements' ? (
              <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 h-full">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white">Announcements</h4>
                    <p className="text-gray-600 dark:text-gray-400">Send important updates to your classes</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center gap-2 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                      <Calendar className="w-4 h-4" />
                      Schedule
                    </button>
                    <button 
                      onClick={() => setShowNewAnnouncement(true)}
                      className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg flex items-center gap-2 hover:opacity-90 transition-opacity"
                    >
                      <Plus className="w-4 h-4" />
                      New Announcement
                    </button>
                  </div>
                </div>

                {/* Announcements Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                    <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-1">
                      {announcements.length}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Announcements</div>
                  </div>
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">
                      {announcements.filter(a => a.status === 'sent').length}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Sent</div>
                  </div>
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                    <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400 mb-1">
                      {announcements.filter(a => a.priority === 'high').length}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">High Priority</div>
                  </div>
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                    <div className="text-2xl font-bold text-purple-600 dark:text-purple-400 mb-1">
                      {Math.round(announcements.reduce((sum, a) => sum + a.readCount, 0) / announcements.reduce((sum, a) => sum + a.recipients, 0) * 100)}%
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Avg Read Rate</div>
                  </div>
                </div>

                {/* Announcements List */}
                <div className="space-y-4">
                  {filteredAnnouncements.map((announcement) => (
                    <div key={announcement.id} className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-5 hover:border-blue-300 dark:hover:border-blue-600 transition-colors">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h5 className="font-semibold text-gray-900 dark:text-white text-lg mb-1">
                            {announcement.title}
                          </h5>
                          <div className="flex items-center gap-3">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(announcement.priority)}`}>
                              {announcement.priority.toUpperCase()}
                            </span>
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              By {announcement.author}
                            </span>
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {formatTime(announcement.timestamp)}
                            </span>
                            {announcement.status === 'scheduled' && (
                              <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 text-xs rounded-full">
                                Scheduled
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors">
                            <Eye className="w-4 h-4" />
                          </button>
                          <button className="p-2 text-gray-600 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-lg transition-colors">
                            <Edit className="w-4 h-4" />
                          </button>
                          <button className="p-2 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300 mb-4">
                        {announcement.content}
                      </p>
                      <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                          <span className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            {announcement.recipients} recipients
                          </span>
                          <span className="flex items-center gap-1">
                            <Check className="w-4 h-4" />
                            {announcement.readCount} read
                          </span>
                          {announcement.attachments > 0 && (
                            <span className="flex items-center gap-1">
                              <Paperclip className="w-4 h-4" />
                              {announcement.attachments} attachments
                            </span>
                          )}
                        </div>
                        <button className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                          View Analytics
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : activeTab === 'groups' ? (
              <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 h-full">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white">Class Groups</h4>
                    <p className="text-gray-600 dark:text-gray-400">Manage group discussions and collaborations</p>
                  </div>
                  <button 
                    onClick={() => setShowNewGroup(true)}
                    className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg flex items-center gap-2 hover:opacity-90 transition-opacity"
                  >
                    <Plus className="w-4 h-4" />
                    New Group
                  </button>
                </div>

                {/* Groups Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {classGroups.map((group) => (
                    <div key={group.id} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 hover:border-blue-300 dark:hover:border-blue-600 transition-colors">
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-14 h-14 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center">
                          <Users className="w-7 h-7 text-white" />
                        </div>
                        {group.unreadCount > 0 && (
                          <span className="px-3 py-1 bg-blue-500 text-white text-xs rounded-full">
                            {group.unreadCount} unread
                          </span>
                        )}
                      </div>
                      <h5 className="font-semibold text-gray-900 dark:text-white text-lg mb-2">
                        {group.name}
                      </h5>
                      <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                        {group.description}
                      </p>
                      <div className="flex justify-between items-center text-sm text-gray-600 dark:text-gray-400 mb-4">
                        <span>{group.memberCount} members</span>
                        <span>Active {formatTime(group.lastActivity)}</span>
                      </div>
                      <div className="flex gap-2">
                        <button className="flex-1 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors">
                          Enter Group
                        </button>
                        <button className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Group Stats */}
                <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <h5 className="font-semibold text-gray-900 dark:text-white mb-4">Group Statistics</h5>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                      <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mb-1">
                        {classGroups.length}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Active Groups</div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                      <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">
                        {classGroups.reduce((sum, group) => sum + group.memberCount, 0)}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Total Members</div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                      <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400 mb-1">
                        {classGroups.filter(g => g.unreadCount > 0).length}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Groups with Unread</div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-gray-50 dark:bg-gray-900 rounded-lg h-full flex items-center justify-center">
                <div className="text-center">
                  <MessageSquare className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">No conversation selected</h4>
                  <p className="text-gray-600 dark:text-gray-400">Select a conversation from the list to start messaging</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* New Announcement Modal */}
      {showNewAnnouncement && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Create New Announcement</h3>
                <button 
                  onClick={() => setShowNewAnnouncement(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Title</label>
                  <input 
                    type="text"
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter announcement title..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Content</label>
                  <textarea 
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={4}
                    placeholder="Enter announcement content..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Priority</label>
                    <select className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Recipients</label>
                    <select className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                      <option value="all">All Students</option>
                      <option value="specific">Specific Classes</option>
                      <option value="individual">Individual Students</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Schedule (Optional)</label>
                  <input 
                    type="datetime-local"
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button 
                    onClick={() => setShowNewAnnouncement(false)}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => sendAnnouncement('Test', 'Test content', 'high')}
                    className="px-6 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg hover:opacity-90 transition-opacity"
                  >
                    Send Announcement
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Group Modal */}
      {showNewGroup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Create New Group</h3>
                <button 
                  onClick={() => setShowNewGroup(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Group Name</label>
                  <input 
                    type="text"
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter group name..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description</label>
                  <textarea 
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="Enter group description..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Add Members</label>
                  <select 
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    multiple
                    size={4}
                  >
                    <option value="S001">Alex Johnson</option>
                    <option value="S002">Sarah Miller</option>
                    <option value="S003">David Chen</option>
                    <option value="S004">Emma Wilson</option>
                    <option value="S005">Mike Brown</option>
                    <option value="S006">Lisa Taylor</option>
                  </select>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button 
                    onClick={() => setShowNewGroup(false)}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => createGroup('New Group', 'Group description')}
                    className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:opacity-90 transition-opacity"
                  >
                    Create Group
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper components
const XCircle: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

export default CommunicationCenter;
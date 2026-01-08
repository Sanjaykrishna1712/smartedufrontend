import React, { useState, useEffect } from 'react';
import {
  Shield,
  Users,
  BookOpen,
  Activity,
  Settings,
  AlertCircle,
  CheckCircle,
  XCircle,
  TrendingUp,
  TrendingDown,
  Filter,
  Search,
  Download,
  Upload,
  Edit,
  Trash2,
  Eye,
  Lock,
  Unlock,
  Calendar,
  Clock,
  BarChart3,
  PieChart,
  Cpu,
  Database,
  MessageSquare,
  Bell,
  Key,
  Globe,
  Server,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Plus,
  Copy,
  FileText,
  Layers,
  Target,
  Zap,
  Lightbulb,
  Mail,
  Phone,
  MapPin
} from 'lucide-react';
import { hashPassword } from '../../utils/passwordUtils';

// ==================== TYPES ====================
interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'teacher' | 'parent' | 'admin';
  status: 'active' | 'inactive' | 'suspended';
  lastLogin: Date;
  institution: string;
  joinDate: Date;
}

// Updated InstitutionRequest interface
interface InstitutionRequest {
  id: string;
  school_name: string;
  principal_name: string;
  email: string;
  phone: string;
  school_type: string;
  student_count: string;
  address: string;
  city: string;
  state: string;
  country: string;
  is_approved: boolean; // Changed from review_status
  submittedBy: string;
  submittedDate: Date;
  details: string;
  admin_notes?: string;
  priority_level: 'low' | 'normal' | 'high' | 'urgent';
  timeline?: string;
  review_notes?: string;
  admin_assigned_to?: string;
  demo_date?: Date;
  follow_up_date?: Date;
  accepted_plan?: string;
  rejection_reason?: string;
  website?: string;
  preferred_contact?: string;
  created_at: Date;
}

interface Institution {
  id: string;
  name: string;
  type: 'school' | 'college' | 'university' | 'organization';
  users: number;
  courses: number;
  status: 'active' | 'pending' | 'suspended';
  adminEmail: string;
  plan: 'free' | 'basic' | 'pro' | 'enterprise';
}

interface Course {
  id: string;
  title: string;
  subject: string;
  level: string;
  students: number;
  completionRate: number;
  status: 'active' | 'draft' | 'archived';
  createdBy: string;
  createdAt: Date;
}

interface SystemHealth {
  cpu: number;
  memory: number;
  storage: number;
  uptime: number;
  activeSessions: number;
  status: 'healthy' | 'warning' | 'critical';
  lastBackup: Date;
}

interface AIAnalytics {
  modelAccuracy: number;
  recommendationSuccess: number;
  learningPathSuccess: number;
  studentSatisfaction: number;
  biasScore: number; // 0-100, higher is less biased
  lastUpdated: Date;
}

interface SecurityLog {
  id: string;
  userId: string;
  userName: string;
  action: 'login' | 'logout' | 'permission_change' | 'content_edit';
  ipAddress: string;
  timestamp: Date;
  status: 'success' | 'failed';
}

interface Announcement {
  id: string;
  title: string;
  type: 'info' | 'warning' | 'critical' | 'maintenance';
  message: string;
  audience: 'all' | 'students' | 'teachers' | 'parents';
  startDate: Date;
  endDate: Date;
  status: 'active' | 'scheduled' | 'expired';
}

// ==================== DUMMY DATA ====================

const USERS: User[] = [
  { id: '1', name: 'John Smith', email: 'john@institution.edu', role: 'admin', status: 'active', lastLogin: new Date(), institution: 'Tech University', joinDate: new Date('2023-08-15') },
  { id: '2', name: 'Sarah Johnson', email: 'sarah@institution.edu', role: 'teacher', status: 'active', lastLogin: new Date(Date.now() - 86400000), institution: 'Tech University', joinDate: new Date('2023-09-10') },
  { id: '3', name: 'Mike Wilson', email: 'mike@student.edu', role: 'student', status: 'active', lastLogin: new Date(Date.now() - 172800000), institution: 'Tech University', joinDate: new Date('2024-01-15') },
  { id: '4', name: 'Emma Brown', email: 'emma@parent.com', role: 'parent', status: 'inactive', lastLogin: new Date(Date.now() - 2592000000), institution: 'Tech University', joinDate: new Date('2023-11-20') },
  { id: '5', name: 'David Chen', email: 'david@institution.edu', role: 'teacher', status: 'suspended', lastLogin: new Date(Date.now() - 3456000000), institution: 'Tech University', joinDate: new Date('2023-07-01') },
];

const INSTITUTIONS: Institution[] = [
  { id: '1', name: 'Tech University', type: 'university', users: 1250, courses: 85, status: 'active', adminEmail: 'admin@tech.edu', plan: 'enterprise' },
  { id: '2', name: 'Lincoln High School', type: 'school', users: 450, courses: 42, status: 'active', adminEmail: 'principal@lincoln.edu', plan: 'pro' },
  { id: '3', name: 'Global Learning Center', type: 'organization', users: 320, courses: 28, status: 'pending', adminEmail: 'info@glc.edu', plan: 'basic' },
  { id: '4', name: 'City College', type: 'college', users: 890, courses: 63, status: 'suspended', adminEmail: 'admin@citycollege.edu', plan: 'pro' },
];

const COURSES: Course[] = [
  { id: '1', title: 'Advanced Calculus', subject: 'Mathematics', level: 'University', students: 156, completionRate: 78, status: 'active', createdBy: 'Dr. John Smith', createdAt: new Date('2023-09-01') },
  { id: '2', title: 'Introduction to AI', subject: 'Computer Science', level: 'University', students: 234, completionRate: 85, status: 'active', createdBy: 'Prof. Sarah Johnson', createdAt: new Date('2023-08-15') },
  { id: '3', title: 'Physics Fundamentals', subject: 'Science', level: 'High School', students: 189, completionRate: 65, status: 'active', createdBy: 'Mr. David Chen', createdAt: new Date('2023-10-10') },
  { id: '4', title: 'Modern Literature', subject: 'English', level: 'College', students: 127, completionRate: 72, status: 'draft', createdBy: 'Dr. Emily Wilson', createdAt: new Date('2024-01-05') },
  { id: '5', title: 'Chemistry Basics', subject: 'Science', level: 'High School', students: 203, completionRate: 91, status: 'archived', createdBy: 'Prof. Mike Brown', createdAt: new Date('2023-07-20') },
];

const SYSTEM_HEALTH: SystemHealth = {
  cpu: 45,
  memory: 72,
  storage: 85,
  uptime: 99.8,
  activeSessions: 1250,
  status: 'warning',
  lastBackup: new Date(Date.now() - 43200000) // 12 hours ago
};

const AI_ANALYTICS: AIAnalytics = {
  modelAccuracy: 92.5,
  recommendationSuccess: 88.3,
  learningPathSuccess: 84.7,
  studentSatisfaction: 91.2,
  biasScore: 96.8,
  lastUpdated: new Date()
};

const SECURITY_LOGS: SecurityLog[] = [
  { id: '1', userId: '1', userName: 'John Smith', action: 'login', ipAddress: '192.168.1.100', timestamp: new Date(), status: 'success' },
  { id: '2', userId: '2', userName: 'Sarah Johnson', action: 'permission_change', ipAddress: '192.168.1.150', timestamp: new Date(Date.now() - 3600000), status: 'success' },
  { id: '3', userId: '3', userName: 'Mike Wilson', action: 'login', ipAddress: '192.168.1.200', timestamp: new Date(Date.now() - 7200000), status: 'failed' },
  { id: '4', userId: '1', userName: 'John Smith', action: 'content_edit', ipAddress: '192.168.1.100', timestamp: new Date(Date.now() - 10800000), status: 'success' },
  { id: '5', userId: '4', userName: 'Emma Brown', action: 'logout', ipAddress: '192.168.1.250', timestamp: new Date(Date.now() - 14400000), status: 'success' },
];

const ANNOUNCEMENTS: Announcement[] = [
  { id: '1', title: 'System Maintenance', type: 'maintenance', message: 'Scheduled maintenance on Saturday, 2 AM - 4 AM UTC', audience: 'all', startDate: new Date('2024-02-03T02:00:00'), endDate: new Date('2024-02-03T04:00:00'), status: 'scheduled' },
  { id: '2', title: 'New Feature Release', type: 'info', message: 'Introducing AI-powered learning paths', audience: 'teachers', startDate: new Date(), endDate: new Date('2024-02-28T23:59:59'), status: 'active' },
  { id: '3', title: 'Security Alert', type: 'warning', message: 'Unusual login activity detected', audience: 'admins', startDate: new Date(Date.now() - 86400000), endDate: new Date('2024-02-05T23:59:59'), status: 'active' },
];

// ==================== COMPONENTS ====================

// 1. System Health Component
const SystemHealthPanel: React.FC = () => {
  const getStatusColor = (status: SystemHealth['status']) => {
    switch (status) {
      case 'healthy': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'warning': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'critical': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    }
  };

  const getStatusIcon = (status: SystemHealth['status']) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="w-4 h-4" />;
      case 'warning': return <AlertCircle className="w-4 h-4" />;
      case 'critical': return <XCircle className="w-4 h-4" />;
    }
  };

  const getMetricColor = (value: number, type: 'cpu' | 'memory' | 'storage') => {
    const thresholds = {
      cpu: { warning: 70, critical: 90 },
      memory: { warning: 75, critical: 90 },
      storage: { warning: 80, critical: 95 }
    };
    
    if (value >= thresholds[type].critical) return 'bg-red-500';
    if (value >= thresholds[type].warning) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">System Health</h3>
            <p className="text-gray-600 dark:text-gray-400">Real-time platform monitoring</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(SYSTEM_HEALTH.status)}`}>
              {getStatusIcon(SYSTEM_HEALTH.status)}
              {SYSTEM_HEALTH.status.charAt(0).toUpperCase() + SYSTEM_HEALTH.status.slice(1)}
            </span>
            <button className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* System Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <div className="text-sm font-medium text-gray-600 dark:text-gray-400">CPU Usage</div>
              <div className="text-lg font-bold text-gray-900 dark:text-white">{SYSTEM_HEALTH.cpu}%</div>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div 
                className={`h-full rounded-full ${getMetricColor(SYSTEM_HEALTH.cpu, 'cpu')}`}
                style={{ width: `${SYSTEM_HEALTH.cpu}%` }}
              />
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Memory</div>
              <div className="text-lg font-bold text-gray-900 dark:text-white">{SYSTEM_HEALTH.memory}%</div>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div 
                className={`h-full rounded-full ${getMetricColor(SYSTEM_HEALTH.memory, 'memory')}`}
                style={{ width: `${SYSTEM_HEALTH.memory}%` }}
              />
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Storage</div>
              <div className="text-lg font-bold text-gray-900 dark:text-white">{SYSTEM_HEALTH.storage}%</div>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div 
                className={`h-full rounded-full ${getMetricColor(SYSTEM_HEALTH.storage, 'storage')}`}
                style={{ width: `${SYSTEM_HEALTH.storage}%` }}
              />
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Uptime</div>
              <div className="text-lg font-bold text-gray-900 dark:text-white">{SYSTEM_HEALTH.uptime}%</div>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div 
                className="h-full rounded-full bg-green-500"
                style={{ width: `${SYSTEM_HEALTH.uptime}%` }}
              />
            </div>
          </div>
        </div>

        {/* Additional Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{SYSTEM_HEALTH.activeSessions}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Active Sessions</div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                <Database className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {SYSTEM_HEALTH.lastBackup.toLocaleDateString()}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Last Backup</div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                <Server className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">24/7</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Monitoring Active</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 2. User Management Component
const UserManagement: React.FC = () => {
  const [users, setUsers] = useState(USERS);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [showAddUserModal, setShowAddUserModal] = useState(false);

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const getRoleColor = (role: User['role']) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
      case 'teacher': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'student': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'parent': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
    }
  };

  const getStatusColor = (status: User['status']) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'inactive': return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
      case 'suspended': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    }
  };

  const toggleUserSelection = (userId: string) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const toggleAllSelection = () => {
    if (selectedUsers.length === filteredUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(filteredUsers.map(user => user.id));
    }
  };

  const handleBulkAction = (action: 'activate' | 'suspend' | 'delete') => {
    if (selectedUsers.length === 0) return;
    
    if (window.confirm(`Are you sure you want to ${action} ${selectedUsers.length} user(s)?`)) {
      setUsers(users.map(user => 
        selectedUsers.includes(user.id) 
          ? { ...user, status: action === 'activate' ? 'active' : action === 'suspend' ? 'suspended' : user.status }
          : user
      ));
      if (action === 'delete') {
        setUsers(users.filter(user => !selectedUsers.includes(user.id)));
      }
      setSelectedUsers([]);
    }
  };

  return (
    <>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">User Management</h3>
              <p className="text-gray-600 dark:text-gray-400">Manage platform users and permissions</p>
            </div>
            <button 
              onClick={() => setShowAddUserModal(true)}
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg flex items-center gap-2 hover:opacity-90"
            >
              <Plus className="w-4 h-4" />
              Add User
            </button>
          </div>

          {/* Bulk Actions */}
          {selectedUsers.length > 0 && (
            <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                    <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      {selectedUsers.length} user(s) selected
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Apply bulk actions to selected users
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleBulkAction('activate')}
                    className="px-4 py-2 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600"
                  >
                    Activate
                  </button>
                  <button 
                    onClick={() => handleBulkAction('suspend')}
                    className="px-4 py-2 bg-yellow-500 text-white text-sm rounded-lg hover:bg-yellow-600"
                  >
                    Suspend
                  </button>
                  <button 
                    onClick={() => handleBulkAction('delete')}
                    className="px-4 py-2 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search users by name or email..."
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div>
              <select
                className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="all">All Roles</option>
                <option value="admin">Admin</option>
                <option value="teacher">Teacher</option>
                <option value="student">Student</option>
                <option value="parent">Parent</option>
              </select>
            </div>
            <div>
              <select
                className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          </div>

          {/* Users Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th className="py-3 px-4 text-left">
                    <input
                      type="checkbox"
                      checked={selectedUsers.length === filteredUsers.length && filteredUsers.length > 0}
                      onChange={toggleAllSelection}
                      className="rounded border-gray-300 dark:border-gray-600"
                    />
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">User</th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Role</th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Last Login</th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-900/50">
                    <td className="py-4 px-4">
                      <input
                        type="checkbox"
                        checked={selectedUsers.includes(user.id)}
                        onChange={() => toggleUserSelection(user.id)}
                        className="rounded border-gray-300 dark:border-gray-600"
                      />
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold mr-3">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">{user.name}</div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                        {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(user.status)}`}>
                        {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {user.lastLogin.toLocaleDateString()}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {user.lastLogin.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex gap-2">
                        <button className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-gray-600 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-900/30 rounded-lg">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add User Modal */}
      {showAddUserModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Add New User</h3>
                <button 
                  onClick={() => setShowAddUserModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Full Name</label>
                  <input type="text" className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
                  <input type="email" className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Role</label>
                  <select className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg">
                    <option value="student">Student</option>
                    <option value="teacher">Teacher</option>
                    <option value="parent">Parent</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Institution</label>
                  <select className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg">
                    {INSTITUTIONS.map(inst => (
                      <option key={inst.id} value={inst.id}>{inst.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Permissions</label>
                <div className="space-y-2">
                  {[
                    { id: 'content_create', label: 'Create Content' },
                    { id: 'content_edit', label: 'Edit Content' },
                    { id: 'user_manage', label: 'Manage Users' },
                    { id: 'analytics_view', label: 'View Analytics' },
                  ].map(perm => (
                    <div key={perm.id} className="flex items-center">
                      <input type="checkbox" id={perm.id} className="rounded border-gray-300 dark:border-gray-600" />
                      <label htmlFor={perm.id} className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                        {perm.label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-8">
                <button 
                  onClick={() => setShowAddUserModal(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg hover:opacity-90">
                  Create User
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// 3. Institution Management Component
// Updated Institution Management Component
const InstitutionManagement: React.FC = () => {
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInstitution, setSelectedInstitution] = useState<any | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [expandedView, setExpandedView] = useState<string | null>(null);

  // Fetch approved institutions from MongoDB
  useEffect(() => {
    fetchInstitutions();
  }, []);

  const fetchInstitutions = async () => {
    try {
      setLoading(true);
      console.log('📡 Fetching approved institutions...');
      
      const response = await fetch('https://smartedubackend-1.onrender.com/api/admin/institutions/approved', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('📊 Approved institutions data:', data);
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch institutions');
      }

      if (!data.data || !Array.isArray(data.data)) {
        throw new Error('Invalid data format received from server');
      }

      setInstitutions(data.data);
    } catch (error: any) {
      console.error('❌ Error fetching institutions:', error);
      alert(`Failed to load institutions: ${error.message}`);
      setInstitutions([]);
    } finally {
      setLoading(false);
    }
  };

  // Filter institutions based on search
  const filteredInstitutions = institutions.filter(institution => {
    const searchLower = searchTerm.toLowerCase();
    return (
      institution.school_name.toLowerCase().includes(searchLower) ||
      institution.principal_name.toLowerCase().includes(searchLower) ||
      institution.email.toLowerCase().includes(searchLower) ||
      institution.city.toLowerCase().includes(searchLower) ||
      institution.country.toLowerCase().includes(searchLower)
    );
  });

  // Helper functions for UI
  const getPlanColor = (plan: string) => {
    switch (plan) {
      case 'enterprise': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
      case 'pro': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'basic': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive 
      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
      : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
  };

  const handleViewDetails = (institution: any) => {
    setSelectedInstitution(institution);
    setShowDetailsModal(true);
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    if (!window.confirm(`Are you sure you want to ${currentStatus ? 'deactivate' : 'activate'} this institution?`)) {
      return;
    }

    try {
      const response = await fetch(`https://smartedubackend-1.onrender.com/api/admin/institutions/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          is_active: !currentStatus
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update status');
      }

      // Update local state
      setInstitutions(institutions.map(inst => 
        inst._id === id ? { ...inst, is_active: !currentStatus } : inst
      ));
      
      alert(`Institution ${!currentStatus ? 'activated' : 'deactivated'} successfully!`);
    } catch (error: any) {
      console.error('Error updating status:', error);
      alert(`Error: ${error.message || 'Please try again.'}`);
    }
  };

  

  return (
    <>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Institution Management</h3>
              <p className="text-gray-600 dark:text-gray-400">Manage approved schools and institutions</p>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={fetchInstitutions}
                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg flex items-center gap-2 hover:opacity-90"
                disabled={loading}
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>

          {/* Search */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="md:col-span-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search institutions by name, principal, email, city..."
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div>
              <select
                className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onChange={(e) => {
                  if (e.target.value === 'all') {
                    setSearchTerm('');
                  } else {
                    setSearchTerm(e.target.value);
                  }
                }}
              >
                <option value="all">All Types</option>
                <option value="Public School">Public School</option>
                <option value="Private School">Private School</option>
                <option value="College">College</option>
                <option value="University">University</option>
                <option value="Organization">Organization</option>
              </select>
            </div>
          </div>

          {/* Loading State */}
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <div className="text-lg font-medium text-gray-900 dark:text-white">Loading institutions...</div>
            </div>
          ) : (
            <>
              {/* Institutions List */}
              <div className="space-y-4 mb-8">
                {filteredInstitutions.length === 0 ? (
                  <div className="text-center py-12">
                    <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <div className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                      {searchTerm ? 'No matching institutions found' : 'No institutions found'}
                    </div>
                    <div className="text-gray-600 dark:text-gray-400">
                      {searchTerm ? 'Try different search terms' : 'Approved institutions will appear here'}
                    </div>
                  </div>
                ) : (
                  filteredInstitutions.map((institution) => (
                    <div key={institution._id} className="bg-gray-50 dark:bg-gray-900 rounded-lg p-5 border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700 transition-colors">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="p-3 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500">
                              <BookOpen className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-lg text-gray-900 dark:text-white">
                                {institution.school_name}
                              </h4>
                              <div className="flex items-center gap-2 mt-1">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPlanColor(institution.accepted_plan)}`}>
                                  {institution.accepted_plan?.toUpperCase() || 'BASIC'}
                                </span>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(institution.is_active)}`}>
                                  {institution.is_active ? 'Active' : 'Inactive'}
                                </span>
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                  Approved: {new Date(institution.approved_at?.$date || institution.created_at?.$date).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                            <div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">Principal</div>
                              <div className="font-medium text-gray-900 dark:text-white">{institution.principal_name}</div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">Contact</div>
                              <div className="font-medium text-gray-900 dark:text-white">{institution.email}</div>
                              <div className="text-sm text-gray-600 dark:text-gray-400">{institution.phone}</div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">Location</div>
                              <div className="font-medium text-gray-900 dark:text-white">{institution.city}, {institution.country}</div>
                            </div>
                          </div>

                          {/* Additional Info - Collapsible */}
                          <div className="mt-4">
                            <button
                              onClick={() => setExpandedView(expandedView === institution._id ? null : institution._id)}
                              className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 flex items-center gap-1"
                            >
                              {expandedView === institution._id ? 'Show Less' : 'Show More Details'}
                              {expandedView === institution._id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </button>

                            {expandedView === institution._id && (
                              <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 space-y-3">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <div className="text-sm text-gray-500 dark:text-gray-400">School Type</div>
                                    <div className="font-medium text-gray-900 dark:text-white">{institution.school_type}</div>
                                  </div>
                                  <div>
                                    <div className="text-sm text-gray-500 dark:text-gray-400">Student Count</div>
                                    <div className="font-medium text-gray-900 dark:text-white">{institution.student_count}</div>
                                  </div>
                                </div>
                                {institution.website && (
                                  <div>
                                    <div className="text-sm text-gray-500 dark:text-gray-400">Website</div>
                                    <a 
                                      href={institution.website.startsWith('http') ? institution.website : `https://${institution.website}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
                                    >
                                      {institution.website}
                                    </a>
                                  </div>
                                )}
                                {institution.admin_notes && (
                                  <div>
                                    <div className="text-sm text-gray-500 dark:text-gray-400">Admin Notes</div>
                                    <div className="font-medium text-gray-900 dark:text-white">{institution.admin_notes}</div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col gap-2 ml-4">
                          <button 
                            onClick={() => handleViewDetails(institution)}
                            className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg flex items-center gap-2 justify-center hover:opacity-90"
                          >
                            <Eye className="w-4 h-4" />
                            View
                          </button>
                          <button 
                            onClick={() => handleToggleStatus(institution._id, institution.is_active)}
                            className={`px-4 py-2 rounded-lg text-white flex items-center gap-2 justify-center ${
                              institution.is_active
                                ? 'bg-gradient-to-r from-red-500 to-orange-500'
                                : 'bg-gradient-to-r from-green-500 to-emerald-500'
                            } hover:opacity-90`}
                          >
                            {institution.is_active ? (
                              <>
                                <Lock className="w-4 h-4" />
                                Deactivate
                              </>
                            ) : (
                              <>
                                <Unlock className="w-4 h-4" />
                                Activate
                              </>
                            )}
                          </button>
                          
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Stats */}
              <div className="pt-8 border-t border-gray-200 dark:border-gray-700">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-4">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                      {institutions.length}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Institutions</div>
                  </div>
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg p-4">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                      {institutions.filter(i => i.is_active).length}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Active</div>
                  </div>
                  <div className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-lg p-4">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                      {institutions.filter(i => i.accepted_plan === 'pro').length}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Pro Plan</div>
                  </div>
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-4">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                      {institutions.filter(i => i.accepted_plan === 'enterprise').length}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Enterprise</div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Institution Details Modal */}
      {showDetailsModal && selectedInstitution && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {selectedInstitution.school_name}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">
                    Institution Details
                  </p>
                </div>
                <button 
                  onClick={() => {
                    setShowDetailsModal(false);
                    setSelectedInstitution(null);
                  }}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <XCircle className="w-6 h-6 text-gray-500 dark:text-gray-400" />
                </button>
              </div>
            </div>
            
            {/* Modal Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Column - Basic Information */}
                <div className="space-y-6">
                  {/* Basic Info Card */}
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5">
                    <h4 className="font-semibold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <BookOpen className="w-5 h-5" />
                      Basic Information
                    </h4>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">School Type</div>
                          <div className="font-medium text-gray-900 dark:text-white">{selectedInstitution.school_type}</div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">Student Count</div>
                          <div className="font-medium text-gray-900 dark:text-white">{selectedInstitution.student_count}</div>
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">Plan</div>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPlanColor(selectedInstitution.accepted_plan)}`}>
                          {selectedInstitution.accepted_plan?.toUpperCase() || 'BASIC'}
                        </span>
                      </div>
                      {selectedInstitution.website && (
                        <div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">Website</div>
                          <a 
                            href={selectedInstitution.website.startsWith('http') ? selectedInstitution.website : `https://${selectedInstitution.website}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            {selectedInstitution.website}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5">
                    <h4 className="font-semibold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Contact Information
                    </h4>
                    <div className="space-y-4">
                      <div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">Principal</div>
                        <div className="font-medium text-gray-900 dark:text-white">{selectedInstitution.principal_name}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">Email</div>
                        <div className="font-medium text-gray-900 dark:text-white">{selectedInstitution.email}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">Phone</div>
                        <div className="font-medium text-gray-900 dark:text-white">{selectedInstitution.phone}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">Preferred Contact</div>
                        <div className="font-medium text-gray-900 dark:text-white capitalize">{selectedInstitution.preferred_contact}</div>
                      </div>
                    </div>
                  </div>

                  {/* Timeline & Interests */}
                  {(selectedInstitution.timeline || selectedInstitution.interests) && (
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5">
                      <h4 className="font-semibold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        Additional Information
                      </h4>
                      <div className="space-y-4">
                        {selectedInstitution.timeline && (
                          <div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">Implementation Timeline</div>
                            <div className="font-medium text-gray-900 dark:text-white">{selectedInstitution.timeline.replace('_', ' ')}</div>
                          </div>
                        )}
                        {selectedInstitution.interests && selectedInstitution.interests.length > 0 && (
                          <div>
                            <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">Areas of Interest</div>
                            <div className="flex flex-wrap gap-2">
                              {selectedInstitution.interests.map((interest: string, index: number) => (
                                <span 
                                  key={index}
                                  className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 rounded-full text-sm"
                                >
                                  {interest}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column - Location & Administrative Info */}
                <div className="space-y-6">
                  {/* Location Information */}
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5">
                    <h4 className="font-semibold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <MapPin className="w-5 h-5" />
                      Location Details
                    </h4>
                    <div className="space-y-4">
                      <div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">Address</div>
                        <div className="font-medium text-gray-900 dark:text-white">{selectedInstitution.address}</div>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">City</div>
                          <div className="font-medium text-gray-900 dark:text-white">{selectedInstitution.city}</div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">State</div>
                          <div className="font-medium text-gray-900 dark:text-white">{selectedInstitution.state}</div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">Country</div>
                          <div className="font-medium text-gray-900 dark:text-white">{selectedInstitution.country}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Administrative Information */}
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5">
                    <h4 className="font-semibold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <Shield className="w-5 h-5" />
                      Administrative Details
                    </h4>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">Status</div>
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedInstitution.is_active)}`}>
                            {selectedInstitution.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">Approved Date</div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {new Date(selectedInstitution.approved_at?.$date || selectedInstitution.created_at?.$date).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      
                      {selectedInstitution.initial_password && (
                        <div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">Initial Password</div>
                          <div className="font-mono font-medium text-gray-900 dark:text-white bg-gray-100 dark:bg-gray-800 p-2 rounded">
                            {selectedInstitution.initial_password}
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            This password was sent to the institution upon approval
                          </p>
                        </div>
                      )}

                      {selectedInstitution.admin_notes && (
                        <div>
                          <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">Admin Notes</div>
                          <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                              {selectedInstitution.admin_notes}
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">Created At</div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {new Date(selectedInstitution.created_at?.$date).toLocaleDateString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">Last Updated</div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {new Date(selectedInstitution.updated_at?.$date).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Message */}
                  {selectedInstitution.message && (
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5">
                      <h4 className="font-semibold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <MessageSquare className="w-5 h-5" />
                        Original Message
                      </h4>
                      <div className="p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
                        <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                          {selectedInstitution.message}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(selectedInstitution, null, 2));
                    alert('Institution data copied to clipboard!');
                  }}
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center gap-2"
                >
                  <Copy className="w-4 h-4" />
                  Copy Details
                </button>
                <div className="flex gap-3">
                  
                  <button
                    onClick={() => {
                      setShowDetailsModal(false);
                      setSelectedInstitution(null);
                    }}
                    className="px-6 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg hover:opacity-90"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// 4. Platform Analytics Component
const PlatformAnalytics: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');

  const analyticsData = {
    studentEngagement: [85, 88, 82, 90, 87, 89, 91, 93, 90, 88, 92, 95],
    teacherActivity: [78, 82, 80, 85, 83, 87, 89, 88, 86, 84, 87, 90],
    courseCompletion: [65, 68, 72, 70, 75, 78, 80, 82, 85, 83, 87, 90],
    retentionRate: [88, 87, 89, 90, 91, 92, 93, 94, 93, 92, 94, 95],
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Platform Analytics</h3>
            <p className="text-gray-600 dark:text-gray-400">High-level platform performance metrics</p>
          </div>
          <div className="flex gap-2">
            {(['7d', '30d', '90d', '1y'] as const).map(range => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  timeRange === range
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>

        {/* Analytics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-sm font-medium text-green-600 dark:text-green-400">+12%</div>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">12,450</div>
            <div className="text-gray-600 dark:text-gray-400">Daily Active Users</div>
          </div>

          <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/30">
                <BookOpen className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div className="text-sm font-medium text-green-600 dark:text-green-400">+8%</div>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">342</div>
            <div className="text-gray-600 dark:text-gray-400">Active Courses</div>
          </div>

          <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                <BarChart3 className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="text-sm font-medium text-green-600 dark:text-green-400">+15%</div>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">78.5%</div>
            <div className="text-gray-600 dark:text-gray-400">Avg. Completion Rate</div>
          </div>

          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-yellow-100 dark:bg-yellow-900/30">
                <Users className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div className="text-sm font-medium text-red-600 dark:text-red-400">-2%</div>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">4.2%</div>
            <div className="text-gray-600 dark:text-gray-400">Churn Rate</div>
          </div>
        </div>

        {/* Charts Placeholder */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5">
            <h4 className="font-medium text-gray-900 dark:text-white mb-4">Engagement Trends</h4>
            <div className="h-48 flex items-center justify-center text-gray-400 dark:text-gray-600">
              <BarChart3 className="w-12 h-12" />
              <div className="ml-4">
                <div className="font-medium">Chart Visualization</div>
                <div className="text-sm">Student & Teacher Engagement</div>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5">
            <h4 className="font-medium text-gray-900 dark:text-white mb-4">Course Effectiveness</h4>
            <div className="h-48 flex items-center justify-center text-gray-400 dark:text-gray-600">
              <PieChart className="w-12 h-12" />
              <div className="ml-4">
                <div className="font-medium">Chart Visualization</div>
                <div className="text-sm">Completion vs Engagement</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 5. AI Monitoring Component
const AIMonitoring: React.FC = () => {
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const getBiasScoreColor = (score: number) => {
    if (score >= 95) return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    if (score >= 90) return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
    return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">AI System Monitoring</h3>
            <p className="text-gray-600 dark:text-gray-400">Monitor AI model performance and fairness</p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-full">
            <Cpu className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span className="font-semibold text-indigo-600 dark:text-indigo-400">Real-time</span>
          </div>
        </div>

        {/* AI Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                <Target className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-sm font-medium text-green-600 dark:text-green-400">+2.5%</div>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{AI_ANALYTICS.modelAccuracy}%</div>
            <div className="text-gray-600 dark:text-gray-400">Model Accuracy</div>
          </div>

          <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/30">
                <Zap className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div className="text-sm font-medium text-green-600 dark:text-green-400">+4.7%</div>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{AI_ANALYTICS.recommendationSuccess}%</div>
            <div className="text-gray-600 dark:text-gray-400">Recommendation Success</div>
          </div>

          <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                <Shield className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div className={`text-sm font-medium ${AI_ANALYTICS.biasScore >= 95 ? 'text-green-600 dark:text-green-400' : 'text-yellow-600 dark:text-yellow-400'}`}>
                {AI_ANALYTICS.biasScore >= 95 ? 'Excellent' : 'Good'}
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{AI_ANALYTICS.biasScore}%</div>
            <div className="text-gray-600 dark:text-gray-400">Fairness Score</div>
          </div>
        </div>

        {/* AI Transparency Sections */}
        <div className="space-y-4">
          <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
            <button
              onClick={() => setExpandedSection(expandedSection === 'impact' ? null : 'impact')}
              className="w-full p-4 bg-gray-50 dark:bg-gray-900 flex justify-between items-center hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <div className="flex items-center gap-3">
                <Lightbulb className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span className="font-medium text-gray-900 dark:text-white">How AI Decisions Impact Learning</span>
              </div>
              {expandedSection === 'impact' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
            {expandedSection === 'impact' && (
              <div className="p-4 bg-white dark:bg-gray-800">
                <div className="prose dark:prose-invert max-w-none">
                  <p className="text-gray-700 dark:text-gray-300">
                    Our AI system analyzes learning patterns to create personalized education paths. 
                    Key impact areas:
                  </p>
                  <ul className="mt-2 space-y-2 text-gray-700 dark:text-gray-300">
                    <li>• <strong>Personalized Difficulty:</strong> Adjusts content difficulty based on student performance</li>
                    <li>• <strong>Learning Path Optimization:</strong> Recommends next topics based on mastery</li>
                    <li>• <strong>Early Intervention:</strong> Identifies at-risk students before they fall behind</li>
                    <li>• <strong>Resource Allocation:</strong> Suggests additional materials where needed</li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
            <button
              onClick={() => setExpandedSection(expandedSection === 'bias' ? null : 'bias')}
              className="w-full p-4 bg-gray-50 dark:bg-gray-900 flex justify-between items-center hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-green-600 dark:text-green-400" />
                <span className="font-medium text-gray-900 dark:text-white">Bias & Fairness Indicators</span>
              </div>
              {expandedSection === 'bias' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
            {expandedSection === 'bias' && (
              <div className="p-4 bg-white dark:bg-gray-800">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700 dark:text-gray-300">Gender Fairness</span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getBiasScoreColor(98)}`}>
                      98% Fair
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700 dark:text-gray-300">Regional Equity</span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getBiasScoreColor(95)}`}>
                      95% Fair
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700 dark:text-gray-300">Accessibility Score</span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getBiasScoreColor(96)}`}>
                      96% Fair
                    </span>
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                    Last audit: {new Date().toLocaleDateString()} • Next audit: {new Date(Date.now() + 30 * 86400000).toLocaleDateString()}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// 6. Security & Compliance Component
const SecurityCompliance: React.FC = () => {
  const [showLogs, setShowLogs] = useState(false);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Security & Compliance</h3>
            <p className="text-gray-600 dark:text-gray-400">Access logs and security monitoring</p>
          </div>
          <button className="px-4 py-2 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-lg flex items-center gap-2 hover:opacity-90">
            <Download className="w-4 h-4" />
            Export Audit Log
          </button>
        </div>

        {/* Security Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg p-4">
            <div className="text-2xl font-bold text-gray-900 dark:text-white mb-2">24,890</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Successful Logins (24h)</div>
          </div>
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-lg p-4">
            <div className="text-2xl font-bold text-gray-900 dark:text-white mb-2">124</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Failed Attempts (24h)</div>
          </div>
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-4">
            <div className="text-2xl font-bold text-gray-900 dark:text-white mb-2">0</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Security Incidents</div>
          </div>
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-4">
            <div className="text-2xl font-bold text-gray-900 dark:text-white mb-2">100%</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Compliance Status</div>
          </div>
        </div>

        {/* Recent Security Logs */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-medium text-gray-900 dark:text-white">Recent Security Logs</h4>
            <button
              onClick={() => setShowLogs(!showLogs)}
              className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
            >
              {showLogs ? 'Show Less' : 'Show All'}
            </button>
          </div>

          <div className="space-y-3">
            {(showLogs ? SECURITY_LOGS : SECURITY_LOGS.slice(0, 3)).map((log) => (
              <div key={log.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${log.status === 'success' ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
                    {log.status === 'success' ? 
                      <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" /> :
                      <XCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                    }
                  </div>
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">{log.userName}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {log.action.replace('_', ' ')} • {log.ipAddress}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-900 dark:text-white">
                    {log.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {log.timestamp.toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Compliance Settings */}
        <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
          <h4 className="font-medium text-gray-900 dark:text-white mb-4">Compliance Settings</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">GDPR Compliance</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">EU data protection</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 rounded-full text-sm">
                    Enabled
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">FERPA Compliance</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Student privacy (US)</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 rounded-full text-sm">
                    Enabled
                  </span>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">Data Encryption</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">At rest & in transit</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 rounded-full text-sm">
                    AES-256
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">Audit Logging</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">All actions logged</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 rounded-full text-sm">
                    90 days
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 7. System Settings Component
const SystemSettings: React.FC = () => {
  const [settings, setSettings] = useState({
    maintenanceMode: false,
    registrationEnabled: true,
    emailNotifications: true,
    autoBackup: true,
    backupFrequency: 'daily' as 'hourly' | 'daily' | 'weekly',
    defaultLanguage: 'en',
    timezone: 'UTC',
  });

  const [showConfirmDialog, setShowConfirmDialog] = useState<{
    show: boolean;
    title: string;
    message: string;
    action: () => void;
  }>({
    show: false,
    title: '',
    message: '',
    action: () => {},
  });

  const confirmAction = (title: string, message: string, action: () => void) => {
    setShowConfirmDialog({
      show: true,
      title,
      message,
      action,
    });
  };

  const handleMaintenanceToggle = () => {
    if (!settings.maintenanceMode) {
      confirmAction(
        'Enable Maintenance Mode',
        'This will temporarily disable platform access for all users except administrators. Are you sure?',
        () => setSettings({...settings, maintenanceMode: true})
      );
    } else {
      setSettings({...settings, maintenanceMode: false});
    }
  };

  return (
    <>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">System Settings</h3>
              <p className="text-gray-600 dark:text-gray-400">Platform configuration and preferences</p>
            </div>
            <button className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg flex items-center gap-2 hover:opacity-90">
              <Download className="w-4 h-4" />
              Export Config
            </button>
          </div>

          {/* Feature Toggles */}
          <div className="space-y-6">
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-4">Feature Management</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">Maintenance Mode</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Disable platform access</div>
                  </div>
                  <button
                    onClick={handleMaintenanceToggle}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                      settings.maintenanceMode ? 'bg-red-500' : 'bg-gray-300 dark:bg-gray-700'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      settings.maintenanceMode ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">User Registration</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Allow new user signups</div>
                  </div>
                  <button
                    onClick={() => setSettings({...settings, registrationEnabled: !settings.registrationEnabled})}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                      settings.registrationEnabled ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-700'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      settings.registrationEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">Email Notifications</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Send system emails</div>
                  </div>
                  <button
                    onClick={() => setSettings({...settings, emailNotifications: !settings.emailNotifications})}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                      settings.emailNotifications ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-700'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      settings.emailNotifications ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">Auto Backup</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Automatic system backups</div>
                  </div>
                  <button
                    onClick={() => setSettings({...settings, autoBackup: !settings.autoBackup})}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                      settings.autoBackup ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-700'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      settings.autoBackup ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>
              </div>
            </div>

            {/* Backup Settings */}
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-4">Backup Configuration</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Backup Frequency
                  </label>
                  <select
                    className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg"
                    value={settings.backupFrequency}
                    onChange={(e) => setSettings({...settings, backupFrequency: e.target.value as any})}
                  >
                    <option value="hourly">Every Hour</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                  </select>
                </div>

                <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Timezone
                  </label>
                  <select
                    className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg"
                    value={settings.timezone}
                    onChange={(e) => setSettings({...settings, timezone: e.target.value})}
                  >
                    <option value="UTC">UTC</option>
                    <option value="EST">Eastern Time</option>
                    <option value="PST">Pacific Time</option>
                    <option value="CET">Central European</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Localization */}
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-4">Localization</h4>
              <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Default Language
                </label>
                <select
                  className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg"
                  value={settings.defaultLanguage}
                  onChange={(e) => setSettings({...settings, defaultLanguage: e.target.value})}
                >
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                  <option value="de">German</option>
                  <option value="zh">Chinese</option>
                </select>
              </div>
            </div>

            {/* System Actions */}
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-4">System Actions</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button 
                  onClick={() => confirmAction(
                    'Clear Cache',
                    'This will clear all cached data. Users may experience slower performance temporarily. Continue?',
                    () => alert('Cache cleared')
                  )}
                  className="px-4 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center gap-2 justify-center"
                >
                  <RefreshCw className="w-4 h-4" />
                  Clear Cache
                </button>
                <button 
                  onClick={() => confirmAction(
                    'Run Backup',
                    'This will create a manual backup of all system data. Continue?',
                    () => alert('Backup started')
                  )}
                  className="px-4 py-3 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 flex items-center gap-2 justify-center"
                >
                  <Database className="w-4 h-4" />
                  Run Backup
                </button>
                <button 
                  onClick={() => confirmAction(
                    'Reset System',
                    'WARNING: This will reset all system settings to defaults. This action cannot be undone. Continue?',
                    () => alert('System reset')
                  )}
                  className="px-4 py-3 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 flex items-center gap-2 justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                  Reset System
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      {showConfirmDialog.show && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">{showConfirmDialog.title}</h3>
            </div>
            
            <div className="p-6">
              <p className="text-gray-700 dark:text-gray-300 mb-6">{showConfirmDialog.message}</p>
              
              <div className="flex justify-end gap-3">
                <button 
                  onClick={() => setShowConfirmDialog({...showConfirmDialog, show: false})}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    showConfirmDialog.action();
                    setShowConfirmDialog({...showConfirmDialog, show: false});
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-lg hover:opacity-90"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// 8. Institution Requests Component (Updated)
const InstitutionRequests: React.FC = () => {
  const [requests, setRequests] = useState<InstitutionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewNotes, setReviewNotes] = useState('');
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [acceptedPlan, setAcceptedPlan] = useState('basic');
  const [rejectionReason, setRejectionReason] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);
  const [selectedViewRequest, setSelectedViewRequest] = useState<InstitutionRequest | null>(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [emailConfig, setEmailConfig] = useState<{
    from: string;
    subject: string;
    message: string;
  }>({
    from: 'admin@intellilearn.com',
    subject: '',
    message: ''
  });
useEffect(() => {
  fetchRequests();
}, []);
  // Fetch requests from MongoDB
  // Update the fetchRequests function:
  const handleViewRequest = (request: InstitutionRequest) => {
  setSelectedViewRequest(request);
  setShowViewModal(true);
};
const fetchRequests = async () => {
  try {
    setLoading(true);
    console.log('📡 Fetching pending requests...');
    
    const response = await fetch('https://smartedubackend-1.onrender.com/api/admin/school-contacts/pending', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    console.log('📥 Response status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Server error response:', errorText);
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
    }

    const data = await response.json();
    console.log('📊 Data received:', data);
    
    if (!data.success) {
      console.error('❌ API error:', data);
      throw new Error(data.error || 'Failed to fetch requests');
    }

    if (!data.data || !Array.isArray(data.data)) {
      console.error('❌ Invalid data format:', data);
      throw new Error('Invalid data format received from server');
    }

    const transformedRequests: InstitutionRequest[] = data.data.map((contact: any) => ({
      id: contact._id || contact.id,
      school_name: contact.school_name || '',
      principal_name: contact.principal_name || '',
      email: contact.email || '',
      phone: contact.phone || '',
      school_type: contact.school_type || '',
      student_count: contact.student_count || '',
      address: contact.address || '',
      city: contact.city || '',
      state: contact.state || '',
      country: contact.country || '',
      website: contact.website || '',
      message: contact.message || '',
      preferred_contact: contact.preferred_contact || 'email',
      timeline: contact.timeline || '',
      grades: contact.grades || [],
      interests: contact.interests || [],
      is_approved: contact.is_approved || false,
      submittedBy: contact.principal_name || '',
      submittedDate: new Date(contact.created_at || Date.now()),
      details: contact.message || `New institution registration for ${contact.school_name}`,
      admin_notes: contact.admin_notes,
      priority_level: contact.priority_level || 'normal',
      review_notes: contact.review_notes,
      admin_assigned_to: contact.admin_assigned_to,
      demo_date: contact.demo_date ? new Date(contact.demo_date) : undefined,
      follow_up_date: contact.follow_up_date ? new Date(contact.follow_up_date) : undefined,
      accepted_plan: contact.accepted_plan,
      rejection_reason: contact.rejection_reason,
      created_at: new Date(contact.created_at || Date.now())
    }));

    console.log(`✅ Transformed ${transformedRequests.length} requests`);
    setRequests(transformedRequests);
  } catch (error: any) {
    console.error('❌ Error fetching requests:', error);
    alert(`Failed to load requests: ${error.message}`);
    setRequests([]);
  } finally {
    setLoading(false);
  }
};
// Update the approve function:
const handleApproveRequest = async () => {
  if (!selectedRequest) return;

  try {
    setLoading(true);
    const request = requests.find(r => r.id === selectedRequest);
    if (!request) return;

    const response = await fetch(`https://smartedubackend-1.onrender.com/api/admin/school-contacts/${selectedRequest}/approve`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        accepted_plan: acceptedPlan,
        admin_notes: `Approved by admin on ${new Date().toLocaleString()}`
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to approve request');
    }

    const result = await response.json();
    
    if (result.email_sent) {
      alert(`✅ Institution approved successfully!\n\nAn email with login credentials has been sent to ${request.email}`);
    } else {
      alert(`⚠️ Institution approved but email failed to send.\n\nPlease contact ${request.email} manually with the credentials.`);
      if (result.manual_password) {
        alert(`Manual password: ${result.manual_password}`);
      }
    }

    // Refresh the list
    await fetchRequests();

    setShowApprovalModal(false);
    setSelectedRequest(null);
    setAcceptedPlan('basic');

  } catch (error: any) {
    console.error('Error approving request:', error);
    alert(`Error: ${error.message || 'Please try again.'}`);
  } finally {
    setLoading(false);
  }
};

  const filteredRequests = requests.filter(request => {
    const searchLower = searchTerm.toLowerCase();
    return (
      request.school_name.toLowerCase().includes(searchLower) ||
      request.principal_name.toLowerCase().includes(searchLower) ||
      request.email.toLowerCase().includes(searchLower) ||
      request.city.toLowerCase().includes(searchLower) ||
      request.country.toLowerCase().includes(searchLower)
    );
  });

  const handleExportRequests = () => {
    if (!requests.length) {
      alert('No requests to export');
      return;
    }

    const headers = [
      'School Name',
      'Principal Name',
      'Email',
      'Phone',
      'City',
      'State',
      'Country',
      'Priority',
      'Submitted Date',
      'School Type',
      'Student Count'
    ];

    const rows = requests.map((r) => [
      r.school_name,
      r.principal_name,
      r.email,
      r.phone,
      r.city,
      r.state,
      r.country,
      r.priority_level,
      r.submittedDate.toLocaleDateString(),
      r.school_type,
      r.student_count
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(v => `"${v ?? ''}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `institution_requests_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Send email using Flask backend
  const sendEmail = async (toEmail: string, subject: string, message: string) => {
    try {
      setSendingEmail(true);
      
      const response = await fetch('https://smartedubackend-1.onrender.com/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to_email: toEmail,
          subject: subject,
          message: message,
          from_email: emailConfig.from
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to send email');
      }

      return result.success;
    } catch (error: any) {
      console.error('Email sending error:', error);
      return false;
    } finally {
      setSendingEmail(false);
    }
  };


  // Handle reject request
 const handleRejectRequest = async () => {
  if (!selectedRequest || !rejectionReason.trim()) return;

  try {
    setLoading(true);
    
    const request = requests.find(r => r.id === selectedRequest);
    if (!request) return;

    // Update in MongoDB
    const response = await fetch(`https://smartedubackend-1.onrender.com/api/admin/school-contacts/${selectedRequest}/reject`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        rejection_reason: rejectionReason,
        admin_notes: `Rejected on ${new Date().toLocaleDateString()}: ${rejectionReason}`,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to reject request');
    }

    const result = await response.json();
    
    if (result.email_sent) {
      alert('✅ Institution rejected successfully! Rejection email sent.');
    } else {
      alert('⚠️ Institution rejected but email failed to send. Please contact the institution manually.');
    }

    // Refresh the list
    await fetchRequests();

    setShowRejectionModal(false);
    setSelectedRequest(null);
    setRejectionReason('');

  } catch (error: any) {
    console.error('Error rejecting request:', error);
    alert(`Error: ${error.message || 'Please try again.'}`);
  } finally {
    setLoading(false);
  }
 };
  // Handle mark for review
  const handleReviewSubmit = async () => {
    if (!selectedRequest || !reviewNotes.trim()) return;

    try {
      setLoading(true);
      
      const request = requests.find(r => r.id === selectedRequest);
      
      // Update in MongoDB
      const response = await fetch(`https://smartedubackend-1.onrender.com/api/school-contacts/${selectedRequest}/review`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          review_notes: reviewNotes,
          admin_notes: `Marked for review on ${new Date().toLocaleDateString()}: ${reviewNotes}`,
          priority_level: 'high',
          status: 'under_review'
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update review status');
      }

      // Send review notification email
      if (request) {
        const emailSubject = `Your IntelliLearn Application is Under Review - ${request.school_name}`;
        const emailMessage = `
Dear ${request.principal_name},

Your application for ${request.school_name} has been received and is currently under review by our admissions team.

**Next Steps:**
1. Our team will review your application within 5-7 business days
2. We may contact you for additional information
3. You will receive a decision via email

**Application Details:**
- Institution: ${request.school_name}
- Contact: ${request.principal_name}
- Email: ${request.email}
- Application Date: ${request.submittedDate.toLocaleDateString()}

**Notes from our team:**
${reviewNotes}

Thank you for your patience.

Best regards,
IntelliLearn Admissions Team
        `;

        await sendEmail(request.email, emailSubject, emailMessage);
      }

      // Refresh the list
      await fetchRequests();

      setShowReviewModal(false);
      setReviewNotes('');
      setSelectedRequest(null);

      alert('Request marked for review successfully. Notification email sent.');

    } catch (error: any) {
      console.error('Error marking for review:', error);
      alert(`Error: ${error.message || 'Please try again.'}`);
    } finally {
      setLoading(false);
    }
  };

  // Helper functions for UI
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
      case 'normal': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };



  return (
    <>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Institution Requests</h3>
              <p className="text-gray-600 dark:text-gray-400">Manage incoming requests from schools and institutions</p>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={handleExportRequests}
                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg flex items-center gap-2 hover:opacity-90"
              >
                <Download className="w-4 h-4" />
                Export Requests
              </button>
            </div>
          </div>

          {/* Search */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by school name, principal, email, city..."
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Requests List */}
          <div className="space-y-4">
            {filteredRequests.length === 0 ? (
              <div className="text-center py-12">
                <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <div className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  {searchTerm ? 'No matching requests found' : 'No pending requests'}
                </div>
                <div className="text-gray-600 dark:text-gray-400">
                  {searchTerm ? 'Try different search terms' : 'All institution requests have been processed'}
                </div>
              </div>
            ) : (
              filteredRequests.map((request) => (
                <div key={request.id} className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700 transition-colors">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-gray-900 dark:text-white">{request.school_name}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(request.priority_level)}`}>
                          {request.priority_level.charAt(0).toUpperCase() + request.priority_level.slice(1)}
                        </span>
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">
                          Pending Approval
                        </span>
                      </div>
                      
                      <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400 mb-3">
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {request.principal_name}
                        </span>
                        <span className="flex items-center gap-1">
                          <Mail className="w-4 h-4" />
                          {request.email}
                        </span>
                        <span className="flex items-center gap-1">
                          <Phone className="w-4 h-4" />
                          {request.phone}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {request.city}, {request.country}
                        </span>
                      </div>

                      {request.details && (
                        <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">{request.details}</p>
                      )}

                      <div className="flex flex-wrap gap-2 text-xs text-gray-500 dark:text-gray-400">
                        <span>Type: {request.school_type}</span>
                        <span>•</span>
                        <span>Students: {request.student_count}</span>
                        <span>•</span>
                        <span>Submitted: {request.submittedDate.toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-2 ml-4">
  <button 
    onClick={() => handleViewRequest(request)}
    className="px-3 py-1.5 bg-gray-500 text-white text-sm rounded-lg hover:bg-gray-600 transition-colors flex items-center gap-1 justify-center"
    title="View full details"
  >
    <Eye className="w-4 h-4" />
    View
  </button>
  <button 
    onClick={() => {
      setSelectedRequest(request.id);
      setShowApprovalModal(true);
    }}
    className="px-3 py-1.5 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600 transition-colors"
    disabled={sendingEmail || loading}
  >
    Approve
  </button>
  <button 
    onClick={() => {
      setSelectedRequest(request.id);
      setShowRejectionModal(true);
    }}
    className="px-3 py-1.5 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 transition-colors"
    disabled={sendingEmail || loading}
  >
    Reject
  </button>
  <button 
    onClick={() => {
      setSelectedRequest(request.id);
      setShowReviewModal(true);
    }}
    className="px-3 py-1.5 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors"
    disabled={sendingEmail || loading}
  >
    Review
  </button>
</div>
                  </div>

                  {request.admin_notes && (
                    <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex items-start gap-2">
                        <MessageSquare className="w-4 h-4 text-gray-400 mt-0.5" />
                        <div className="text-sm">
                          <span className="font-medium text-gray-700 dark:text-gray-300">Admin Notes:</span>
                          <span className="text-gray-600 dark:text-gray-400 ml-2">{request.admin_notes}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Stats */}
          <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-4">
                <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                  {requests.length}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Pending Requests</div>
              </div>
              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-lg p-4">
                <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                  {requests.filter(r => r.priority_level === 'urgent').length}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Urgent Priority</div>
              </div>
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg p-4">
                <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                  {requests.length}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Total Pending</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Mark for Review</h3>
                <button 
                  onClick={() => setShowReviewModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                  disabled={sendingEmail}
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Add Review Notes
                </label>
                <textarea
                  className="w-full h-32 px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Add notes about why this request needs review..."
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  disabled={sendingEmail}
                />
              </div>

              <div className="flex justify-end gap-3">
                <button 
                  onClick={() => setShowReviewModal(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                  disabled={sendingEmail}
                >
                  Cancel
                </button>
                <button 
                  onClick={handleReviewSubmit}
                  disabled={!reviewNotes.trim() || sendingEmail}
                  className={`px-4 py-2 rounded-lg text-white flex items-center gap-2 ${
                    !reviewNotes.trim() || sendingEmail
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-500 to-indigo-500 hover:opacity-90'
                  }`}
                >
                  {sendingEmail ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Sending Email...
                    </>
                  ) : (
                    'Mark for Review'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Approval Modal */}
      {showApprovalModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Approve Institution</h3>
                <button 
                  onClick={() => setShowApprovalModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                  disabled={sendingEmail}
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="mb-6">
                <p className="text-gray-700 dark:text-gray-300 mb-4">
                  Approving this institution will:
                </p>
                <ul className="list-disc pl-5 space-y-2 text-gray-700 dark:text-gray-300">
                  <li>Generate login credentials</li>
                  <li>Mark the request as accepted</li>
                  <li>Update the institution in the database</li>
                </ul>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-4">
                  Note: Credentials will be displayed for you to send manually.
                </p>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Select Plan
                </label>
                <select
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg"
                  value={acceptedPlan}
                  onChange={(e) => setAcceptedPlan(e.target.value)}
                  disabled={sendingEmail}
                >
                  <option value="basic">Basic</option>
                  <option value="pro">Pro</option>
                  <option value="enterprise">Enterprise</option>
                </select>
              </div>

              <div className="flex justify-end gap-3">
                <button 
                  onClick={() => setShowApprovalModal(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                  disabled={sendingEmail}
                >
                  Cancel
                </button>
                <button 
                  onClick={handleApproveRequest}
                  disabled={sendingEmail}
                  className={`px-4 py-2 rounded-lg text-white flex items-center gap-2 ${
                    sendingEmail
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90'
                  }`}
                >
                  {sendingEmail ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Processing...
                    </>
                  ) : (
                    'Approve & Generate Credentials'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {showRejectionModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Reject Institution</h3>
                <button 
                  onClick={() => setShowRejectionModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                  disabled={sendingEmail}
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Reason for Rejection
                </label>
                <textarea
                  className="w-full h-32 px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Please provide a clear reason for rejecting this institution request..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  required
                  disabled={sendingEmail}
                />
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  This reason will be included in the email to the institution.
                </p>
              </div>

              <div className="flex justify-end gap-3">
                <button 
                  onClick={() => setShowRejectionModal(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                  disabled={sendingEmail}
                >
                  Cancel
                </button>
                <button 
                  onClick={handleRejectRequest}
                  disabled={!rejectionReason.trim() || sendingEmail}
                  className={`px-4 py-2 rounded-lg text-white flex items-center gap-2 ${
                    !rejectionReason.trim() || sendingEmail
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-red-500 to-orange-500 hover:opacity-90'
                  }`}
                >
                  {sendingEmail ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Sending Email...
                    </>
                  ) : (
                    'Reject & Send Email'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {showViewModal && selectedViewRequest && (
  <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
    <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
      {/* Modal Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
              {selectedViewRequest.school_name}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Complete Institution Details
            </p>
          </div>
          <button 
            onClick={() => {
              setShowViewModal(false);
              setSelectedViewRequest(null);
            }}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <XCircle className="w-6 h-6 text-gray-500 dark:text-gray-400" />
          </button>
        </div>
      </div>
      
      {/* Modal Content - Scrollable */}
      <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Institution Details */}
          <div className="space-y-6">
            {/* Basic Information Card */}
            <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5">
              <h4 className="font-semibold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                Basic Information
              </h4>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">School Type</div>
                    <div className="font-medium text-gray-900 dark:text-white">{selectedViewRequest.school_type}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Student Count</div>
                    <div className="font-medium text-gray-900 dark:text-white">{selectedViewRequest.student_count}</div>
                  </div>
                </div>
                {selectedViewRequest.website && (
                  <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Website</div>
                    <a 
                      href={selectedViewRequest.website.startsWith('http') ? selectedViewRequest.website : `https://${selectedViewRequest.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {selectedViewRequest.website}
                    </a>
                  </div>
                )}
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Preferred Contact Method</div>
                  <div className="font-medium text-gray-900 dark:text-white capitalize">
                    {selectedViewRequest.preferred_contact}
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Information Card */}
            <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5">
              <h4 className="font-semibold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Contact Information
              </h4>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Principal/Contact Person</div>
                  <div className="font-medium text-gray-900 dark:text-white">{selectedViewRequest.principal_name}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Email Address</div>
                  <div className="font-medium text-gray-900 dark:text-white">{selectedViewRequest.email}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Phone Number</div>
                  <div className="font-medium text-gray-900 dark:text-white">{selectedViewRequest.phone}</div>
                </div>
              </div>
            </div>

            {/* Timeline Information */}
            {selectedViewRequest.timeline && (
              <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5">
                <h4 className="font-semibold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Implementation Timeline
                </h4>
                <div className="font-medium text-gray-900 dark:text-white">{selectedViewRequest.timeline}</div>
              </div>
            )}
          </div>

          {/* Right Column - Additional Details */}
          <div className="space-y-6">
            {/* Location Information Card */}
            <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5">
              <h4 className="font-semibold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Location Details
              </h4>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Address</div>
                  <div className="font-medium text-gray-900 dark:text-white">{selectedViewRequest.address}</div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">City</div>
                    <div className="font-medium text-gray-900 dark:text-white">{selectedViewRequest.city}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">State</div>
                    <div className="font-medium text-gray-900 dark:text-white">{selectedViewRequest.state}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Country</div>
                    <div className="font-medium text-gray-900 dark:text-white">{selectedViewRequest.country}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Information Card */}
            <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5">
              <h4 className="font-semibold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Additional Information
              </h4>
              <div className="space-y-4">
                {/* Grades */}
                {selectedViewRequest.grades && selectedViewRequest.grades.length > 0 && (
                  <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">Grades/Levels</div>
                    <div className="flex flex-wrap gap-2">
                      {selectedViewRequest.grades.map((grade, index) => (
                        <span 
                          key={index}
                          className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 rounded-full text-sm"
                        >
                          {grade}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Interests */}
                {selectedViewRequest.interests && selectedViewRequest.interests.length > 0 && (
                  <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">Areas of Interest</div>
                    <div className="flex flex-wrap gap-2">
                      {selectedViewRequest.interests.map((interest, index) => (
                        <span 
                          key={index}
                          className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 rounded-full text-sm"
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Message/Details */}
                {selectedViewRequest.details && (
                  <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">Message/Details</div>
                    <div className="p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                        {selectedViewRequest.details}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Administrative Information Card */}
            <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5">
              <h4 className="font-semibold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Administrative Details
              </h4>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Submission Date</div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      {selectedViewRequest.submittedDate.toLocaleDateString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Priority Level</div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(selectedViewRequest.priority_level)}`}>
                      {selectedViewRequest.priority_level.charAt(0).toUpperCase() + selectedViewRequest.priority_level.slice(1)}
                    </span>
                  </div>
                </div>

                {/* Admin Notes */}
                {selectedViewRequest.admin_notes && (
                  <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">Admin Notes</div>
                    <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                      <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                        {selectedViewRequest.admin_notes}
                      </p>
                    </div>
                  </div>
                )}

                {/* Demo/Folow-up Dates */}
                <div className="grid grid-cols-2 gap-4">
                  {selectedViewRequest.demo_date && (
                    <div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">Scheduled Demo</div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {new Date(selectedViewRequest.demo_date).toLocaleDateString()}
                      </div>
                    </div>
                  )}
                  {selectedViewRequest.follow_up_date && (
                    <div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">Follow-up Date</div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {new Date(selectedViewRequest.follow_up_date).toLocaleDateString()}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
          <button
            onClick={() => {
              navigator.clipboard.writeText(JSON.stringify(selectedViewRequest, null, 2));
              alert('Institution data copied to clipboard!');
            }}
            className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center gap-2"
          >
            <Copy className="w-4 h-4" />
            Copy Details
          </button>
          <button
            onClick={() => {
              setShowViewModal(false);
              setSelectedViewRequest(null);
            }}
            className="px-6 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg hover:opacity-90"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
)}

    </>
  );
};

// Main Component
const AdminDashboard: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeSection, setActiveSection] = useState('overview');

  const navigationItems = [
    { id: 'overview', label: 'Overview', icon: <Activity className="w-5 h-5" /> },
    { id: 'users', label: 'User Management', icon: <Users className="w-5 h-5" /> },
    { id: 'institutions', label: 'Institutions', icon: <BookOpen className="w-5 h-5" /> },
    { id: 'requests', label: 'Requests', icon: <MessageSquare className="w-5 h-5" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'ai', label: 'AI Monitoring', icon: <Cpu className="w-5 h-5" /> },
    { id: 'security', label: 'Security', icon: <Shield className="w-5 h-5" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
  ];

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'overview':
        return <SystemHealthPanel />;
      case 'users':
        return <UserManagement />;
      case 'institutions':
        return <InstitutionManagement />;
      case 'requests':
        return <InstitutionRequests />;
      case 'analytics':
        return <PlatformAnalytics />;
      case 'ai':
        return <AIMonitoring />;
      case 'security':
        return <SecurityCompliance />;
      case 'settings':
        return <SystemSettings />;
      default:
        return <SystemHealthPanel />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Top Navigation */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900 dark:text-white">IntelliLearn Admin</h1>
                  <p className="text-sm text-gray-600 dark:text-gray-400">System Management Portal</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg relative">
                <Bell className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  3
                </span>
              </button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                  A
                </div>
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">Admin</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">System Administrator</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-all ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}>
          <nav className="p-4">
            <div className="space-y-1 mb-8">
              {navigationItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    activeSection === item.id
                      ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  {item.icon}
                  {!sidebarCollapsed && <span>{item.label}</span>}
                </button>
              ))}
            </div>

            {/* Quick Stats */}
            {!sidebarCollapsed && (
              <div className="p-4 bg-gradient-to-r from-gray-50 to-blue-50 dark:from-gray-800 dark:to-blue-900/20 rounded-lg">
                <div className="text-sm font-medium text-gray-900 dark:text-white mb-2">Quick Stats</div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Active Users</span>
                    <span className="font-medium">
                      {USERS.filter(u => u.status === 'active').length}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Active Institutions</span>
                    <span className="font-medium text-blue-600 dark:text-blue-400">
                      {INSTITUTIONS.filter(i => i.status === 'active').length}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Active Courses</span>
                    <span className="font-medium text-green-600 dark:text-green-400">
                      {COURSES.filter(c => c.status === 'active').length}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 overflow-auto">
          {/* Dashboard Overview */}
          {activeSection === 'overview' && (
            <div className="mb-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h2>
                  <p className="text-gray-600 dark:text-gray-400">System overview and health monitoring</p>
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Last updated: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          )}

          {renderActiveSection()}

          {/* Audit Trail Note */}
          <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
              <Lock className="w-4 h-4" />
              <span>All actions are logged in the audit trail for compliance and security review.</span>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
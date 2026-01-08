// src/pages/Dashboard/TeachersPage.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Users, 
  Search, 
  Edit,
  Trash2,
  Eye,
  Mail,
  Phone,
  UserCheck,
  Download,
  Upload,
  Plus,
  Check,
  X,
  Calendar,
  GraduationCap,
  BookOpen,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Button from '../../components/UI/Button';
import Modal from '../../components/UI/Modal';
import Toast from '../../components/UI/Toast';
import { teacherAPI } from '../../services/teacherAPI';
import ConfirmModal from '../../components/UI/ConfirmModal';

export interface Teacher {
  _id: string;
  employee_id: string;
  name: string;
  email: string;
  subject: string;
  phone: string;
  classes: string[];
  status: 'active' | 'inactive';
  join_date: string;
  qualifications: string[];
  experience: number;
  address?: string;
  date_of_birth?: string;
  emergency_contact?: string;
  profile_image?: string;
  department?: string;
  designation?: string;
  school_id?: string;
  school_name?: string;
  gender?: string;
  blood_group?: string;
  salary?: number;
}

const TeachersPage: React.FC = () => {
  // States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [totalTeachers, setTotalTeachers] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Form states
  const [newTeacher, setNewTeacher] = useState<Partial<Teacher>>({
    name: '',
    email: '',
    phone: '',
    subject: '',
    classes: [],
    status: 'active',
    qualifications: [],
    experience: 0,
    address: '',
    date_of_birth: '',
    gender: '',
    blood_group: '',
    designation: '',
    department: '',
    salary: 0,
    school_id: '',
  });

  // UI states
  const [currentPage, setCurrentPage] = useState(1);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [bulkTeachers, setBulkTeachers] = useState<string>('');
  const [sortBy, setSortBy] = useState<'name' | 'join_date' | 'experience'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [isLoading, setIsLoading] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Pagination
  const teachersPerPage = 100;

  // Available subjects
  const subjects = ['all', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'Computer Science', 'History', 'Physical Education'];

  // Statistics
  const activeTeachers = teachers.filter(t => t.status === 'active').length;
  const avgExperience = teachers.length > 0 
    ? teachers.reduce((acc, t) => acc + t.experience, 0) / teachers.length 
    : 0;
  const uniqueSubjects = [...new Set(teachers.map(t => t.subject))].length;
  const newTeachersThisYear = teachers.filter(t => {
    const joinYear = new Date(t.join_date).getFullYear();
    return joinYear === new Date().getFullYear();
  }).length;

  // Fetch teachers from API
// In your fetchTeachers function
const fetchTeachers = useCallback(async () => {
  setIsLoading(true);
  try {
    console.log('📡 Fetching teachers with params:', {
      page: currentPage,
      limit: teachersPerPage,
      search: searchTerm,
      status: selectedStatus,
      subject: selectedSubject,
      sortBy: sortBy,
      sortOrder: sortOrder
    });

    const response = await teacherAPI.getTeachers({
      page: currentPage,
      limit: teachersPerPage,
      search: searchTerm || undefined,
      status: selectedStatus !== 'all' ? selectedStatus : undefined,
      subject: selectedSubject !== 'all' ? selectedSubject : undefined,
      sortBy: sortBy,
      sortOrder: sortOrder
    });

    console.log('✅ API Response:', response);

    if (response.success && response.data) {
      setTeachers(response.data.teachers);
      setTotalTeachers(response.data.pagination.total);
      setTotalPages(response.data.pagination.pages);
      
      // Debug: Check if we're getting the right data
      console.log('📊 Pagination info:', {
        currentPage: currentPage,
        teachersPerPage: teachersPerPage,
        totalTeachers: response.data.pagination.total,
        totalPages: response.data.pagination.pages,
        teachersCount: response.data.teachers.length
      });
    } else {
      setToast({ 
        message: response.error || 'Failed to fetch teachers', 
        type: 'error' 
      });
      
      // Reset data on error
      setTeachers([]);
      setTotalTeachers(0);
      setTotalPages(1);
    }
  } catch (error: any) {
    console.error('❌ Error fetching teachers:', error);
    setToast({ 
      message: error.message || 'Failed to fetch teachers. Please check your connection.', 
      type: 'error' 
    });
    
    // Set empty data on error
    setTeachers([]);
    setTotalTeachers(0);
    setTotalPages(1);
  } finally {
    setIsLoading(false);
  }
}, [currentPage, teachersPerPage, searchTerm, selectedStatus, selectedSubject, sortBy, sortOrder]);

  // Initial fetch
useEffect(() => {
  console.log('🔄 Page changed to:', currentPage);
  fetchTeachers();
}, [currentPage, fetchTeachers]);

  // Handle search with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage(1);
      fetchTeachers();
    }, 500);

    return () => {
      clearTimeout(timer);
    };
  }, [searchTerm, fetchTeachers]);

  // Handle filter changes
  useEffect(() => {
    setCurrentPage(1);
    fetchTeachers();
  }, [selectedStatus, selectedSubject, fetchTeachers]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="text"]') as HTMLInputElement;
        searchInput?.focus();
      }
      if (e.key === 'Escape') {
        setShowAddModal(false);
        setShowEditModal(false);
        setShowViewModal(false);
        setShowBulkImport(false);
        setShowDeleteModal(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handlers
 const handleAddTeacher = async () => {
  // Validate required fields
  if (!newTeacher.name || !newTeacher.email || !newTeacher.subject) {
    setToast({ message: 'Please fill all required fields', type: 'error' });
    return;
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(newTeacher.email)) {
    setToast({ message: 'Please enter a valid email address', type: 'error' });
    return;
  }

  try {
    // Format data for API
    const teacherData = {
      name: newTeacher.name,
      email: newTeacher.email,
      phone: newTeacher.phone || '',
      subject: newTeacher.subject,
      classes: Array.isArray(newTeacher.classes) 
        ? newTeacher.classes 
        : typeof newTeacher.classes === 'string' 
          ? newTeacher.classes.split(',').map(c => c.trim()).filter(c => c)
          : [],
      status: newTeacher.status || 'active',
      qualifications: Array.isArray(newTeacher.qualifications)
        ? newTeacher.qualifications
        : typeof newTeacher.qualifications === 'string'
          ? newTeacher.qualifications.split(',').map(q => q.trim()).filter(q => q)
          : [],
      experience: newTeacher.experience || 0,
      address: newTeacher.address || '',
      date_of_birth: newTeacher.date_of_birth || '',
      emergency_contact: newTeacher.phone || '',
      gender: newTeacher.gender || '',
      blood_group: newTeacher.blood_group || '',
      designation: newTeacher.designation || 'Teacher',
      department: newTeacher.department || '',
      salary: newTeacher.salary || 0,
      school_id: newTeacher.school_id || '', // Add this line
    };

    console.log('📤 Sending teacher data:', teacherData);

    const response = await teacherAPI.addTeacher(teacherData);
    
    console.log('📥 Add teacher response:', response);
    
    if (response.success) {
      setShowAddModal(false);
      resetForm();
      setToast({ message: 'Teacher added successfully!', type: 'success' });
      fetchTeachers(); // Refresh the list
    } else {
      setToast({ 
        message: response.error || response.message || 'Failed to add teacher', 
        type: 'error' 
      });
    }
  } catch (error: any) {
    console.error('❌ Error adding teacher:', error);
    const message = error.message || 'Failed to add teacher. Please check your connection.';
    setToast({ message, type: 'error' });
  }
};
 const handleEditTeacher = async () => {
  if (!selectedTeacher || !newTeacher.name || !newTeacher.email || !newTeacher.subject) {
    setToast({ message: 'Please fill all required fields', type: 'error' });
    return;
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(newTeacher.email)) {
    setToast({ message: 'Please enter a valid email address', type: 'error' });
    return;
  }

  try {
    const teacherData = {
      name: newTeacher.name,
      email: newTeacher.email,
      phone: newTeacher.phone || '',
      subject: newTeacher.subject,
      classes: Array.isArray(newTeacher.classes) 
        ? newTeacher.classes 
        : typeof newTeacher.classes === 'string' 
          ? newTeacher.classes.split(',').map(c => c.trim()).filter(c => c)
          : [],
      status: newTeacher.status || 'active',
      qualifications: Array.isArray(newTeacher.qualifications)
        ? newTeacher.qualifications
        : typeof newTeacher.qualifications === 'string'
          ? newTeacher.qualifications.split(',').map(q => q.trim()).filter(q => q)
          : [],
      experience: newTeacher.experience || 0,
      address: newTeacher.address || '',
      date_of_birth: newTeacher.date_of_birth || '',
      emergency_contact: newTeacher.phone || '',
      gender: newTeacher.gender || '',
      blood_group: newTeacher.blood_group || '',
      designation: newTeacher.designation || 'Teacher',
      department: newTeacher.department || '',
      salary: newTeacher.salary || 0,
      school_id: newTeacher.school_id || '', // Add this line
    };

    const response = await teacherAPI.updateTeacher(selectedTeacher._id, teacherData);
    
    if (response.success) {
      setShowEditModal(false);
      resetForm();
      setToast({ message: 'Teacher updated successfully!', type: 'success' });
      fetchTeachers(); // Refresh the list
    } else {
      setToast({ message: response.error || 'Failed to update teacher', type: 'error' });
    }
  } catch (error: any) {
    const message = error.response?.data?.error || error.message || 'Failed to update teacher';
    setToast({ message, type: 'error' });
    console.error('Error updating teacher:', error);
  }
};

  const handleDeleteTeacher = async () => {
    if (!selectedTeacher) return;

    try {
      const response = await teacherAPI.deleteTeacher(selectedTeacher._id);
      
      if (response.success) {
        setShowDeleteModal(false);
        setToast({ message: 'Teacher deleted successfully!', type: 'success' });
        fetchTeachers(); // Refresh the list
      } else {
        setToast({ message: response.error || 'Failed to delete teacher', type: 'error' });
      }
    } catch (error: any) {
      const message = error.response?.data?.error || error.message || 'Failed to delete teacher';
      setToast({ message, type: 'error' });
      console.error('Error deleting teacher:', error);
    }
  };

  const handleBulkImport = async () => {
    if (!importFile) {
      setToast({ message: 'Please select a file to import', type: 'error' });
      return;
    }

    // Validate file size (10MB max)
    if (importFile.size > 10 * 1024 * 1024) {
      setToast({ message: 'File size should not exceed 10MB', type: 'error' });
      return;
    }

    setIsUploading(true);
    
    try {
      const response = await teacherAPI.bulkImport(importFile);
      
      if (response.success) {
        setShowBulkImport(false);
        setImportFile(null);
        
        setToast({ 
          message: `Successfully imported ${response.data?.count || 0} teachers`, 
          type: 'success' 
        });
        
        fetchTeachers(); // Refresh the list
      } else {
        setToast({ 
          message: response.error || 'Failed to import teachers', 
          type: 'error' 
        });
      }
    } catch (error: any) {
      const message = error.response?.data?.error || error.message || 'Failed to import teachers';
      setToast({ message, type: 'error' });
      console.error('Error importing teachers:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      await teacherAPI.exportTeachers({
        search: searchTerm || undefined,
        status: selectedStatus !== 'all' ? selectedStatus : undefined,
        subject: selectedSubject !== 'all' ? selectedSubject : undefined
      });
      
      setToast({ message: 'Teachers exported successfully!', type: 'success' });
    } catch (error: any) {
      const message = error.response?.data?.error || error.message || 'Failed to export teachers';
      setToast({ message, type: 'error' });
      console.error('Error exporting teachers:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      await teacherAPI.downloadTemplate();
      setToast({ message: 'Template downloaded successfully!', type: 'success' });
    } catch (error: any) {
      const message = error.response?.data?.error || error.message || 'Failed to download template';
      setToast({ message, type: 'error' });
      console.error('Error downloading template:', error);
    }
  };

  const resetForm = () => {
    setNewTeacher({
      name: '',
      email: '',
      phone: '',
      subject: '',
      classes: [],
      status: 'active',
      qualifications: [],
      experience: 0,
      address: '',
      date_of_birth: '',
      gender: '',
      blood_group: '',
      designation: '',
      department: '',
      salary: 0,
      school_id: '',
    });
  };

  const openViewModal = (teacher: Teacher) => {
    setSelectedTeacher(teacher);
    setShowViewModal(true);
  };

  const openEditModal = (teacher: Teacher) => {
    setSelectedTeacher(teacher);
    setNewTeacher({
      name: teacher.name,
      email: teacher.email,
      phone: teacher.phone,
      subject: teacher.subject,
      classes: teacher.classes,
      status: teacher.status,
      qualifications: teacher.qualifications,
      experience: teacher.experience,
      address: teacher.address || '',
      date_of_birth: teacher.date_of_birth || '',
      gender: teacher.gender || '',
      blood_group: teacher.blood_group || '',
      designation: teacher.designation || '',
      department: teacher.department || '',
      salary: teacher.salary || 0,
      school_id: teacher.school_id || '', 
    });
    setShowEditModal(true);
  };

  const openDeleteModal = (teacher: Teacher) => {
    setSelectedTeacher(teacher);
    setShowDeleteModal(true);
  };

  const handleStatusToggle = async (teacher: Teacher) => {
    try {
      const newStatus = teacher.status === 'active' ? 'inactive' : 'active';
      const response = await teacherAPI.updateTeacher(teacher._id, { status: newStatus });
      
      if (response.success) {
        setToast({ message: `Teacher status updated to ${newStatus}!`, type: 'success' });
        fetchTeachers(); // Refresh the list
      } else {
        setToast({ message: response.error || 'Failed to update status', type: 'error' });
      }
    } catch (error: any) {
      const message = error.response?.data?.error || error.message || 'Failed to update status';
      setToast({ message, type: 'error' });
      console.error('Error updating status:', error);
    }
  };

  // Handle toast timeout
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Format date for display
  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  // Reset filters
  const resetFilters = () => {
    setSearchTerm('');
    setSelectedStatus('all');
    setSelectedSubject('all');
    setSortBy('name');
    setSortOrder('asc');
    setCurrentPage(1);
  };

  // Handle file drop
  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      // Check file extension
      const validExtensions = ['.xlsx', '.xls', '.csv'];
      const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
      
      if (validExtensions.includes(fileExtension)) {
        setImportFile(file);
      } else {
        setToast({ message: 'Please upload only Excel (.xlsx, .xls) or CSV files', type: 'error' });
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Teacher Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage teaching staff and assignments. Total: {totalTeachers} teachers
          </p>
        </div>
        <div className="flex flex-wrap gap-3 mt-4 md:mt-0">
          <Button
            variant="outline"
            onClick={() => setShowBulkImport(true)}
          >
            <Upload className="h-5 w-5 mr-2" />
            Bulk Import
          </Button>
          <Button
            variant="outline"
            onClick={handleExportCSV}
            disabled={isExporting}
          >
            {isExporting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                Exporting...
              </>
            ) : (
              <>
                <Download className="h-5 w-5 mr-2" />
                Export
              </>
            )}
          </Button>
          <Button onClick={() => setShowAddModal(true)}>
            <Users className="h-5 w-5 mr-2" />
            Add New Teacher
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Active Teachers</p>
              <p className="text-2xl font-bold mt-1">{activeTeachers}</p>
            </div>
            <UserCheck className="h-8 w-8 opacity-80" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Subjects</p>
              <p className="text-2xl font-bold mt-1">{uniqueSubjects}</p>
            </div>
            <BookOpen className="h-8 w-8 opacity-80" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Avg Experience</p>
              <p className="text-2xl font-bold mt-1">{avgExperience.toFixed(1)}y</p>
            </div>
            <GraduationCap className="h-8 w-8 opacity-80" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">New This Year</p>
              <p className="text-2xl font-bold mt-1">{newTeachersThisYear}</p>
            </div>
            <Calendar className="h-8 w-8 opacity-80" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4">
        <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
          <div className="flex-1">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search teachers by name, email, employee ID, or subject... (Ctrl+K)"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {subjects.map(subject => (
                <option key={subject} value={subject}>
                  {subject === 'all' ? 'All Subjects' : subject}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="name">Sort by Name</option>
              <option value="join_date">Sort by Join Date</option>
              <option value="experience">Sort by Experience</option>
            </select>

            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
            >
              {sortOrder === 'asc' ? 'A-Z' : 'Z-A'}
            </button>

            <button
              onClick={resetFilters}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
              title="Reset filters"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Teachers Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto -mx-4 md:mx-0">
          <div className="inline-block min-w-full align-middle px-4 md:px-0">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Teacher
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Subject & Experience
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Classes
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <div className="text-gray-500 dark:text-gray-400">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
                        <p>Loading teachers...</p>
                      </div>
                    </td>
                  </tr>
                ) : teachers.length > 0 ? (
                  teachers.map((teacher) => (
                    <tr key={teacher._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-10 w-10 flex-shrink-0 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                            <span className="text-blue-600 dark:text-blue-300 font-semibold">
                              {teacher.name.charAt(0)}
                            </span>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {teacher.name}
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              ID: {teacher.employee_id} • Joined: {formatDate(teacher.join_date)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-1">
                          <div className="flex items-center text-sm text-gray-900 dark:text-white">
                            <Mail className="h-4 w-4 mr-2 text-gray-400" />
                            {teacher.email}
                          </div>
                          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                            <Phone className="h-4 w-4 mr-2" />
                            {teacher.phone || 'N/A'}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-300">
                            {teacher.subject}
                          </span>
                          <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                            <span className="font-medium">{teacher.experience} years</span> • {teacher.qualifications.join(', ')}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {teacher.classes && teacher.classes.length > 0 ? (
                            teacher.classes.slice(0, 3).map((className, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 rounded"
                              >
                                {className}
                              </span>
                            ))
                          ) : (
                            <span className="text-sm text-gray-500 dark:text-gray-400">No classes assigned</span>
                          )}
                          {teacher.classes && teacher.classes.length > 3 && (
                            <span className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded">
                              +{teacher.classes.length - 3} more
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleStatusToggle(teacher)}
                            className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                              teacher.status === 'active'
                                ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-800'
                                : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800'
                            }`}
                          >
                            {teacher.status === 'active' ? 'Active' : 'Inactive'}
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-3">
                          <button 
                            onClick={() => openViewModal(teacher)}
                            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                            title="View Details"
                          >
                            <Eye className="h-5 w-5" />
                          </button>
                          <button 
                            onClick={() => openEditModal(teacher)}
                            className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                            title="Edit"
                          >
                            <Edit className="h-5 w-5" />
                          </button>
                          <button 
                            onClick={() => openDeleteModal(teacher)}
                            className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                            title="Delete"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <div className="text-gray-500 dark:text-gray-400">
                        <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                        <p className="text-lg">No teachers found</p>
                        <p className="text-sm mt-1">Try adjusting your search or filters</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {/* Pagination */}
{/* Pagination - Fixed Version */}
{teachers.length > 0 && totalPages > 1 && (
  <div className="bg-gray-50 dark:bg-gray-700 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-gray-200 dark:border-gray-600">
    <div className="mb-4 sm:mb-0">
      <p className="text-sm text-gray-700 dark:text-gray-300">
        Page {currentPage} of {totalPages} •{' '}
        {((currentPage - 1) * teachersPerPage) + 1} -{' '}
        {Math.min(currentPage * teachersPerPage, totalTeachers)} of {totalTeachers} teachers
      </p>
    </div>
    
    <div className="flex items-center space-x-2">
      {/* Previous Button */}
      <button
        onClick={() => {
          if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
          }
        }}
        disabled={currentPage === 1}
        className="px-3 py-1.5 text-sm font-medium rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Previous
      </button>
      
      {/* Simple Page Numbers */}
      <div className="flex space-x-1">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
          <button
            key={page}
            onClick={() => setCurrentPage(page)}
            className={`px-3 py-1.5 text-sm font-medium rounded-md ${
              currentPage === page
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            {page}
          </button>
        ))}
      </div>
      
      {/* Next Button */}
      <button
        onClick={() => {
          if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
          }
        }}
        disabled={currentPage === totalPages}
        className="px-3 py-1.5 text-sm font-medium rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Next
      </button>
    </div>
  </div>
)}
      </div>

      {/* Add Teacher Modal */}
     {/* Add Teacher Modal */}
<Modal
  isOpen={showAddModal}
  onClose={() => {
    setShowAddModal(false);
    resetForm();
  }}
  title="Add New Teacher"
  size="lg"
>
  <div className="space-y-4">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Full Name *
        </label>
        <input
          type="text"
          value={newTeacher.name || ''}
          onChange={(e) => setNewTeacher({...newTeacher, name: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Dr. Sarah Johnson"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Email *
        </label>
        <input
          type="email"
          value={newTeacher.email || ''}
          onChange={(e) => setNewTeacher({...newTeacher, email: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="sarah.j@school.edu"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Phone Number
        </label>
        <input
          type="tel"
          value={newTeacher.phone || ''}
          onChange={(e) => setNewTeacher({...newTeacher, phone: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="+1 (555) 123-4567"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Subject *
        </label>
        <select
          value={newTeacher.subject || ''}
          onChange={(e) => setNewTeacher({...newTeacher, subject: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        >
          <option value="">Select Subject</option>
          {subjects.filter(s => s !== 'all').map(subject => (
            <option key={subject} value={subject}>{subject}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Qualifications
        </label>
        <input
          type="text"
          value={Array.isArray(newTeacher.qualifications) ? newTeacher.qualifications.join(', ') : newTeacher.qualifications || ''}
          onChange={(e) => setNewTeacher({...newTeacher, qualifications: e.target.value.split(',').map(q => q.trim())})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Ph.D in Mathematics, M.Ed (comma separated)"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Experience (years)
        </label>
        <input
          type="number"
          value={newTeacher.experience || 0}
          onChange={(e) => setNewTeacher({...newTeacher, experience: parseInt(e.target.value) || 0})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          min="0"
          max="50"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Gender
        </label>
        <select
          value={newTeacher.gender || ''}
          onChange={(e) => setNewTeacher({...newTeacher, gender: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select Gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Designation
        </label>
        <input
          type="text"
          value={newTeacher.designation || ''}
          onChange={(e) => setNewTeacher({...newTeacher, designation: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Senior Teacher"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Department
        </label>
        <input
          type="text"
          value={newTeacher.department || ''}
          onChange={(e) => setNewTeacher({...newTeacher, department: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Mathematics Department"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Salary ($)
        </label>
        <input
          type="number"
          value={newTeacher.salary || 0}
          onChange={(e) => setNewTeacher({...newTeacher, salary: parseFloat(e.target.value) || 0})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          min="0"
          step="0.01"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Date of Birth
        </label>
        <input
          type="date"
          value={newTeacher.date_of_birth || ''}
          onChange={(e) => setNewTeacher({...newTeacher, date_of_birth: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Blood Group
        </label>
        <select
          value={newTeacher.blood_group || ''}
          onChange={(e) => setNewTeacher({...newTeacher, blood_group: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select Blood Group</option>
          <option value="A+">A+</option>
          <option value="A-">A-</option>
          <option value="B+">B+</option>
          <option value="B-">B-</option>
          <option value="O+">O+</option>
          <option value="O-">O-</option>
          <option value="AB+">AB+</option>
          <option value="AB-">AB-</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          School ID
        </label>
        <input
          type="text"
          value={newTeacher.school_id || ''}
          onChange={(e) => setNewTeacher({...newTeacher, school_id: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter school ID"
        />
      </div>
    </div>
    
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        Assigned Classes
      </label>
      <input
        type="text"
        value={Array.isArray(newTeacher.classes) ? newTeacher.classes.join(', ') : newTeacher.classes || ''}
        onChange={(e) => setNewTeacher({...newTeacher, classes: e.target.value.split(',').map(c => c.trim())})}
        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="10-A, 10-B, 11-A (comma separated)"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        Address
      </label>
      <textarea
        value={newTeacher.address || ''}
        onChange={(e) => setNewTeacher({...newTeacher, address: e.target.value})}
        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="Enter full address"
        rows={3}
      />
    </div>

    <div className="flex items-center space-x-4">
      <div className="flex items-center">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mr-3">
          Status:
        </label>
        <label className="inline-flex items-center mr-4">
          <input
            type="radio"
            name="status"
            value="active"
            checked={newTeacher.status === 'active'}
            onChange={(e) => setNewTeacher({...newTeacher, status: e.target.value as 'active' | 'inactive'})}
            className="mr-2"
          />
          <span className="text-sm">Active</span>
        </label>
        <label className="inline-flex items-center">
          <input
            type="radio"
            name="status"
            value="inactive"
            checked={newTeacher.status === 'inactive'}
            onChange={(e) => setNewTeacher({...newTeacher, status: e.target.value as 'active' | 'inactive'})}
            className="mr-2"
          />
          <span className="text-sm">Inactive</span>
        </label>
      </div>
    </div>

    <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
      <Button
        variant="outline"
        onClick={() => {
          setShowAddModal(false);
          resetForm();
        }}
      >
        Cancel
      </Button>
      <Button onClick={handleAddTeacher}>
        <Plus className="h-5 w-5 mr-2" />
        Add Teacher
      </Button>
    </div>
  </div>
</Modal>

      {/* Edit Teacher Modal */}
  {/* Edit Teacher Modal */}
<Modal
  isOpen={showEditModal}
  onClose={() => {
    setShowEditModal(false);
    resetForm();
  }}
  title="Edit Teacher"
  size="lg"
>
  <div className="space-y-4">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Full Name *
        </label>
        <input
          type="text"
          value={newTeacher.name || ''}
          onChange={(e) => setNewTeacher({...newTeacher, name: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Email *
        </label>
        <input
          type="email"
          value={newTeacher.email || ''}
          onChange={(e) => setNewTeacher({...newTeacher, email: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Phone Number
        </label>
        <input
          type="tel"
          value={newTeacher.phone || ''}
          onChange={(e) => setNewTeacher({...newTeacher, phone: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="+1 (555) 123-4567"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Subject *
        </label>
        <select
          value={newTeacher.subject || ''}
          onChange={(e) => setNewTeacher({...newTeacher, subject: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        >
          <option value="">Select Subject</option>
          {subjects.filter(s => s !== 'all').map(subject => (
            <option key={subject} value={subject}>{subject}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Qualifications
        </label>
        <input
          type="text"
          value={Array.isArray(newTeacher.qualifications) ? newTeacher.qualifications.join(', ') : newTeacher.qualifications || ''}
          onChange={(e) => setNewTeacher({...newTeacher, qualifications: e.target.value.split(',').map(q => q.trim())})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Ph.D in Mathematics, M.Ed (comma separated)"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Experience (years)
        </label>
        <input
          type="number"
          value={newTeacher.experience || 0}
          onChange={(e) => setNewTeacher({...newTeacher, experience: parseInt(e.target.value) || 0})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          min="0"
          max="50"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Gender
        </label>
        <select
          value={newTeacher.gender || ''}
          onChange={(e) => setNewTeacher({...newTeacher, gender: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select Gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Designation
        </label>
        <input
          type="text"
          value={newTeacher.designation || ''}
          onChange={(e) => setNewTeacher({...newTeacher, designation: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Senior Teacher"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Department
        </label>
        <input
          type="text"
          value={newTeacher.department || ''}
          onChange={(e) => setNewTeacher({...newTeacher, department: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Mathematics Department"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Salary ($)
        </label>
        <input
          type="number"
          value={newTeacher.salary || 0}
          onChange={(e) => setNewTeacher({...newTeacher, salary: parseFloat(e.target.value) || 0})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          min="0"
          step="0.01"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Date of Birth
        </label>
        <input
          type="date"
          value={newTeacher.date_of_birth || ''}
          onChange={(e) => setNewTeacher({...newTeacher, date_of_birth: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Blood Group
        </label>
        <select
          value={newTeacher.blood_group || ''}
          onChange={(e) => setNewTeacher({...newTeacher, blood_group: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select Blood Group</option>
          <option value="A+">A+</option>
          <option value="A-">A-</option>
          <option value="B+">B+</option>
          <option value="B-">B-</option>
          <option value="O+">O+</option>
          <option value="O-">O-</option>
          <option value="AB+">AB+</option>
          <option value="AB-">AB-</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          School ID
        </label>
        <input
          type="text"
          value={newTeacher.school_id || ''}
          onChange={(e) => setNewTeacher({...newTeacher, school_id: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter school ID"
        />
      </div>
    </div>
    
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        Assigned Classes
      </label>
      <input
        type="text"
        value={Array.isArray(newTeacher.classes) ? newTeacher.classes.join(', ') : newTeacher.classes || ''}
        onChange={(e) => setNewTeacher({...newTeacher, classes: e.target.value.split(',').map(c => c.trim())})}
        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="10-A, 10-B, 11-A (comma separated)"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        Address
      </label>
      <textarea
        value={newTeacher.address || ''}
        onChange={(e) => setNewTeacher({...newTeacher, address: e.target.value})}
        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="Enter full address"
        rows={3}
      />
    </div>

    <div className="flex items-center space-x-4">
      <div className="flex items-center">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mr-3">
          Status:
        </label>
        <label className="inline-flex items-center mr-4">
          <input
            type="radio"
            name="edit-status"
            value="active"
            checked={newTeacher.status === 'active'}
            onChange={(e) => setNewTeacher({...newTeacher, status: e.target.value as 'active' | 'inactive'})}
            className="mr-2"
          />
          <span className="text-sm">Active</span>
        </label>
        <label className="inline-flex items-center">
          <input
            type="radio"
            name="edit-status"
            value="inactive"
            checked={newTeacher.status === 'inactive'}
            onChange={(e) => setNewTeacher({...newTeacher, status: e.target.value as 'active' | 'inactive'})}
            className="mr-2"
          />
          <span className="text-sm">Inactive</span>
        </label>
      </div>
    </div>

    <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
      <Button
        variant="outline"
        onClick={() => {
          setShowEditModal(false);
          resetForm();
        }}
      >
        Cancel
      </Button>
      <Button onClick={handleEditTeacher}>
        <Check className="h-5 w-5 mr-2" />
        Update Teacher
      </Button>
    </div>
  </div>
</Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteTeacher}
        title={`Delete ${selectedTeacher?.name}?`}
        message={`Are you sure you want to delete ${selectedTeacher?.name}? All records and data will be permanently removed. This action cannot be undone.`}
        confirmText="Delete Teacher"
        cancelText="Cancel"
        variant="danger"
        showIcon={true}
      />

      {/* View Teacher Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Teacher Details"
        size="lg"
      >
        {selectedTeacher && (
          <div className="space-y-6">
            <div className="flex items-start space-x-4">
              <div className="h-16 w-16 flex-shrink-0 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                <span className="text-blue-600 dark:text-blue-300 text-xl font-semibold">
                  {selectedTeacher.name.charAt(0)}
                </span>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {selectedTeacher.name}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  ID: {selectedTeacher.employee_id} • {selectedTeacher.subject}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Contact Information
                  </label>
                  <div className="mt-1 space-y-1">
                    <div className="flex items-center text-sm">
                      <Mail className="h-4 w-4 mr-2 text-gray-400" />
                      {selectedTeacher.email}
                    </div>
                    <div className="flex items-center text-sm">
                      <Phone className="h-4 w-4 mr-2 text-gray-400" />
                      {selectedTeacher.phone || 'N/A'}
                    </div>
                    {selectedTeacher.address && (
                      <div className="flex items-start text-sm">
                        <span className="mr-2 text-gray-400">📍</span>
                        {selectedTeacher.address}
                      </div>
                    )}
                    {selectedTeacher.emergency_contact && (
                      <div className="flex items-center text-sm">
                        <span className="mr-2 text-gray-400">🆘</span>
                        Emergency: {selectedTeacher.emergency_contact}
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Personal Details
                  </label>
                  <div className="mt-1 space-y-1">
                    {selectedTeacher.date_of_birth && (
                      <div className="text-sm">
                        <span className="font-medium">Date of Birth:</span> {formatDate(selectedTeacher.date_of_birth)}
                      </div>
                    )}
                    {selectedTeacher.gender && (
                      <div className="text-sm">
                        <span className="font-medium">Gender:</span> {selectedTeacher.gender}
                      </div>
                    )}
                    {selectedTeacher.blood_group && (
                      <div className="text-sm">
                        <span className="font-medium">Blood Group:</span> {selectedTeacher.blood_group}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Professional Details
                  </label>
                  <div className="mt-1 space-y-1">
                    <div className="text-sm">
                      <span className="font-medium">Qualifications:</span> {selectedTeacher.qualifications.join(', ')}
                    </div>
                    <div className="text-sm">
                      <span className="font-medium">Experience:</span> {selectedTeacher.experience} years
                    </div>
                    <div className="text-sm">
                      <span className="font-medium">Joined:</span> {formatDate(selectedTeacher.join_date)}
                    </div>
                    {selectedTeacher.designation && (
                      <div className="text-sm">
                        <span className="font-medium">Designation:</span> {selectedTeacher.designation}
                      </div>
                    )}
                    {selectedTeacher.department && (
                      <div className="text-sm">
                        <span className="font-medium">Department:</span> {selectedTeacher.department}
                      </div>
                    )}
                    {selectedTeacher.salary && (
                      <div className="text-sm">
                        <span className="font-medium">Salary:</span> ${selectedTeacher.salary.toLocaleString()}
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Classes Assigned
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedTeacher.classes && selectedTeacher.classes.length > 0 ? (
                      selectedTeacher.classes.map((className, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 text-sm rounded-full"
                        >
                          {className}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-gray-500 dark:text-gray-400">No classes assigned</span>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Status
                  </label>
                  <div className="mt-2">
                    <span className={`px-3 py-1 inline-flex text-sm font-semibold rounded-full ${
                      selectedTeacher.status === 'active'
                        ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-300'
                        : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-300'
                    }`}>
                      {selectedTeacher.status === 'active' ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button
                variant="outline"
                onClick={() => setShowViewModal(false)}
              >
                Close
              </Button>
              <Button
                onClick={() => {
                  setShowViewModal(false);
                  openEditModal(selectedTeacher);
                }}
              >
                <Edit className="h-5 w-5 mr-2" />
                Edit Details
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Bulk Import Modal */}
     {/* Bulk Import Modal */}
<Modal
  isOpen={showBulkImport}
  onClose={() => {
    setShowBulkImport(false);
    setImportFile(null);
    setIsDragOver(false);
  }}
  title="Bulk Import Teachers"
  size="lg"
>
  <div className="space-y-4">
    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
      <h4 className="font-medium text-blue-800 dark:text-blue-300 mb-2">
        Import Instructions
      </h4>
      <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1">
        <li>• Supported formats: Excel (.xlsx, .xls) or CSV</li>
        <li>• Required columns: Name, Email, Phone, Subject</li>
        <li>• Optional columns: Classes, Qualifications, Experience, Address, etc.</li>
        <li>• Maximum file size: 10MB</li>
        <li>• Maximum rows per import: 1000</li>
        <li>• Date format: YYYY-MM-DD (for date fields)</li>
        <li>
          <button
            onClick={handleDownloadTemplate}
            className="text-blue-600 dark:text-blue-400 hover:underline flex items-center"
          >
            <Download className="h-4 w-4 mr-1" />
            Download template (.xlsx)
          </button>
        </li>
      </ul>
      
      {/* Add a sample table for reference */}
      <div className="mt-4 text-xs text-blue-600 dark:text-blue-400">
        <p className="font-medium mb-1">Sample Data Format:</p>
        <div className="overflow-x-auto">
          <table className="min-w-full border border-blue-200 dark:border-blue-800">
            <thead>
              <tr className="bg-blue-100 dark:bg-blue-900/30">
                <th className="border border-blue-200 dark:border-blue-800 px-2 py-1">Name</th>
                <th className="border border-blue-200 dark:border-blue-800 px-2 py-1">Email</th>
                <th className="border border-blue-200 dark:border-blue-800 px-2 py-1">Phone</th>
                <th className="border border-blue-200 dark:border-blue-800 px-2 py-1">Subject</th>
                <th className="border border-blue-200 dark:border-blue-800 px-2 py-1">Classes</th>
                <th className="border border-blue-200 dark:border-blue-800 px-2 py-1">School ID</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-blue-200 dark:border-blue-800 px-2 py-1">John Doe</td>
                <td className="border border-blue-200 dark:border-blue-800 px-2 py-1">john@school.edu</td>
                <td className="border border-blue-200 dark:border-blue-800 px-2 py-1">+1234567890</td>
                <td className="border border-blue-200 dark:border-blue-800 px-2 py-1">Mathematics</td>
                <td className="border border-blue-200 dark:border-blue-800 px-2 py-1">10-A,10-B</td>
                <td className="border border-blue-200 dark:border-blue-800 px-2 py-1">SCH001</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        Upload File
      </label>
      <div 
        className={`border-2 border-dashed ${isDragOver ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-300 dark:border-gray-600'} rounded-lg p-6 text-center transition-colors`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleFileDrop}
      >
        {importFile ? (
          <div className="space-y-2">
            <Check className="h-12 w-12 text-green-500 mx-auto" />
            <p className="font-medium text-gray-900 dark:text-white">{importFile.name}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {(importFile.size / 1024 / 1024).toFixed(2)} MB • {importFile.type}
            </p>
            <button
              onClick={() => setImportFile(null)}
              className="text-red-600 dark:text-red-400 text-sm hover:underline flex items-center justify-center mx-auto"
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Remove file
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <Upload className="h-12 w-12 text-gray-400 mx-auto" />
            <div>
              <p className="text-gray-600 dark:text-gray-400 font-medium mb-1">
                Drag & drop your file here
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                or click to browse files from your computer
              </p>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                <Button variant="outline" size="sm">
                  <Upload className="h-4 w-4 mr-2" />
                  Browse Files
                </Button>
              </label>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              Supports: .xlsx, .xls, .csv up to 10MB
            </p>
          </div>
        )}
      </div>
      
      {/* Validation messages */}
      {importFile && (
        <div className="mt-2 text-sm">
          {importFile.size > 10 * 1024 * 1024 ? (
            <p className="text-red-600 dark:text-red-400">
              ⚠️ File size exceeds 10MB limit. Please choose a smaller file.
            </p>
          ) : (
            <p className="text-green-600 dark:text-green-400">
              ✓ File is ready for import
            </p>
          )}
        </div>
      )}
    </div>

    {/* Optional: Preview of first few rows */}
    {importFile && importFile.type.includes('sheet') && (
      <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          File Preview (first 3 rows)
        </p>
        <div className="text-xs text-gray-500 dark:text-gray-400 italic">
          Preview functionality would show first few rows of the file here...
        </div>
      </div>
    )}

    <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-700">
      <div className="text-sm text-gray-500 dark:text-gray-400">
        {importFile ? (
          <span className="flex items-center">
            <Check className="h-4 w-4 text-green-500 mr-1" />
            File selected: {importFile.name}
          </span>
        ) : (
          'No file selected'
        )}
      </div>
      <div className="flex space-x-3">
        <Button
          variant="outline"
          onClick={() => {
            setShowBulkImport(false);
            setImportFile(null);
            setIsDragOver(false);
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={handleBulkImport}
          disabled={!importFile || isUploading || (importFile && importFile.size > 10 * 1024 * 1024)}
        >
          {isUploading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Importing...
            </>
          ) : (
            <>
              <Upload className="h-5 w-5 mr-2" />
              Import Teachers
            </>
          )}
        </Button>
      </div>
    </div>
  </div>
</Modal>
    </div>
  );
};

export default TeachersPage;
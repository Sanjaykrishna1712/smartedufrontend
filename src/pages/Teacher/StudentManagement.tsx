import React, { useState, useEffect, useCallback } from 'react';
import { 
  Users, Search, Filter, Plus, Download, Eye, MessageSquare, Trash2,
  TrendingUp, TrendingDown, CheckCircle, AlertCircle, XCircle, Edit2,
  Loader, RefreshCw, FileSpreadsheet, AlertTriangle, UserPlus,
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

// Types
interface Student {
  _id: string;
  student_id: string;
  name: string;
  email: string;
  phone?: string;
  roll_number: string;
  class: string;
  section: string;
  date_of_birth?: string;
  gender?: string;
  address?: string;
  parent_name?: string;
  parent_phone?: string;
  parent_email?: string;
  parent_occupation?: string;
  blood_group?: string;
  medical_conditions?: string;
  admission_date?: string;
  attendance: number;
  performance: number;
  status: 'active' | 'inactive' | 'graduated' | 'transferred' | 'performing' | 'needs_attention' | 'at_risk';
  profile_image?: string;
  created_at: string;
  updated_at: string;
}

interface Statistics {
  total_students: number;
  status_counts: {
    active: number;
    inactive: number;
    graduated: number;
    transferred: number;
  };
  class_counts: Record<string, number>;
  average_attendance: number;
  average_performance: number;
  top_performers: number;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

const StudentManagement: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [classFilter, setClassFilter] = useState<string>('all');
  const [sectionFilter, setSectionFilter] = useState<string>('all');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showBulkImportModal, setShowBulkImportModal] = useState(false);
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });

  // Form states
  const [newStudent, setNewStudent] = useState<Partial<Student>>({
    name: '',
    email: '',
    class: '',
    section: '',
    roll_number: '',
    phone: '',
    date_of_birth: '',
    gender: '',
    address: '',
    parent_name: '',
    parent_phone: '',
    parent_email: '',
    parent_occupation: '',
    blood_group: '',
    medical_conditions: '',
    attendance: 0,
    performance: 0,
    status: 'active' as const
  });

  const [editStudent, setEditStudent] = useState<Partial<Student>>({});
  const [importFile, setImportFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  // API Base URL
  const API_BASE_URL = 'https://smartedubackend-1.onrender.com/api';

  // Fetch students
 const fetchStudents = useCallback(async () => {
  try {
    setIsLoading(true);
    
    // Get school_id from localStorage or context
    const getSchoolId = () => {
      // Try to get from localStorage first
      const userData = localStorage.getItem('user_data');
      if (userData) {
        try {
          const parsedUser = JSON.parse(userData);
          return parsedUser.school_id || parsedUser.schoolId;
        } catch (e) {
          console.error('Error parsing user data:', e);
        }
      }
      return null;
    };

    const schoolId = getSchoolId();
    
    if (!schoolId) {
      toast.error('School ID not found. Please login again.');
      setIsLoading(false);
      return;
    }

    console.log('Using school_id:', schoolId);
    
    const params = new URLSearchParams({
      school_id: schoolId, // ✅ Add school_id to query params
      page: pagination.page.toString(),
      limit: pagination.limit.toString(),
      ...(searchTerm && { search: searchTerm }),
      ...(statusFilter !== 'all' && { status: statusFilter }),
      ...(classFilter !== 'all' && { class: classFilter }),
      ...(sectionFilter !== 'all' && { section: sectionFilter })
    });

    const response = await axios.get(`${API_BASE_URL}/students?${params}`);
    
    if (response.data.success) {
      setStudents(response.data.data);
      setFilteredStudents(response.data.data);
      setPagination(response.data.pagination);
    } else {
      toast.error('Failed to fetch students');
    }
  } catch (error) {
    console.error('Error fetching students:', error);
    toast.error('Failed to fetch students');
  } finally {
    setIsLoading(false);
  }
}, [pagination.page, pagination.limit, searchTerm, statusFilter, classFilter, sectionFilter]);

  // Fetch statistics
  const fetchStatistics = async () => {
  try {
    // Get school_id from localStorage
    const getSchoolId = () => {
      const userData = localStorage.getItem('user_data');
      if (userData) {
        try {
          const parsedUser = JSON.parse(userData);
          return parsedUser.school_id || parsedUser.schoolId;
        } catch (e) {
          console.error('Error parsing user data:', e);
        }
      }
      return null;
    };

    const schoolId = getSchoolId();
    
    if (!schoolId) {
      console.error('School ID not found for statistics');
      return;
    }

    // Add school_id to query params
    const response = await axios.get(`${API_BASE_URL}/students/statistics?school_id=${schoolId}`);
    if (response.data.success) {
      setStatistics(response.data.data);
    }
  } catch (error) {
    console.error('Error fetching statistics:', error);
  }
};

  // Initial fetch
  useEffect(() => {
    fetchStudents();
    fetchStatistics();
  }, [fetchStudents]);

  // Filter students locally for immediate UI updates
  useEffect(() => {
    let result = [...students];
    
    if (searchTerm) {
      result = result.filter(student =>
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.roll_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.parent_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (statusFilter !== 'all') {
      result = result.filter(student => student.status === statusFilter);
    }
    
    if (classFilter !== 'all') {
      result = result.filter(student => student.class === classFilter);
    }
    
    if (sectionFilter !== 'all') {
      result = result.filter(student => student.section === sectionFilter);
    }
    
    setFilteredStudents(result);
  }, [students, searchTerm, statusFilter, classFilter, sectionFilter]);

  // Status color mapping
  const getStatusColor = (status: Student['status']) => {
    const statusMap: Record<string, { bg: string; text: string; }> = {
      'performing': { bg: 'bg-green-100', text: 'text-green-800 dark:text-green-400' },
      'active': { bg: 'bg-green-100', text: 'text-green-800 dark:text-green-400' },
      'needs_attention': { bg: 'bg-yellow-100', text: 'text-yellow-800 dark:text-yellow-400' },
      'at_risk': { bg: 'bg-red-100', text: 'text-red-800 dark:text-red-400' },
      'inactive': { bg: 'bg-gray-100', text: 'text-gray-800 dark:text-gray-400' },
      'graduated': { bg: 'bg-blue-100', text: 'text-blue-800 dark:text-blue-400' },
      'transferred': { bg: 'bg-purple-100', text: 'text-purple-800 dark:text-purple-400' }
    };
    
    const colors = statusMap[status] || { bg: 'bg-gray-100', text: 'text-gray-800 dark:text-gray-400' };
    return `${colors.bg} ${colors.text} dark:bg-opacity-30`;
  };

  const getStatusIcon = (status: Student['status']) => {
    switch (status) {
      case 'performing':
      case 'active':
        return <CheckCircle className="w-4 h-4" />;
      case 'needs_attention':
        return <AlertCircle className="w-4 h-4" />;
      case 'at_risk':
        return <XCircle className="w-4 h-4" />;
      case 'graduated':
        return <CheckCircle className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  // Add new student
 const handleAddStudent = async () => {
  try {
    // Get school_id
    const getSchoolId = () => {
      const userData = localStorage.getItem('user_data');
      if (userData) {
        try {
          const parsedUser = JSON.parse(userData);
          return parsedUser.school_id || parsedUser.schoolId;
        } catch (e) {
          console.error('Error parsing user data:', e);
        }
      }
      return null;
    };

    const schoolId = getSchoolId();
    
    if (!schoolId) {
      toast.error('School ID not found. Please login again.');
      return;
    }

    // Add school_id to the new student data
    const studentData = {
      ...newStudent,
      school_id: schoolId // ✅ Add school_id
    };

    const response = await axios.post(`${API_BASE_URL}/students`, studentData);
    
    if (response.data.success) {
      toast.success('Student added successfully');
      setShowAddModal(false);
      setNewStudent({
        name: '',
        email: '',
        class: '',
        section: '',
        roll_number: '',
        phone: '',
        date_of_birth: '',
        gender: '',
        address: '',
        parent_name: '',
        parent_phone: '',
        parent_email: '',
        parent_occupation: '',
        blood_group: '',
        medical_conditions: '',
        attendance: 0,
        performance: 0,
        status: 'active' as const
      });
      fetchStudents();
      fetchStatistics();
    } else {
      toast.error(response.data.error || 'Failed to add student');
    }
  } catch (error: any) {
    console.error('Error adding student:', error);
    toast.error(error.response?.data?.error || 'Failed to add student');
  }
};

  // Update student
  const handleUpdateStudent = async () => {
  if (!selectedStudent) return;
  
  try {
    // Get school_id
    const getSchoolId = () => {
      const userData = localStorage.getItem('user_data');
      if (userData) {
        try {
          const parsedUser = JSON.parse(userData);
          return parsedUser.school_id || parsedUser.schoolId;
        } catch (e) {
          console.error('Error parsing user data:', e);
        }
      }
      return null;
    };

    const schoolId = getSchoolId();
    
    if (!schoolId) {
      toast.error('School ID not found. Please login again.');
      return;
    }

    const studentData = {
      ...editStudent,
      school_id: schoolId // ✅ Add school_id
    };

    const response = await axios.put(
      `${API_BASE_URL}/students/${selectedStudent._id}`,
      studentData
    );
    
    if (response.data.success) {
      toast.success('Student updated successfully');
      setShowEditModal(false);
      setSelectedStudent(null);
      fetchStudents();
    } else {
      toast.error(response.data.error || 'Failed to update student');
    }
  } catch (error: any) {
    console.error('Error updating student:', error);
    toast.error(error.response?.data?.error || 'Failed to update student');
  }
};

  // Delete student
  const handleDeleteStudent = async (studentId: string, studentName: string) => {
    if (!window.confirm(`Are you sure you want to delete ${studentName}?`)) {
      return;
    }
    
    try {
      setIsDeleting(true);
      const response = await axios.delete(`${API_BASE_URL}/students/${studentId}`);
      
      if (response.data.success) {
        toast.success('Student deleted successfully');
        fetchStudents();
        fetchStatistics();
        
        if (selectedStudent?._id === studentId) {
          setSelectedStudent(null);
        }
      } else {
        toast.error(response.data.error || 'Failed to delete student');
      }
    } catch (error: any) {
      console.error('Error deleting student:', error);
      toast.error(error.response?.data?.error || 'Failed to delete student');
    } finally {
      setIsDeleting(false);
    }
  };

  // Bulk import
const handleBulkImport = async () => {
  if (!importFile) {
    toast.error('Please select a file');
    return;
  }
  
  // Get school_id
  const getSchoolId = () => {
    const userData = localStorage.getItem('user_data');
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        return parsedUser.school_id || parsedUser.schoolId;
      } catch (e) {
        console.error('Error parsing user data:', e);
      }
    }
    return null;
  };

  const schoolId = getSchoolId();
  
  if (!schoolId) {
    toast.error('School ID not found. Please login again.');
    return;
  }

  const formData = new FormData();
  formData.append('file', importFile);
  formData.append('school_id', schoolId); // ✅ Add school_id to form data
  
  try {
    setIsImporting(true);
    const response = await axios.post(`${API_BASE_URL}/students/bulk-import`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    
    if (response.data.success) {
      toast.success(response.data.message);
      setShowBulkImportModal(false);
      setImportFile(null);
      fetchStudents();
      fetchStatistics();
    } else {
      toast.error(response.data.error || 'Failed to import students');
    }
  } catch (error: any) {
    console.error('Error importing students:', error);
    toast.error(error.response?.data?.error || 'Failed to import students');
  } finally {
    setIsImporting(false);
  }
};

  // Download template
  const handleDownloadTemplate = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/students/template`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'student_import_template.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error downloading template:', error);
      toast.error('Failed to download template');
    }
  };

  // Pagination
  const handlePageChange = (newPage: number) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  // Get unique classes and sections for filters
  const uniqueClasses = Array.from(new Set(students.map(s => s.class))).filter(Boolean);
  const uniqueSections = Array.from(new Set(students.map(s => s.section))).filter(Boolean);

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Student Management</h3>
            <p className="text-gray-600 dark:text-gray-400">Monitor and manage student progress</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={handleDownloadTemplate}
              className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center gap-2 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              <Download className="w-4 h-4" />
              Template
            </button>
            <button 
              onClick={() => setShowBulkImportModal(true)}
              className="px-4 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg flex items-center gap-2 hover:bg-blue-200 dark:hover:bg-blue-800/50 transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Import
            </button>
            <button 
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg flex items-center gap-2 hover:opacity-90 transition-opacity"
            >
              <Plus className="w-4 h-4" />
              Add Student
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search students by name, email, or roll number..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <select
              className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
            >
              <option value="all">All Classes</option>
              {uniqueClasses.map(cls => (
                <option key={cls} value={cls}>Class {cls}</option>
              ))}
            </select>
            <select
              className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
            >
              <option value="all">All Sections</option>
              {uniqueSections.map(sec => (
                <option key={sec} value={sec}>Section {sec}</option>
              ))}
            </select>
            <select
              className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="graduated">Graduated</option>
              <option value="transferred">Transferred</option>
            </select>
            <button 
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setClassFilter('all');
                setSectionFilter('all');
              }}
              className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center gap-2 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              <Filter className="w-4 h-4" />
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="py-12 text-center">
          <Loader className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading students...</p>
        </div>
      ) : (
        <>
          {/* Students Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Student</th>
                  <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Class & Section</th>
                  <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Performance</th>
                  <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Attendance</th>
                  <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Added On</th>
                  <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredStudents.map((student) => (
                  <tr 
                    key={student._id} 
                    className="hover:bg-gray-50 dark:hover:bg-gray-900/50 cursor-pointer transition-colors"
                    onClick={() => setSelectedStudent(student)}
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold mr-3">
                          {student.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">{student.name}</div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">{student.email}</div>
                          <div className="text-xs text-gray-400 dark:text-gray-500">ID: {student.student_id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-medium text-gray-900 dark:text-white">
                        Class {student.class} - {student.section}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        Roll: {student.roll_number}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center">
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mr-3">
                          <div 
                            className={`h-full rounded-full ${
                              student.performance >= 80 ? 'bg-green-500' :
                              student.performance >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${student.performance}%` }}
                          />
                        </div>
                        <span className={`text-sm font-medium ${
                          student.performance >= 80 ? 'text-green-600 dark:text-green-400' :
                          student.performance >= 60 ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400'
                        }`}>
                          {student.performance}%
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`text-sm font-medium ${
                        student.attendance >= 90 ? 'text-green-600 dark:text-green-400' :
                        student.attendance >= 75 ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400'
                      }`}>
                        {student.attendance}%
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(student.status)}`}>
                        {getStatusIcon(student.status)}
                        {student.status.charAt(0).toUpperCase() + student.status.slice(1).replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {formatDate(student.created_at)}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                        <button 
                          className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                          onClick={() => setSelectedStudent(student)}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button 
                          className="p-2 text-gray-600 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-900/30 rounded-lg transition-colors"
                          onClick={() => {
                            setEditStudent(student);
                            setShowEditModal(true);
                          }}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          className="p-2 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                          onClick={() => handleDeleteStudent(student._id, student.name)}
                          disabled={isDeleting}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredStudents.length === 0 && !isLoading && (
              <div className="py-12 text-center">
                <Users className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">No students found</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  {searchTerm ? `No students match "${searchTerm}"` : 'No students match the selected filters'}
                </p>
                {searchTerm && (
                  <button 
                    onClick={() => setSearchTerm('')}
                    className="text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Clear search
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Showing {(pagination.page - 1) * pagination.limit + 1} to{' '}
                  {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                  {pagination.total} students
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 1}
                    className="px-3 py-1 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    Previous
                  </button>
                  {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                    let pageNum;
                    if (pagination.pages <= 5) {
                      pageNum = i + 1;
                    } else if (pagination.page <= 3) {
                      pageNum = i + 1;
                    } else if (pagination.page >= pagination.pages - 2) {
                      pageNum = pagination.pages - 4 + i;
                    } else {
                      pageNum = pagination.page - 2 + i;
                    }
                    
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`px-3 py-1 rounded-lg ${
                          pagination.page === pageNum
                            ? 'bg-blue-500 text-white'
                            : 'border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page === pagination.pages}
                    className="px-3 py-1 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Statistics Footer */}
      {/* Statistics Footer */}
{statistics && (
  <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
    <div className="flex flex-wrap justify-between items-center text-sm text-gray-600 dark:text-gray-400">
      <div>
        Total Students: <span className="font-semibold text-gray-900 dark:text-white">{statistics.total_students || 0}</span>
        {' • '}Avg Performance: <span className="font-semibold text-gray-900 dark:text-white">
          {statistics.average_performance ? statistics.average_performance.toFixed(1) : '0.0'}%
        </span>
        {' • '}Avg Attendance: <span className="font-semibold text-gray-900 dark:text-white">
          {statistics.average_attendance ? statistics.average_attendance.toFixed(1) : '0.0'}%
        </span>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          <span>Active: {statistics.status_counts?.active || 0}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <span>Inactive: {statistics.status_counts?.inactive || 0}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-500"></div>
          <span>Graduated: {statistics.status_counts?.graduated || 0}</span>
        </div>
      </div>
    </div>
  </div>
)}

      {/* Add Student Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Add New Student</h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <XCircle className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={newStudent.name}
                    onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={newStudent.email}
                    onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Class *
                  </label>
                  <input
                    type="text"
                    value={newStudent.class}
                    onChange={(e) => setNewStudent({ ...newStudent, class: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Section *
                  </label>
                  <input
                    type="text"
                    value={newStudent.section}
                    onChange={(e) => setNewStudent({ ...newStudent, section: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                {/* Add more fields as needed */}
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddStudent}
                  className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:opacity-90 transition-opacity"
                >
                  Add Student
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Student Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Edit Student</h3>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <XCircle className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={editStudent.name || ''}
                    onChange={(e) => setEditStudent({ ...editStudent, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={editStudent.email || ''}
                    onChange={(e) => setEditStudent({ ...editStudent, email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Performance
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={editStudent.performance || 0}
                    onChange={(e) => setEditStudent({ ...editStudent, performance: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Attendance
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={editStudent.attendance || 0}
                    onChange={(e) => setEditStudent({ ...editStudent, attendance: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateStudent}
                  className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg hover:opacity-90 transition-opacity"
                >
                  Update Student
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Import Modal */}
      {showBulkImportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg max-w-md w-full">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Bulk Import Students</h3>
                <button
                  onClick={() => setShowBulkImportModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <XCircle className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Select Excel/CSV File
                </label>
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  Download the template first to ensure correct format.
                </p>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setShowBulkImportModal(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDownloadTemplate}
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  Download Template
                </button>
                <button
                  onClick={handleBulkImport}
                  disabled={!importFile || isImporting}
                  className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isImporting ? 'Importing...' : 'Import'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Selected Student Details Panel */}
      {selectedStudent && (
        <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white text-2xl font-bold">
                {selectedStudent.name.charAt(0)}
              </div>
              <div>
                <h4 className="text-xl font-bold text-gray-900 dark:text-white">{selectedStudent.name}</h4>
                <p className="text-gray-600 dark:text-gray-400">{selectedStudent.email}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Student ID: {selectedStudent.student_id}
                </p>
              </div>
            </div>
            <button 
              onClick={() => setSelectedStudent(null)}
              className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
              <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Performance</div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{selectedStudent.performance}%</div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2">
                <div 
                  className={`h-full rounded-full ${
                    selectedStudent.performance >= 80 ? 'bg-green-500' :
                    selectedStudent.performance >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${selectedStudent.performance}%` }}
                />
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
              <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Attendance</div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{selectedStudent.attendance}%</div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2">
                <div 
                  className={`h-full rounded-full ${
                    selectedStudent.attendance >= 90 ? 'bg-green-500' :
                    selectedStudent.attendance >= 75 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${selectedStudent.attendance}%` }}
                />
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
              <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Class & Section</div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {selectedStudent.class} - {selectedStudent.section}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                Roll Number: {selectedStudent.roll_number}
              </div>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button 
              onClick={() => {
                setEditStudent(selectedStudent);
                setShowEditModal(true);
              }}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg hover:opacity-90 transition-opacity"
            >
              Edit Student
            </button>
            <button 
              onClick={() => handleDeleteStudent(selectedStudent._id, selectedStudent.name)}
              disabled={isDeleting}
              className="px-4 py-2 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {isDeleting ? 'Deleting...' : 'Delete Student'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentManagement;
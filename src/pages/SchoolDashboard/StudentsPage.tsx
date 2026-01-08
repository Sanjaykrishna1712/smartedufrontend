import React, { useState, useEffect } from 'react';
import { 
  UserCircle, 
  Search, 
  Filter, 
  Download,
  Calendar,
  BookOpen,
  GraduationCap,
  Plus,
  Edit,
  Trash2,
  Eye,
  Mail,
  Phone,
  UserCheck,
  UserX,
  Upload,
  CheckCircle,
  XCircle,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Award,
  AlertCircle,
  Clock,
  Home,
  FileText,
  X
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../../components/UI/Button';
import Modal from '../../components/UI/Modal';
import Toast from '../../components/UI/Toast';
import { studentService } from '../../services/studentService';
import { useAuth } from '../../contexts/AuthContext';

interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  rollNumber: string;
  class: string;
  section: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  address: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  parentOccupation: string;
  admissionDate: string;
  attendance: number;
  performance: number;
  status: 'active' | 'inactive' | 'graduated' | 'transferred';
  bloodGroup?: string;
  medicalConditions?: string;
  profileImage?: string;
  school_id?: string;
}

const StudentsPage: React.FC = () => {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  
  // States
  const [students, setStudents] = useState<Student[]>([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
 
  // Form states
  const [newStudent, setNewStudent] = useState<Partial<Student>>({
    name: '',
    email: '',
    phone: '',
    rollNumber: '',
    class: '',
    section: '',
    dateOfBirth: '',
    gender: 'male',
    address: '',
    parentName: '',
    parentPhone: '',
    parentEmail: '',
    parentOccupation: '',
    admissionDate: new Date().toISOString().split('T')[0],
    attendance: 0,
    performance: 0,
    status: 'active',
    bloodGroup: '',
    medicalConditions: '',
    school_id: '',
  });

  // Filter states - REMOVE schoolId from here
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedSection, setSelectedSection] = useState<string>('all');
  // REMOVED: const [schoolId, setSchoolId] = useState<string>('');

  // UI states
  const [currentPage, setCurrentPage] = useState(1);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'rollNumber' | 'attendance' | 'performance'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Data
  const classes = ['all', '9', '10', '11', '12'];
  const sections = ['all', 'A', 'B', 'C', 'D'];
  const bloodGroups = ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  // Pagination
  const studentsPerPage = 800;
  
  // Get school_id from authenticated user
  const userSchoolId = user?.schoolId || user?.school_id || '';

  // Statistics (calculate from fetched data)
  const activeStudents = students.filter(s => s.status === 'active').length;
  const averageAttendance = students.length > 0 
    ? students.reduce((acc, s) => acc + s.attendance, 0) / students.length 
    : 0;
  const topPerformers = students.filter(s => s.performance >= 90).length;
  const graduatedStudents = students.filter(s => s.status === 'graduated').length;

  // Show loading state while auth is loading
  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Check if user is authenticated
  if (!isAuthenticated) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Authentication Required
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Please log in to access student management
        </p>
        <Link to="/login">
          <Button>
            Go to Login
          </Button>
        </Link>
      </div>
    );
  }

  // Check if user has a school assigned
  if (!userSchoolId) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          School Not Assigned
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Your account is not associated with a school. Please contact your administrator.
        </p>
      </div>
    );
  }

  const fetchStudents = async () => {
    try {
      if (!userSchoolId) {
        setToast({ 
          message: 'Unable to determine school. Please log in again.', 
          type: 'error' 
        });
        return;
      }

      const response = await studentService.getAllStudents({
        page: currentPage,
        limit: studentsPerPage,
        class: selectedClass !== 'all' ? selectedClass : undefined,
        section: selectedSection !== 'all' ? selectedSection : undefined,
        status: selectedStatus !== 'all' ? selectedStatus : undefined,
        search: searchTerm || undefined,
        school_id: userSchoolId // Use school_id from authenticated user
      });

      if (response.success) {
        const transformedData = response.data.map((student: any) => ({
          id: student._id || student.student_id,
          name: student.name,
          email: student.email,
          phone: student.phone,
          rollNumber: student.roll_number,
          class: student.class,
          section: student.section,
          dateOfBirth: student.date_of_birth,
          gender: student.gender,
          address: student.address,
          parentName: student.parent_name,
          parentPhone: student.parent_phone,
          parentEmail: student.parent_email,
          parentOccupation: student.parent_occupation,
          admissionDate: student.admission_date,
          attendance: student.attendance || 0,
          performance: student.performance || 0,
          status: student.status,
          bloodGroup: student.blood_group,
          medicalConditions: student.medical_conditions,
          profileImage: student.profile_image,
          school_id: student.school_id,
        }));
        
        setStudents(transformedData);
        setTotalStudents(response.pagination?.total || transformedData.length);
        
        if (response.pagination) {
          setTotalPages(response.pagination.pages || Math.ceil(response.pagination.total / studentsPerPage));
        }
      }
    } catch (error) {
      console.error('Error fetching students:', error);
      setToast({ message: 'Failed to fetch students', type: 'error' });
    }
  };

  useEffect(() => {
    if (userSchoolId && isAuthenticated) {
      fetchStudents();
    }
  }, [currentPage, selectedClass, selectedSection, selectedStatus, searchTerm, userSchoolId, isAuthenticated]);

  // Filter and sort students
  const filteredStudents = students
    .filter(student => {
      const matchesSearch = 
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.rollNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.parentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.parentPhone.includes(searchTerm);
      
      const matchesClass = 
        selectedClass === 'all' || 
        student.class === selectedClass;
      
      const matchesStatus = 
        selectedStatus === 'all' || 
        student.status === selectedStatus;

      const matchesSection = 
        selectedSection === 'all' || 
        student.section === selectedSection;
      
      return matchesSearch && matchesClass && matchesStatus && matchesSection;
    })
    .sort((a, b) => {
      if (sortBy === 'name') {
        return sortOrder === 'asc' 
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name);
      }
      if (sortBy === 'rollNumber') {
        return sortOrder === 'asc'
          ? a.rollNumber.localeCompare(b.rollNumber)
          : b.rollNumber.localeCompare(a.rollNumber);
      }
      if (sortBy === 'attendance') {
        return sortOrder === 'asc'
          ? a.attendance - b.attendance
          : b.attendance - a.attendance;
      }
      if (sortBy === 'performance') {
        return sortOrder === 'asc'
          ? a.performance - b.performance
          : b.performance - a.performance;
      }
      return 0;
    });

  // Get current page students
  const indexOfLastStudent = currentPage * studentsPerPage;
  const indexOfFirstStudent = indexOfLastStudent - studentsPerPage;
  const currentStudents = filteredStudents.slice(indexOfFirstStudent, indexOfLastStudent);

  const handleAddStudent = async () => {
    // Validate required fields - REMOVE school_id from validation since it's auto-populated
    if (!newStudent.name || !newStudent.email || !newStudent.class || !newStudent.section) {
      setToast({ 
        message: 'Please fill all required fields', 
        type: 'error' 
      });
      return;
    }

    try {
      const studentData = {
        name: newStudent.name,
        email: newStudent.email,
        phone: newStudent.phone || '',
        class: newStudent.class,
        section: newStudent.section,
        roll_number: newStudent.rollNumber || '',
        date_of_birth: newStudent.dateOfBirth || '',
        gender: newStudent.gender || 'male',
        address: newStudent.address || '',
        parent_name: newStudent.parentName || '',
        parent_phone: newStudent.parentPhone || '',
        parent_email: newStudent.parentEmail || '',
        parent_occupation: newStudent.parentOccupation || '',
        blood_group: newStudent.bloodGroup || '',
        medical_conditions: newStudent.medicalConditions || '',
        admission_date: newStudent.admissionDate || new Date().toISOString().split('T')[0],
        attendance: newStudent.attendance || 0,
        performance: newStudent.performance || 0,
        status: newStudent.status || 'active',
        school_id: userSchoolId, // Auto-populate from user context
      };

      console.log('📤 Adding student with school_id:', studentData.school_id);

      const response = await studentService.addStudent(studentData);
      
      if (response.success) {
        setShowAddModal(false);
        resetForm();
        setToast({ 
          message: `Student added successfully!`, 
          type: 'success' 
        });
        fetchStudents();
      } else {
        setToast({ 
          message: response.error || 'Failed to add student', 
          type: 'error' 
        });
      }
    } catch (error: any) {
      setToast({ 
        message: error.message || 'Failed to add student', 
        type: 'error' 
      });
      console.error('Error adding student:', error);
    }
  };

  const handleEditStudent = async () => {
    if (!selectedStudent || !newStudent.name || !newStudent.email || !newStudent.rollNumber) {
      setToast({ message: 'Please fill all required fields', type: 'error' });
      return;
    }

    try {
      const studentData = {
        name: newStudent.name,
        email: newStudent.email,
        phone: newStudent.phone || '',
        class: newStudent.class,
        section: newStudent.section,
        roll_number: newStudent.rollNumber,
        date_of_birth: newStudent.dateOfBirth || '',
        gender: newStudent.gender || 'male',
        address: newStudent.address || '',
        parent_name: newStudent.parentName || '',
        parent_phone: newStudent.parentPhone || '',
        parent_email: newStudent.parentEmail || '',
        parent_occupation: newStudent.parentOccupation || '',
        blood_group: newStudent.bloodGroup || '',
        medical_conditions: newStudent.medicalConditions || '',
        admission_date: newStudent.admissionDate || new Date().toISOString().split('T')[0],
        attendance: newStudent.attendance || 0,
        performance: newStudent.performance || 0,
        status: newStudent.status || 'active',
        school_id: userSchoolId, // Use school_id from user context
      };

      const response = await studentService.updateStudent(selectedStudent.id, studentData);
      
      if (response.success) {
        setShowEditModal(false);
        resetForm();
        setToast({ message: 'Student updated successfully!', type: 'success' });
        fetchStudents();
      } else {
        setToast({ message: response.error || 'Failed to update student', type: 'error' });
      }
    } catch (error) {
      setToast({ message: 'Failed to update student', type: 'error' });
      console.error('Error updating student:', error);
    }
  };

  const handleDeleteStudent = async () => {
    if (!selectedStudent) return;

    try {
      const response = await studentService.deleteStudent(selectedStudent.id);
      
      if (response.success) {
        setShowDeleteModal(false);
        setToast({ message: 'Student deleted successfully!', type: 'success' });
        fetchStudents();
      } else {
        setToast({ message: response.error || 'Failed to delete student', type: 'error' });
      }
    } catch (error) {
      setToast({ message: 'Failed to delete student', type: 'error' });
      console.error('Error deleting student:', error);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedStudents.length === 0) {
      setToast({ message: 'Please select students to delete', type: 'error' });
      return;
    }

    try {
      const response = await studentService.bulkDeleteStudents(selectedStudents);
      
      if (response.success) {
        setSelectedStudents([]);
        setShowBulkActions(false);
        setToast({ message: `Deleted ${selectedStudents.length} students successfully!`, type: 'success' });
        fetchStudents();
      } else {
        setToast({ message: response.error || 'Failed to delete students', type: 'error' });
      }
    } catch (error) {
      setToast({ message: 'Failed to delete students', type: 'error' });
      console.error('Error bulk deleting students:', error);
    }
  };

  const handleImportStudents = async () => {
    if (!importFile) {
      setToast({ message: 'Please select a file to import', type: 'error' });
      return;
    }

    // Use school_id from user context
    if (!userSchoolId) {
      setToast({ message: 'School ID is required for import', type: 'error' });
      return;
    }

    setIsUploading(true);
    
    try {
      const response = await studentService.bulkImportStudents(importFile, userSchoolId);
      
      if (response.success) {
        setShowImportModal(false);
        setImportFile(null);
        setIsUploading(false);
        
        setToast({ 
          message: `Successfully imported ${response.data.success_count} students. ${response.data.email_sent_count} emails sent.`, 
          type: 'success' 
        });
        
        // Refresh the student list
        fetchStudents();
      } else {
        setIsUploading(false);
        
        // Show detailed error if available
        let errorMessage = response.error || 'Failed to import students';
        
        if (response.data?.errors && response.data.errors.length > 0) {
          errorMessage += `. Errors: ${response.data.errors.slice(0, 3).join(', ')}`;
        }
        
        setToast({ 
          message: errorMessage, 
          type: 'error' 
        });
      }
    } catch (error: any) {
      setIsUploading(false);
      setToast({ 
        message: error.message || 'Failed to import students', 
        type: 'error' 
      });
      console.error('Error importing students:', error);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      await studentService.downloadTemplate();
      setToast({ 
        message: 'Template downloaded successfully! Open it to see the correct column format.', 
        type: 'success' 
      });
    } catch (error) {
      setToast({ 
        message: 'Failed to download template', 
        type: 'error' 
      });
      console.error('Error downloading template:', error);
    }
  };

  const handleExportCSV = () => {
    const headers = ['ID,Name,Email,Phone,Roll Number,Class,Section,Date of Birth,Gender,Address,Parent Name,Parent Phone,Parent Email,Parent Occupation,Admission Date,Attendance,Performance,Status,Blood Group,Medical Conditions,School ID'];
    const csvContent = students.map(student =>
      `${student.id},${student.name},${student.email},${student.phone},${student.rollNumber},${student.class},${student.section},${student.dateOfBirth},${student.gender},${student.address},${student.parentName},${student.parentPhone},${student.parentEmail},${student.parentOccupation},${student.admissionDate},${student.attendance},${student.performance},${student.status},${student.bloodGroup || ''},${student.medicalConditions || ''},${student.school_id || ''}`
    ).join('\n');
    
    const blob = new Blob([headers.join('\n') + '\n' + csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `students_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    setToast({ message: 'Students exported successfully!', type: 'success' });
  };

  const handleStatusToggle = async (studentId: string, newStatus: Student['status']) => {
    try {
      const response = await studentService.updateStudentStatus(studentId, newStatus);
      
      if (response.success) {
        setToast({ message: 'Student status updated!', type: 'success' });
        fetchStudents();
      } else {
        setToast({ message: response.error || 'Failed to update status', type: 'error' });
      }
    } catch (error) {
      setToast({ message: 'Failed to update status', type: 'error' });
      console.error('Error updating status:', error);
    }
  };

  const resetForm = () => {
    setNewStudent({
      name: '',
      email: '',
      phone: '',
      rollNumber: '',
      class: '',
      section: '',
      dateOfBirth: '',
      gender: 'male',
      address: '',
      parentName: '',
      parentPhone: '',
      parentEmail: '',
      parentOccupation: '',
      admissionDate: new Date().toISOString().split('T')[0],
      attendance: 0,
      performance: 0,
      status: 'active',
      bloodGroup: '',
      medicalConditions: '',
      school_id: userSchoolId, // Auto-populate with user's school_id
    });
  };

  const openViewModal = (student: Student) => {
    setSelectedStudent(student);
    setShowViewModal(true);
  };

  const openEditModal = (student: Student) => {
    setSelectedStudent(student);
    setNewStudent({
      name: student.name,
      email: student.email,
      phone: student.phone,
      rollNumber: student.rollNumber,
      class: student.class,
      section: student.section,
      dateOfBirth: student.dateOfBirth,
      gender: student.gender,
      address: student.address,
      parentName: student.parentName,
      parentPhone: student.parentPhone,
      parentEmail: student.parentEmail,
      parentOccupation: student.parentOccupation,
      admissionDate: student.admissionDate,
      attendance: student.attendance,
      performance: student.performance,
      status: student.status,
      bloodGroup: student.bloodGroup,
      medicalConditions: student.medicalConditions,
      school_id: student.school_id,
    });
    setShowEditModal(true);
  };

  const openDeleteModal = (student: Student) => {
    setSelectedStudent(student);
    setShowDeleteModal(true);
  };

  const toggleStudentSelection = (studentId: string) => {
    setSelectedStudents(prev =>
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const selectAllStudents = () => {
    if (selectedStudents.length === currentStudents.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(currentStudents.map(s => s.id));
    }
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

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
            Student Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage student records and information. Total: {totalStudents} students
          </p>
          <div className="flex items-center mt-1 text-sm text-gray-500 dark:text-gray-400">
            <GraduationCap className="h-4 w-4 mr-2" />
            School: {user?.schoolName || userSchoolId}
          </div>
        </div>
        <div className="flex flex-wrap gap-3 mt-4 md:mt-0">
          <Button
            variant="outline"
            onClick={() => setShowImportModal(true)}
          >
            <Upload className="h-5 w-5 mr-2" />
            Import
          </Button>
          <Button
            variant="outline"
            onClick={handleExportCSV}
          >
            <Download className="h-5 w-5 mr-2" />
            Export
          </Button>
          {selectedStudents.length > 0 && (
            <Button
              variant="danger"
              onClick={() => setShowBulkActions(true)}
            >
              <Trash2 className="h-5 w-5 mr-2" />
              Bulk Actions ({selectedStudents.length})
            </Button>
          )}
          <Button onClick={() => setShowAddModal(true)}>
            <UserCircle className="h-5 w-5 mr-2" />
            Add Student
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Students</p>
              <p className="text-2xl font-bold mt-1">{totalStudents}</p>
            </div>
            <UserCircle className="h-8 w-8 opacity-80" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Active Students</p>
              <p className="text-2xl font-bold mt-1">{activeStudents}</p>
            </div>
            <UserCheck className="h-8 w-8 opacity-80" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Avg Attendance</p>
              <p className="text-2xl font-bold mt-1">{averageAttendance.toFixed(1)}%</p>
            </div>
            <Calendar className="h-8 w-8 opacity-80" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Top Performers</p>
              <p className="text-2xl font-bold mt-1">{topPerformers}</p>
            </div>
            <Award className="h-8 w-8 opacity-80" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Graduated</p>
              <p className="text-2xl font-bold mt-1">{graduatedStudents}</p>
            </div>
            <GraduationCap className="h-8 w-8 opacity-80" />
          </div>
        </div>
      </div>

      {/* Filters and Search - UPDATED WITHOUT SCHOOL FILTER */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
          <div className="flex-1 max-w-xl">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search students by name, roll number, email, or parent..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            {/* School display - READ ONLY */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <GraduationCap className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="text"
                value={user?.schoolName || userSchoolId || 'No school assigned'}
                readOnly
                className="pl-10 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300 w-40 cursor-not-allowed"
                title="Your assigned school"
              />
            </div>
            
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {classes.map((cls) => (
                <option key={cls} value={cls}>
                  {cls === 'all' ? 'All Classes' : `Class ${cls}`}
                </option>
              ))}
            </select>
            
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {sections.map((section) => (
                <option key={section} value={section}>
                  {section === 'all' ? 'All Sections' : `Section ${section}`}
                </option>
              ))}
            </select>
            
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="graduated">Graduated</option>
              <option value="transferred">Transferred</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="name">Sort by Name</option>
              <option value="rollNumber">Sort by Roll No.</option>
              <option value="attendance">Sort by Attendance</option>
              <option value="performance">Sort by Performance</option>
            </select>

            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
              title={sortOrder === 'asc' ? 'Ascending' : 'Descending'}
            >
              {sortOrder === 'asc' ? 'A-Z' : 'Z-A'}
            </button>
          </div>
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider w-12">
                  <input
                    type="checkbox"
                    checked={selectedStudents.length === currentStudents.length && currentStudents.length > 0}
                    onChange={selectAllStudents}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Student
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Class & Section
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Parent Info
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Attendance
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Performance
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
              {currentStudents.length > 0 ? (
                currentStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedStudents.includes(student.id)}
                        onChange={() => toggleStudentSelection(student.id)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                          <span className="text-green-600 dark:text-green-300 font-semibold">
                            {student.name.charAt(0)}
                          </span>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {student.name}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            Roll: {student.rollNumber}
                          </div>
                          <div className="text-xs text-gray-400 dark:text-gray-500">
                            {student.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <BookOpen className="h-4 w-4 mr-2 text-gray-400" />
                        <span className="text-sm text-gray-900 dark:text-white">
                          Class {student.class} - {student.section}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Admitted: {new Date(student.admissionDate).toLocaleDateString()}
                      </div>
                      {student.school_id && (
                        <div className="text-xs text-gray-400 dark:text-gray-400 mt-1">
                          School ID: {student.school_id}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm text-gray-900 dark:text-white">
                          {student.parentName}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {student.parentPhone}
                        </div>
                        <div className="text-xs text-gray-400 dark:text-gray-500">
                          {student.parentOccupation}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                          <div 
                            className={`h-2.5 rounded-full ${
                              student.attendance >= 90 ? 'bg-green-600' :
                              student.attendance >= 75 ? 'bg-yellow-500' : 'bg-red-600'
                            }`}
                            style={{ width: `${student.attendance}%` }}
                          ></div>
                        </div>
                        <span className="ml-2 text-sm font-medium text-gray-900 dark:text-white">
                          {student.attendance}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                          <div 
                            className={`h-2.5 rounded-full ${
                              student.performance >= 90 ? 'bg-green-600' :
                              student.performance >= 75 ? 'bg-yellow-500' : 'bg-red-600'
                            }`}
                            style={{ width: `${student.performance}%` }}
                          ></div>
                        </div>
                        <span className="ml-2 text-sm font-medium text-gray-900 dark:text-white">
                          {student.performance}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          student.status === 'active'
                            ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-300'
                            : student.status === 'graduated'
                            ? 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300'
                            : student.status === 'transferred'
                            ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-300'
                            : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-300'
                        }`}>
                          {student.status.charAt(0).toUpperCase() + student.status.slice(1)}
                        </span>
                        <button
                          onClick={() => handleStatusToggle(student.id, student.status === 'active' ? 'inactive' : 'active')}
                          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                          title="Toggle Status"
                        >
                          {student.status === 'active' ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-3">
                        <button 
                          onClick={() => openViewModal(student)}
                          className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                          title="View Details"
                        >
                          <Eye className="h-5 w-5" />
                        </button>
                        <button 
                          onClick={() => openEditModal(student)}
                          className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                          title="Edit"
                        >
                          <Edit className="h-5 w-5" />
                        </button>
                        <button 
                          onClick={() => openDeleteModal(student)}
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
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <div className="text-gray-500 dark:text-gray-400">
                      <UserCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p className="text-lg">No students found</p>
                      <p className="text-sm mt-1">Try adjusting your search or filters</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredStudents.length > 0 && (
          <div className="bg-gray-50 dark:bg-gray-700 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-gray-200 dark:border-gray-600">
            <div className="mb-4 sm:mb-0">
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Showing <span className="font-medium">{indexOfFirstStudent + 1}</span> to{' '}
                <span className="font-medium">
                  {Math.min(indexOfLastStudent, filteredStudents.length)}
                </span>{' '}
                of <span className="font-medium">{filteredStudents.length}</span> students
              </p>
              {selectedStudents.length > 0 && (
                <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                  {selectedStudents.length} students selected
                </p>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="relative inline-flex items-center px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </button>
              
              <div className="flex items-center space-x-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`px-3 py-1.5 text-sm font-medium rounded-md ${
                        currentPage === pageNum
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                
                {totalPages > 5 && currentPage < totalPages - 2 && (
                  <>
                    <span className="px-2 text-gray-500">...</span>
                    <button
                      onClick={() => setCurrentPage(totalPages)}
                      className="px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
                    >
                      {totalPages}
                    </button>
                  </>
                )}
              </div>
              
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="relative inline-flex items-center px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Student Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          resetForm();
        }}
        title="Add New Student"
        size="lg"
      >
        <div className="space-y-6">
          {/* Personal Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Personal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={newStudent.name || ''}
                  onChange={(e) => setNewStudent({...newStudent, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="Emma Wilson"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={newStudent.email || ''}
                  onChange={(e) => setNewStudent({...newStudent, email: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="emma.wilson@school.edu"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={newStudent.phone || ''}
                  onChange={(e) => setNewStudent({...newStudent, phone: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="+1 (555) 123-4567"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Roll Number *
                </label>
                <input
                  type="text"
                  value={newStudent.rollNumber || ''}
                  onChange={(e) => setNewStudent({...newStudent, rollNumber: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="2024001"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Class *
                </label>
                <select
                  value={newStudent.class || ''}
                  onChange={(e) => setNewStudent({...newStudent, class: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select Class</option>
                  {classes.filter(c => c !== 'all').map(cls => (
                    <option key={cls} value={cls}>Class {cls}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Section *
                </label>
                <select
                  value={newStudent.section || ''}
                  onChange={(e) => setNewStudent({...newStudent, section: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select Section</option>
                  <option value="A">Section A</option>
                  <option value="B">Section B</option>
                  <option value="C">Section C</option>
                  <option value="D">Section D</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={newStudent.dateOfBirth || ''}
                  onChange={(e) => setNewStudent({...newStudent, dateOfBirth: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Gender
                </label>
                <select
                  value={newStudent.gender || 'male'}
                  onChange={(e) => setNewStudent({...newStudent, gender: e.target.value as 'male' | 'female' | 'other'})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Blood Group
                </label>
                <select
                  value={newStudent.bloodGroup || ''}
                  onChange={(e) => setNewStudent({...newStudent, bloodGroup: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Blood Group</option>
                  {bloodGroups.map(bg => (
                    <option key={bg} value={bg}>{bg || 'Not Specified'}</option>
                  ))}
                </select>
              </div>
              {/* School ID Display - Read Only */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    School
                  </label>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    Auto-assigned
                  </span>
                </div>
                <div className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                  {user?.schoolName || userSchoolId}
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Student will be added to {user?.schoolName || userSchoolId}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Admission Date
                </label>
                <input
                  type="date"
                  value={newStudent.admissionDate || new Date().toISOString().split('T')[0]}
                  onChange={(e) => setNewStudent({...newStudent, admissionDate: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Address
              </label>
              <textarea
                value={newStudent.address || ''}
                onChange={(e) => setNewStudent({...newStudent, address: e.target.value})}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                placeholder="Full residential address"
              />
            </div>
            
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Medical Conditions
              </label>
              <textarea
                value={newStudent.medicalConditions || ''}
                onChange={(e) => setNewStudent({...newStudent, medicalConditions: e.target.value})}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                placeholder="Any known medical conditions or allergies"
              />
            </div>
          </div>

          {/* Parent/Guardian Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Parent/Guardian Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Parent Name *
                </label>
                <input
                  type="text"
                  value={newStudent.parentName || ''}
                  onChange={(e) => setNewStudent({...newStudent, parentName: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="John Wilson"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Parent Phone *
                </label>
                <input
                  type="tel"
                  value={newStudent.parentPhone || ''}
                  onChange={(e) => setNewStudent({...newStudent, parentPhone: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="+1 (555) 987-6543"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Parent Email
                </label>
                <input
                  type="email"
                  value={newStudent.parentEmail || ''}
                  onChange={(e) => setNewStudent({...newStudent, parentEmail: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="john.wilson@email.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Parent Occupation
                </label>
                <input
                  type="text"
                  value={newStudent.parentOccupation || ''}
                  onChange={(e) => setNewStudent({...newStudent, parentOccupation: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="Occupation"
                />
              </div>
            </div>
          </div>

          {/* Academic Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Academic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Attendance (%)
                </label>
                <input
                  type="number"
                  value={newStudent.attendance || 0}
                  onChange={(e) => setNewStudent({...newStudent, attendance: parseFloat(e.target.value) || 0})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  min="0"
                  max="100"
                  step="0.1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Performance (%)
                </label>
                <input
                  type="number"
                  value={newStudent.performance || 0}
                  onChange={(e) => setNewStudent({...newStudent, performance: parseFloat(e.target.value) || 0})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  min="0"
                  max="100"
                  step="0.1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Status
                </label>
                <select
                  value={newStudent.status || 'active'}
                  onChange={(e) => setNewStudent({...newStudent, status: e.target.value as Student['status']})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="graduated">Graduated</option>
                  <option value="transferred">Transferred</option>
                </select>
              </div>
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
            <Button onClick={handleAddStudent}>
              <Plus className="h-5 w-5 mr-2" />
              Add Student
            </Button>
          </div>
        </div>
      </Modal>

      {/* Edit Student Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          resetForm();
        }}
        title="Edit Student"
        size="lg"
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Full Name *
              </label>
              <input
                type="text"
                value={newStudent.name}
                onChange={(e) => setNewStudent({...newStudent, name: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email Address *
              </label>
              <input
                type="email"
                value={newStudent.email}
                onChange={(e) => setNewStudent({...newStudent, email: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Roll Number *
              </label>
              <input
                type="text"
                value={newStudent.rollNumber}
                onChange={(e) => setNewStudent({...newStudent, rollNumber: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Class *
              </label>
              <select
                value={newStudent.class}
                onChange={(e) => setNewStudent({...newStudent, class: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Class</option>
                {classes.filter(c => c !== 'all').map(cls => (
                  <option key={cls} value={cls}>Class {cls}</option>
                ))}
              </select>
            </div>
            {/* School Display - Read Only in Edit Modal */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  School
                </label>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  Cannot be changed
                </span>
              </div>
              <div className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                {user?.schoolName || userSchoolId || selectedStudent?.school_id}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Parent Information
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Parent Name
                </label>
                <input
                  type="text"
                  value={newStudent.parentName}
                  onChange={(e) => setNewStudent({...newStudent, parentName: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Parent Phone
                </label>
                <input
                  type="tel"
                  value={newStudent.parentPhone}
                  onChange={(e) => setNewStudent({...newStudent, parentPhone: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Attendance (%)
              </label>
              <input
                type="number"
                value={newStudent.attendance}
                onChange={(e) => setNewStudent({...newStudent, attendance: parseFloat(e.target.value) || 0})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                min="0"
                max="100"
                step="0.1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Performance (%)
              </label>
              <input
                type="number"
                value={newStudent.performance}
                onChange={(e) => setNewStudent({...newStudent, performance: parseFloat(e.target.value) || 0})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                min="0"
                max="100"
                step="0.1"
              />
            </div>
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
                  checked={newStudent.status === 'active'}
                  onChange={(e) => setNewStudent({...newStudent, status: e.target.value as any})}
                  className="mr-2"
                />
                <span className="text-sm">Active</span>
              </label>
              <label className="inline-flex items-center mr-4">
                <input
                  type="radio"
                  name="edit-status"
                  value="inactive"
                  checked={newStudent.status === 'inactive'}
                  onChange={(e) => setNewStudent({...newStudent, status: e.target.value as any})}
                  className="mr-2"
                />
                <span className="text-sm">Inactive</span>
              </label>
              <label className="inline-flex items-center mr-4">
                <input
                  type="radio"
                  name="edit-status"
                  value="graduated"
                  checked={newStudent.status === 'graduated'}
                  onChange={(e) => setNewStudent({...newStudent, status: e.target.value as any})}
                  className="mr-2"
                />
                <span className="text-sm">Graduated</span>
              </label>
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  name="edit-status"
                  value="transferred"
                  checked={newStudent.status === 'transferred'}
                  onChange={(e) => setNewStudent({...newStudent, status: e.target.value as any})}
                  className="mr-2"
                />
                <span className="text-sm">Transferred</span>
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
            <Button onClick={handleEditStudent}>
              <CheckCircle className="h-5 w-5 mr-2" />
              Update Student
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Student"
        size="sm"
      >
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900 mb-4">
            <Trash2 className="h-6 w-6 text-red-600 dark:text-red-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Delete {selectedStudent?.name}?
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            Are you sure you want to delete this student? All records and data will be permanently removed.
            This action cannot be undone.
          </p>
          <div className="flex justify-center space-x-3">
            <Button
              variant="outline"
              onClick={() => setShowDeleteModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDeleteStudent}
            >
              <Trash2 className="h-5 w-5 mr-2" />
              Delete Student
            </Button>
          </div>
        </div>
      </Modal>

      {/* Bulk Actions Modal */}
      <Modal
        isOpen={showBulkActions}
        onClose={() => setShowBulkActions(false)}
        title="Bulk Actions"
        size="sm"
      >
        <div className="space-y-4">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {selectedStudents.length} Students Selected
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              What would you like to do with these students?
            </p>
          </div>

          <div className="space-y-3">
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={async () => {
                try {
                  const response = await studentService.bulkUpdateStatus(selectedStudents, 'active');
                  if (response.success) {
                    setSelectedStudents([]);
                    setShowBulkActions(false);
                    setToast({ message: 'Marked as active successfully!', type: 'success' });
                    fetchStudents();
                  }
                } catch (error) {
                  setToast({ message: 'Failed to update status', type: 'error' });
                }
              }}
            >
              <UserCheck className="h-4 w-4 mr-2" />
              Mark as Active
            </Button>

            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={async () => {
                try {
                  const response = await studentService.bulkUpdateStatus(selectedStudents, 'inactive');
                  if (response.success) {
                    setSelectedStudents([]);
                    setShowBulkActions(false);
                    setToast({ message: 'Marked as inactive successfully!', type: 'success' });
                    fetchStudents();
                  }
                } catch (error) {
                  setToast({ message: 'Failed to update status', type: 'error' });
                }
              }}
            >
              <UserX className="h-4 w-4 mr-2" />
              Mark as Inactive
            </Button>
            
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={() => {
                const selectedData = students.filter(s => selectedStudents.includes(s.id));
                const headers = ['ID,Name,Email,Phone,Roll Number,Class,Section,Status,School ID'];
                const csvContent = selectedData.map(student =>
                  `${student.id},${student.name},${student.email},${student.phone},${student.rollNumber},${student.class},${student.section},${student.status},${student.school_id || ''}`
                ).join('\n');
                
                const blob = new Blob([headers.join('\n') + '\n' + csvContent], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `selected_students_${new Date().toISOString().split('T')[0]}.csv`;
                a.click();
                window.URL.revokeObjectURL(url);
                
                setShowBulkActions(false);
                setToast({ message: 'Selected students exported!', type: 'success' });
              }}
            >
              <Download className="h-4 w-4 mr-2" />
              Export Selected
            </Button>
            
            <Button
              variant="danger"
              className="w-full justify-start"
              onClick={handleBulkDelete}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Selected ({selectedStudents.length})
            </Button>
          </div>

          <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              variant="outline"
              onClick={() => {
                setShowBulkActions(false);
                setSelectedStudents([]);
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>

      {/* View Student Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Student Details"
        size="lg"
      >
        {selectedStudent && (
          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-4">
                <div className="h-16 w-16 flex-shrink-0 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                  <span className="text-green-600 dark:text-green-300 text-2xl font-bold">
                    {selectedStudent.name.charAt(0)}
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    {selectedStudent.name}
                  </h3>
                  <div className="flex items-center mt-1 space-x-3">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Roll: {selectedStudent.rollNumber}
                    </span>
                    <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                      selectedStudent.status === 'active'
                        ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-300'
                        : selectedStudent.status === 'graduated'
                        ? 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300'
                        : selectedStudent.status === 'transferred'
                        ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-300'
                        : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-300'
                    }`}>
                      {selectedStudent.status.charAt(0).toUpperCase() + selectedStudent.status.slice(1)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500 dark:text-gray-400">Student ID</p>
                <p className="font-medium text-gray-900 dark:text-white">{selectedStudent.id}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 block">
                    Personal Information
                  </label>
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Date of Birth</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {new Date(selectedStudent.dateOfBirth).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Gender</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white capitalize">
                          {selectedStudent.gender}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Age</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {Math.floor((new Date().getTime() - new Date(selectedStudent.dateOfBirth).getTime()) / 3.15576e+10)} years
                        </p>
                      </div>
                      {selectedStudent.bloodGroup && (
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Blood Group</p>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {selectedStudent.bloodGroup}
                          </p>
                        </div>
                      )}
                      {selectedStudent.school_id && (
                        <div className="col-span-2">
                          <p className="text-xs text-gray-500 dark:text-gray-400">School ID</p>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {selectedStudent.school_id}
                          </p>
                        </div>
                      )}
                    </div>
                    
                    <div>
                      <div className="flex items-start">
                        <Home className="h-4 w-4 mr-2 mt-0.5 text-gray-400" />
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Address</p>
                          <p className="text-sm text-gray-900 dark:text-white">
                            {selectedStudent.address}
                          </p>
                        </div>
                      </div>
                    </div>

                    {selectedStudent.medicalConditions && (
                      <div>
                        <div className="flex items-start">
                          <AlertCircle className="h-4 w-4 mr-2 mt-0.5 text-gray-400" />
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Medical Conditions</p>
                            <p className="text-sm text-gray-900 dark:text-white">
                              {selectedStudent.medicalConditions}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 block">
                    Contact Information
                  </label>
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 space-y-2">
                    <div className="flex items-center">
                      <Mail className="h-4 w-4 mr-2 text-gray-400" />
                      <a 
                        href={`mailto:${selectedStudent.email}`}
                        className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {selectedStudent.email}
                      </a>
                    </div>
                    <div className="flex items-center">
                      <Phone className="h-4 w-4 mr-2 text-gray-400" />
                      <a 
                        href={`tel:${selectedStudent.phone}`}
                        className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {selectedStudent.phone}
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 block">
                    Academic Information
                  </label>
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Class & Section</p>
                        <p className="text-lg font-bold text-gray-900 dark:text-white">
                          Class {selectedStudent.class} - {selectedStudent.section}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Admission Date</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {new Date(selectedStudent.admissionDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    
                    <div className="mt-4 space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600 dark:text-gray-400">Attendance</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {selectedStudent.attendance}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${
                              selectedStudent.attendance >= 90 ? 'bg-green-600' :
                              selectedStudent.attendance >= 75 ? 'bg-yellow-500' : 'bg-red-600'
                            }`}
                            style={{ width: `${selectedStudent.attendance}%` }}
                          ></div>
                        </div>
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600 dark:text-gray-400">Performance</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {selectedStudent.performance}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${
                              selectedStudent.performance >= 90 ? 'bg-green-600' :
                              selectedStudent.performance >= 75 ? 'bg-yellow-500' : 'bg-red-600'
                            }`}
                            style={{ width: `${selectedStudent.performance}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 block">
                    Parent/Guardian Information
                  </label>
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 space-y-2">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedStudent.parentName}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {selectedStudent.parentOccupation}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center text-sm">
                        <Phone className="h-3 w-3 mr-2 text-gray-400" />
                        <a 
                          href={`tel:${selectedStudent.parentPhone}`}
                          className="text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          {selectedStudent.parentPhone}
                        </a>
                      </div>
                      <div className="flex items-center text-sm">
                        <Mail className="h-3 w-3 mr-2 text-gray-400" />
                        <a 
                          href={`mailto:${selectedStudent.parentEmail}`}
                          className="text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          {selectedStudent.parentEmail}
                        </a>
                      </div>
                    </div>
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
                  openEditModal(selectedStudent);
                }}
              >
                <Edit className="h-5 w-5 mr-2" />
                Edit Student
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Import Students Modal */}
      <Modal
        isOpen={showImportModal}
        onClose={() => {
          setShowImportModal(false);
          setImportFile(null);
        }}
        title="Import Students"
        size="md"
      >
        <div className="space-y-4">
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
            <h4 className="font-medium text-blue-800 dark:text-blue-300 mb-2">
              Import Instructions
            </h4>
            <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1">
              <li>• Supported formats: Excel (.xlsx, .xls) or CSV</li>
              <li>• Required columns: <strong>name, email, class, section</strong> (lowercase)</li>
              <li>• Optional columns: roll_number, phone, date_of_birth, gender, address, parent_name, parent_phone, parent_email, parent_occupation, blood_group, medical_conditions, admission_date, attendance, performance, status</li>
              <li>• Maximum file size: 10MB</li>
              <li>• All dates should be in YYYY-MM-DD format</li>
              <li>• School ID is required for import</li>
            </ul>
          </div>

          {/* School ID field - Read Only since it comes from user context */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                School
              </label>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Auto-assigned
              </span>
            </div>
            <div className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
              {user?.schoolName || userSchoolId}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              All imported students will be added to {user?.schoolName || userSchoolId}
            </p>
          </div>

          {/* File Upload Section */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Upload File
            </label>
            <div 
              className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-blue-500 dark:hover:border-blue-400 transition-colors cursor-pointer"
              onClick={() => document.getElementById('file-upload-input')?.click()}
            >
              <input
                id="file-upload-input"
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setImportFile(file);
                    console.log('File selected:', file.name, file.type, file.size);
                  }
                }}
                className="hidden"
              />
              
              {importFile ? (
                <div className="space-y-2">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto" />
                  <p className="font-medium text-gray-900 dark:text-white">{importFile.name}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {(importFile.size / 1024 / 1024).toFixed(2)} MB • {importFile.type}
                  </p>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setImportFile(null);
                      const fileInput = document.getElementById('file-upload-input') as HTMLInputElement;
                      if (fileInput) fileInput.value = '';
                    }}
                    className="text-red-600 dark:text-red-400 text-sm hover:underline"
                  >
                    Remove file
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Upload className="h-12 w-12 text-gray-400 mx-auto" />
                  <p className="text-gray-600 dark:text-gray-400">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Excel or CSV files only (max 10MB)
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Download{' '}
              <a 
                href="#" 
                onClick={(e) => {
                  e.preventDefault();
                  handleDownloadTemplate();
                }}
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                sample template
              </a>
            </div>
            <div className="flex space-x-3">
              <Button
                variant="outline"
                onClick={() => {
                  setShowImportModal(false);
                  setImportFile(null);
                  const fileInput = document.getElementById('file-upload-input') as HTMLInputElement;
                  if (fileInput) fileInput.value = '';
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleImportStudents}
                disabled={!importFile || isUploading}
              >
                {isUploading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Importing...
                  </>
                ) : (
                  <>
                    <Upload className="h-5 w-5 mr-2" />
                    Import Students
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

export default StudentsPage;
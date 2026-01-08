// src/pages/SchoolDashboard/ClassesPage.tsx
import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Users, 
  PlusCircle, 
  Search, 
  Filter,
  Edit,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  BookMarked,
  Layers,
  GraduationCap,
  RefreshCw // Added for refresh/seed button
} from 'lucide-react';
import Button from "../../components/UI/Button";
import Modal from "../../components/UI/Modal";
import Toast from "../../components/UI/Toast";
import { api } from '../../contexts/AuthContext';
import { useAuth } from '../../contexts/AuthContext';

interface Subject {
  id: string;
  name: string;
  code: string;
  description?: string;
  credits?: number;
}

interface Course {
  id: string;
  name: string;
  code: string;
  grade: string;
  subjects: Subject[];
}

interface Class {
  id: string;
  name: string;
  grade: string;
  code: string;
  courses: Course[];
  subjects: Subject[];
  students: number;
  capacity: number;
  academic_year: string;
  description?: string;
  school_id?: string;
}

const ClassesPage: React.FC = () => {
  // Auth context
  const { user, isAuthenticated } = useAuth();
  
  // States
  const [classes, setClasses] = useState<Class[]>([]);
  const [allSubjects, setAllSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showManageSubjectsModal, setShowManageSubjectsModal] = useState(false);
  const [selectedClass, setSelectedClass] = useState<Class | null>(null);

  // Form states
  const [newClass, setNewClass] = useState<Partial<Class>>({
    grade: '',
    capacity: 30,
    academic_year: '2024-2025',
    description: '',
    courses: [],
    subjects: []
  });

  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGrade, setSelectedGrade] = useState<string>('all');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  
  // Courses state - properly initialized
  const [courses, setCourses] = useState<Course[]>(() => {
    const saved = localStorage.getItem('coursesCache');
    return saved ? JSON.parse(saved) : [];
  });

  // UI states
  const [currentPage, setCurrentPage] = useState(1);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Academic years
  const academicYears = ['2023-2024', '2024-2025', '2025-2026', '2026-2027', '2027-2028'];

  // Grades
  const grades = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];

  // Pagination
  const classesPerPage = 10;
  const totalPages = Math.ceil(classes.length / classesPerPage);

  // Get unique subjects from all classes
  const allClassSubjects = classes.flatMap(cls => cls.subjects || []);
  const uniqueSubjects = Array.from(
    new Map(allClassSubjects.map(subject => [subject.id, subject])).values()
  );

  // Filter classes
  const filteredClasses = classes.filter(cls => {
    const matchesSearch = 
      cls.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cls.grade.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cls.code.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesGrade = 
      selectedGrade === 'all' || 
      cls.grade === selectedGrade;
    
    const matchesSubject = 
      selectedSubject === 'all' || 
      cls.subjects?.some(subject => subject.id === selectedSubject);
    
    return matchesSearch && matchesGrade && matchesSubject;
  });

  // Get current page classes
  const indexOfLastClass = currentPage * classesPerPage;
  const indexOfFirstClass = indexOfLastClass - classesPerPage;
  const currentClasses = filteredClasses.slice(indexOfFirstClass, indexOfLastClass);

  // Helper function to ensure course structure
  const ensureCourseStructure = (courses: any[]): Course[] => {
    return courses.map((course, index) => ({
      id: course.id || course._id || `temp-${index}-${Date.now()}`,
      name: course.name || 'Unnamed Course',
      code: course.code || `COURSE-${course.grade || 'G'}-${index}`,
      grade: course.grade || newClass.grade || '',
      subjects: Array.isArray(course.subjects) ? course.subjects : []
    }));
  };

  // API Functions
  const fetchClasses = async () => {
    try {
      setLoading(true);
      console.log('🔍 Fetching classes for school:', user?.schoolId);
      
      const response = await api.get('/classes');
      
      console.log('📥 Classes response:', response.data);
      
      if (response.data.success) {
        setClasses(response.data.classes || []);
        console.log('✅ Classes fetched:', response.data.classes?.length || 0);
      } else {
        setToast({ 
          message: response.data.message || 'Failed to fetch classes', 
          type: 'error' 
        });
      }
    } catch (error: any) {
      console.error('❌ Error fetching classes:', error);
      
      if (error.response?.status === 401) {
        setToast({ 
          message: 'Session expired. Please login again.', 
          type: 'error' 
        });
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
      } else if (error.code === 'ERR_NETWORK') {
        setToast({ 
          message: 'Cannot connect to server. Please check if backend is running.', 
          type: 'error' 
        });
      } else {
        setToast({ 
          message: error.response?.data?.message || 'Error fetching classes', 
          type: 'error' 
        });
      }
    } finally {
      setLoading(false);
    }
  };

 // In your ClassesPage.tsx, update the fetchCourses function:

const fetchCourses = async (grade: string) => {
  try {
    console.log(`🔍 Fetching courses for grade ${grade}...`);
    
    const response = await api.get('/courses', {
      params: {
        grade: grade,
      }
    });
    
    console.log('📥 Courses API response:', response.data);
    
    if (response.data.success && response.data.courses) {
      const formattedCourses: Course[] = response.data.courses.map((course: any) => ({
        id: course.id || course._id || '',
        name: course.name || 'Unnamed Course',
        code: course.code || `COURSE-${grade}-${Math.random().toString(36).substr(2, 5)}`,
        grade: course.grade || grade,
        subjects: course.subjects || []
      }));
      
      setCourses(formattedCourses);
      console.log(`✅ Courses fetched for grade ${grade}:`, formattedCourses.length);
      
      localStorage.setItem('coursesCache', JSON.stringify(formattedCourses));
      
      setNewClass(prev => ({ 
        ...prev, 
        courses: [] 
      }));
    } else {
      setCourses([]);
      console.log(`⚠️ No courses found for grade ${grade} or API error`);
    }
  } catch (error: any) {
    console.error('❌ Error fetching courses:', error);
    
    // Check for CORS error specifically
    if (error.code === 'ERR_NETWORK' || error.message?.includes('CORS')) {
      console.warn('⚠️ CORS error detected. This might be a backend configuration issue.');
      setToast({
        message: 'Cannot connect to courses API. Check backend CORS settings.',
        type: 'error'
      });
    }
    
    setCourses([]);
  }
};

  const fetchSubjects = async () => {
    try {
      console.log('🔍 Fetching subjects...');
      
      const response = await api.get('/subjects');
      
      console.log('📥 Subjects response:', response.data);
      
      if (response.data.success) {
        setAllSubjects(response.data.subjects || []);
        console.log('✅ Subjects fetched:', response.data.subjects?.length || 0);
      }
    } catch (error: any) {
      console.error('Error fetching subjects:', error);
      
      if (error.response?.status === 401) {
        setToast({ 
          message: 'Session expired while fetching subjects', 
          type: 'error' 
        });
      }
    }
  };

  const seedSubjectsAndCourses = async () => {
    try {
      setSeeding(true);
      setToast({ 
        message: 'Seeding subjects and courses...', 
        type: 'info' 
      });
      
      const response = await api.post('/seed-subjects');
      
      if (response.data.success) {
        setToast({
          message: 'Subjects and courses seeded successfully!',
          type: 'success'
        });
        
        // Refresh data
        await fetchSubjects();
        
        if (newClass.grade) {
          await fetchCourses(newClass.grade);
        }
      }
    } catch (error: any) {
      console.error('Error seeding subjects:', error);
      setToast({
        message: error.response?.data?.message || 'Failed to seed subjects',
        type: 'error'
      });
    } finally {
      setSeeding(false);
    }
  };

  // Handlers
  const handleGradeChange = async (grade: string) => {
    console.log(`📝 Grade changed to: ${grade}`);
    
    setNewClass({ 
      ...newClass, 
      grade,
      courses: []
    });
    
    if (grade && grade !== '') {
      await fetchCourses(grade);
    } else {
      setCourses([]);
    }
  };

  const toggleCourseSelection = (course: Course) => {
    console.log('🔄 Toggling course selection:', course);
    
    const currentCourses = newClass.courses || [];
    const isSelected = currentCourses.some(c => c.id === course.id);
    
    if (isSelected) {
      const updatedCourses = currentCourses.filter(c => c.id !== course.id);
      setNewClass({
        ...newClass,
        courses: updatedCourses
      });
      console.log('❌ Course removed:', course.name);
    } else {
      const courseToAdd: Course = {
        id: course.id,
        name: course.name,
        code: course.code,
        grade: course.grade,
        subjects: course.subjects || []
      };
      
      setNewClass({
        ...newClass,
        courses: [...currentCourses, courseToAdd]
      });
      console.log('✅ Course added:', course.name);
    }
  };

  const handleAddClass = async () => {
    if (!newClass.grade) {
      setToast({ message: 'Please select a grade', type: 'error' });
      return;
    }

    try {
      console.log('📤 Creating class with data:', newClass);
      
      const response = await api.post('/classes', {
        grade: newClass.grade,
        capacity: newClass.capacity || 30,
        academic_year: newClass.academic_year || '2024-2025',
        description: newClass.description || '',
        courses: newClass.courses || [],
        subjects: newClass.subjects || []
      });
      
      console.log('📥 Create class response:', response.data);
      
      if (response.data.success) {
        setClasses([...classes, response.data.class]);
        setShowAddModal(false);
        resetForm();
        setToast({ message: 'Class created successfully!', type: 'success' });
      } else {
        setToast({ message: response.data.message || 'Error creating class', type: 'error' });
      }
    } catch (error: any) {
      console.error('Error creating class:', error);
      setToast({ 
        message: error.response?.data?.message || 'Error creating class', 
        type: 'error' 
      });
    }
  };

  const handleEditClass = async () => {
    if (!selectedClass || !newClass.grade) {
      setToast({ message: 'Please select a grade', type: 'error' });
      return;
    }

    try {
      console.log('📤 Updating class:', selectedClass.id);
      
      const response = await api.put(`/classes/${selectedClass.id}`, {
        grade: newClass.grade,
        capacity: newClass.capacity || 30,
        academic_year: newClass.academic_year || '2024-2025',
        description: newClass.description || '',
        courses: newClass.courses || [],
        subjects: newClass.subjects || []
      });
      
      if (response.data.success) {
        const updatedClasses = classes.map(cls =>
          cls.id === selectedClass.id ? response.data.class : cls
        );
        setClasses(updatedClasses);
        setShowEditModal(false);
        resetForm();
        setToast({ message: 'Class updated successfully!', type: 'success' });
      } else {
        setToast({ message: response.data.message || 'Error updating class', type: 'error' });
      }
    } catch (error: any) {
      console.error('Error updating class:', error);
      setToast({ 
        message: error.response?.data?.message || 'Error updating class', 
        type: 'error' 
      });
    }
  };

  const handleDeleteClass = async () => {
    if (!selectedClass) return;

    try {
      const response = await api.delete(`/classes/${selectedClass.id}`);
      
      if (response.data.success) {
        const updatedClasses = classes.filter(cls => cls.id !== selectedClass.id);
        setClasses(updatedClasses);
        setShowDeleteModal(false);
        setToast({ message: 'Class deleted successfully!', type: 'success' });
      } else {
        setToast({ message: response.data.message || 'Error deleting class', type: 'error' });
      }
    } catch (error: any) {
      console.error('Error deleting class:', error);
      setToast({ 
        message: error.response?.data?.message || 'Error deleting class', 
        type: 'error' 
      });
    }
  };

  const handleManageSubjects = async () => {
    if (!selectedClass) return;

    try {
      const response = await api.put(`/classes/${selectedClass.id}/subjects`, {
        subjects: newClass.subjects || []
      });
      
      if (response.data.success) {
        const updatedClasses = classes.map(cls =>
          cls.id === selectedClass.id ? { ...cls, subjects: newClass.subjects || [] } : cls
        );
        setClasses(updatedClasses);
        setShowManageSubjectsModal(false);
        setToast({ message: 'Subjects updated successfully!', type: 'success' });
      } else {
        setToast({ message: response.data.message || 'Error updating subjects', type: 'error' });
      }
    } catch (error: any) {
      console.error('Error updating subjects:', error);
      setToast({ 
        message: error.response?.data?.message || 'Error updating subjects', 
        type: 'error' 
      });
    }
  };

  const resetForm = () => {
    setNewClass({
      grade: '',
      capacity: 30,
      academic_year: '2024-2025',
      description: '',
      courses: [],
      subjects: []
    });
    setCourses([]);
  };

  const openViewModal = (classItem: Class) => {
    setSelectedClass(classItem);
    setShowViewModal(true);
  };

  const openEditModal = async (classItem: Class) => {
    setSelectedClass(classItem);
    
    const structuredCourses = ensureCourseStructure(classItem.courses || []);
    
    setNewClass({
      grade: classItem.grade,
      capacity: classItem.capacity,
      academic_year: classItem.academic_year,
      description: classItem.description || '',
      courses: structuredCourses,
      subjects: classItem.subjects || []
    });
    
    await fetchCourses(classItem.grade);
    setShowEditModal(true);
  };

  const openDeleteModal = (classItem: Class) => {
    setSelectedClass(classItem);
    setShowDeleteModal(true);
  };

  const openManageSubjectsModal = (classItem: Class) => {
    setSelectedClass(classItem);
    setNewClass({
      ...newClass,
      subjects: classItem.subjects || []
    });
    setShowManageSubjectsModal(true);
  };

  const toggleSubjectSelection = (subject: Subject) => {
    const currentSubjects = newClass.subjects || [];
    const isSelected = currentSubjects.some(s => s.id === subject.id);
    
    if (isSelected) {
      setNewClass({
        ...newClass,
        subjects: currentSubjects.filter(s => s.id !== subject.id)
      });
    } else {
      setNewClass({
        ...newClass,
        subjects: [...currentSubjects, subject]
      });
    }
  };

  // Effects
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  useEffect(() => {
    console.log('📊 Current courses state:', courses);
    console.log('📊 NewClass courses:', newClass.courses);
  }, [courses, newClass.courses]);

  useEffect(() => {
    if (!isAuthenticated) {
      setToast({ 
        message: 'Please login to access classes', 
        type: 'error' 
      });
      setTimeout(() => {
        window.location.href = '/login';
      }, 2000);
      return;
    }
    
    console.log('👤 User authenticated:', user?.email);
    console.log('🏫 School ID from user:', user?.schoolId);
    console.log('👤 User role:', user?.role);
    
    fetchClasses();
    fetchSubjects();
    
    if (showEditModal && selectedClass?.grade) {
      fetchCourses(selectedClass.grade);
    }
  }, [isAuthenticated, user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading classes...</p>
        </div>
      </div>
    );
  }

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
            Class Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage classes, courses, and subjects. Total: {classes.length} classes
          </p>
          {user?.schoolId && (
            <div className="flex items-center mt-1 text-sm text-gray-500 dark:text-gray-400">
              <GraduationCap className="h-4 w-4 mr-1" />
              School ID: {user.schoolId}
            </div>
          )}
        </div>
       
        <div className="flex flex-wrap gap-3 mt-4 md:mt-0">
          <Button onClick={() => setShowAddModal(true)}>
            <PlusCircle className="h-5 w-5 mr-2" />
            Create New Class
          </Button>
          <Button 
            variant="outline"
            onClick={seedSubjectsAndCourses}
            disabled={seeding}
          >
            <RefreshCw className={`h-5 w-5 mr-2 ${seeding ? 'animate-spin' : ''}`} />
            {seeding ? 'Seeding...' : 'Seed Subjects/Courses'}
          </Button>
        </div>
      </div>

      {/* Stats Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Classes</p>
              <p className="text-3xl font-bold mt-1">{classes.length}</p>
              {user?.schoolName && (
                <p className="text-xs opacity-80 mt-1">{user.schoolName}</p>
              )}
            </div>
            <BookOpen className="h-12 w-12 opacity-80" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Students</p>
              <p className="text-3xl font-bold mt-1">
                {classes.reduce((acc, cls) => acc + cls.students, 0)}
              </p>
              {user?.schoolId && (
                <p className="text-xs opacity-80 mt-1">School: {user.schoolId}</p>
              )}
            </div>
            <Users className="h-12 w-12 opacity-80" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Subjects</p>
              <p className="text-3xl font-bold mt-1">
                {allClassSubjects.length}
              </p>
              <p className="text-xs opacity-80 mt-1">
                {user?.role === 'principal' ? 'Principal View' : 'Teacher View'}
              </p>
            </div>
            <Layers className="h-12 w-12 opacity-80" />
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
                placeholder="Search classes by grade or code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              className="border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Grades</option>
              {grades.map(grade => (
                <option key={grade} value={grade}>Grade {grade}</option>
              ))}
            </select>

            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Subjects</option>
              {uniqueSubjects.map(subject => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>

            <button className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700">
              <Filter className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Classes Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Class Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Courses & Subjects
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Students
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {currentClasses.length > 0 ? (
                currentClasses.map((cls) => (
                  <tr key={cls.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {cls.name}
                          <span className="ml-2 text-xs text-gray-500">({cls.code})</span>
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          Grade {cls.grade}
                        </div>
                        <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                          Academic Year: {cls.academic_year}
                        </div>
                        {cls.school_id && (
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center">
                            <GraduationCap className="h-3 w-3 mr-1" />
                            School: {cls.school_id}
                          </div>
                        )}
                        {cls.description && (
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {cls.description}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-2">
                        {/* Courses */}
                        <div>
                          <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                            Courses ({cls.courses?.length || 0})
                          </div>
                          <div className="space-y-1">
                            {cls.courses && cls.courses.length > 0 ? (
                              cls.courses.slice(0, 2).map((course, index) => (
                                <div key={`${cls.id}-course-${course.id || index}`} className="mb-1">
                                  <div className="px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 rounded inline-block">
                                    {course.name || 'Unnamed Course'}
                                    {course.code && <span className="ml-1 text-xs opacity-75">({course.code})</span>}
                                  </div>
                                  {course.subjects && course.subjects.length > 0 && (
                                    <div className="mt-0.5 pl-2">
                                      <div className="flex flex-wrap gap-0.5">
                                        {course.subjects.slice(0, 2).map((subject, idx) => (
                                          <span 
                                            key={idx} 
                                            className="text-[10px] px-1 py-0.5 bg-blue-50 dark:bg-blue-800/30 text-blue-700 dark:text-blue-300 rounded"
                                          >
                                            {subject.name || 'Subject'}
                                          </span>
                                        ))}
                                        {course.subjects.length > 2 && (
                                          <span className="text-[10px] text-gray-500 dark:text-gray-400">
                                            +{course.subjects.length - 2}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ))
                            ) : (
                              <div className="text-xs text-gray-500 dark:text-gray-400 italic">
                                No courses assigned
                              </div>
                            )}
                            {cls.courses && cls.courses.length > 2 && (
                              <div className="text-xs text-gray-500 dark:text-gray-400 italic">
                                +{cls.courses.length - 2} more courses
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Subjects */}
                        <div>
                          <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                            Subjects ({cls.subjects?.length || 0})
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {cls.subjects?.slice(0, 2).map((subject, index) => (
                              <span 
                                key={`${cls.id}-subject-${subject.id || index}`}
                                className="px-2 py-1 text-xs bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-300 rounded"
                              >
                                {subject.name}
                              </span>
                            ))}
                            {cls.subjects && cls.subjects.length > 2 && (
                              <span className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded">
                                +{cls.subjects.length - 2} more
                              </span>
                            )}
                            {(!cls.subjects || cls.subjects.length === 0) && (
                              <span className="px-2 py-1 text-xs text-gray-500 dark:text-gray-400 italic">
                                No subjects
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="flex items-center">
                          <Users className="h-4 w-4 mr-2 text-gray-400" />
                          <span className="text-sm text-gray-900 dark:text-white">
                            {cls.students} / {cls.capacity}
                          </span>
                        </div>
                        <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div 
                            className="bg-green-600 h-2 rounded-full"
                            style={{ width: `${(cls.students / Math.max(cls.capacity, 1)) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col space-y-2">
                        <div className="flex space-x-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => openViewModal(cls)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => openEditModal(cls)}
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => openDeleteModal(cls)}
                          >
                            <Trash2 className="h-4 w-4 mr-1" />
                          </Button>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => openManageSubjectsModal(cls)}
                          className="w-full"
                        >
                          <Layers className="h-4 w-4 mr-1" />
                          Manage Subjects
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center">
                    <div className="text-gray-500 dark:text-gray-400">
                      <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p className="text-lg">No classes found</p>
                      <p className="text-sm mt-1">
                        {user?.schoolId ? `No classes found for school: ${user.schoolId}` : 'Try adjusting your search or filters'}
                      </p>
                      <div className="flex justify-center gap-3 mt-4">
                        <Button 
                          onClick={() => setShowAddModal(true)}
                        >
                          <PlusCircle className="h-5 w-5 mr-2" />
                          Create Your First Class
                        </Button>
                        <Button 
                          variant="outline"
                          onClick={seedSubjectsAndCourses}
                          disabled={seeding}
                        >
                          <RefreshCw className={`h-5 w-5 mr-2 ${seeding ? 'animate-spin' : ''}`} />
                          {seeding ? 'Seeding...' : 'Seed Subjects/Courses'}
                        </Button>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredClasses.length > classesPerPage && (
          <div className="bg-gray-50 dark:bg-gray-700 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-gray-200 dark:border-gray-600">
            <div className="mb-4 sm:mb-0">
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Showing <span className="font-medium">{indexOfFirstClass + 1}</span> to{' '}
                <span className="font-medium">
                  {Math.min(indexOfLastClass, filteredClasses.length)}
                </span>{' '}
                of <span className="font-medium">{filteredClasses.length}</span> classes
              </p>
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

      {/* Add Class Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          resetForm();
        }}
        title="Create New Class"
        size="lg"
      >
        <div className="space-y-6">
          {user?.schoolId && (
            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
              <div className="flex items-center text-sm">
                <GraduationCap className="h-4 w-4 mr-2 text-blue-600 dark:text-blue-400" />
                <span className="text-blue-800 dark:text-blue-300">
                  This class will be created for <strong>{user.schoolName || 'your school'}</strong> (School ID: {user.schoolId})
                </span>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Grade *
            </label>
            <select
              value={newClass.grade}
              onChange={(e) => handleGradeChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Grade</option>
              {grades.map(grade => (
                <option key={grade} value={grade}>Grade {grade}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Capacity
              </label>
              <input
                type="number"
                value={newClass.capacity}
                onChange={(e) => setNewClass({...newClass, capacity: parseInt(e.target.value) || 30})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                min="1"
                max="100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Academic Year
              </label>
              <select
                value={newClass.academic_year}
                onChange={(e) => setNewClass({...newClass, academic_year: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              >
                {academicYears.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Courses Selection */}
          {newClass.grade && courses.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Select Courses for Grade {newClass.grade}
              </label>
              <div className="space-y-2 max-h-48 overflow-y-auto p-2 border border-gray-300 dark:border-gray-600 rounded-lg">
                {courses.map((course) => {
                  const isSelected = newClass.courses?.some(c => c.id === course.id);
                  return (
                    <div
                      key={course.id}
                      onClick={() => toggleCourseSelection(course)}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700'
                          : 'hover:bg-gray-50 dark:hover:bg-gray-700 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="font-medium text-gray-900 dark:text-white">
                            {course.name}
                            <span className="ml-2 text-sm text-gray-500">({course.code})</span>
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Grade: {course.grade}
                          </div>
                          {course.subjects && course.subjects.length > 0 && (
                            <div className="mt-2">
                              <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                                Subjects in this course:
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {course.subjects.map((subject, idx) => (
                                  <span 
                                    key={idx}
                                    className="px-1.5 py-0.5 text-[10px] bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-300 rounded"
                                  >
                                    {subject.name}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="ml-3">
                          {isSelected ? (
                            <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                          ) : (
                            <div className="h-5 w-5 rounded-full border-2 border-gray-300 dark:border-gray-500"></div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-start mt-2 text-xs text-gray-500 dark:text-gray-400">
                <AlertCircle className="h-4 w-4 mr-1 flex-shrink-0 mt-0.5" />
                <span>Click to select/deselect courses. Showing {courses.length} courses for Grade {newClass.grade}.</span>
              </div>
            </div>
          )}

          {/* Subjects Selection */}
          {allSubjects.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Select Subjects for Class
              </label>
              <div className="space-y-2 max-h-48 overflow-y-auto p-2 border border-gray-300 dark:border-gray-600 rounded-lg">
                {allSubjects.map((subject) => {
                  const isSelected = newClass.subjects?.some(s => s.id === subject.id);
                  return (
                    <div
                      key={subject.id}
                      onClick={() => toggleSubjectSelection(subject)}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-purple-50 dark:bg-purple-900 border border-purple-200 dark:border-purple-700'
                          : 'hover:bg-gray-50 dark:hover:bg-gray-700 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {subject.name}
                            <span className="ml-2 text-sm text-gray-500">({subject.code})</span>
                          </div>
                          {subject.description && (
                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              {subject.description}
                            </div>
                          )}
                        </div>
                        <div>
                          {isSelected ? (
                            <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                          ) : (
                            <div className="h-5 w-5 rounded-full border-2 border-gray-300 dark:border-gray-500"></div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Description (Optional)
            </label>
            <textarea
              value={newClass.description}
              onChange={(e) => setNewClass({...newClass, description: e.target.value})}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              placeholder="Class description..."
            />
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
            <Button onClick={handleAddClass} disabled={!newClass.grade}>
              <PlusCircle className="h-5 w-5 mr-2" />
              Create Class
            </Button>
          </div>
        </div>
      </Modal>

      {/* Edit Class Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          resetForm();
        }}
        title="Edit Class"
        size="lg"
      >
        <div className="space-y-6">
          {selectedClass?.school_id && (
            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
              <div className="flex items-center text-sm">
                <GraduationCap className="h-4 w-4 mr-2 text-blue-600 dark:text-blue-400" />
                <span className="text-blue-800 dark:text-blue-300">
                  School ID: <strong>{selectedClass.school_id}</strong>
                </span>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Grade *
            </label>
            <select
              value={newClass.grade}
              onChange={(e) => handleGradeChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Grade</option>
              {grades.map(grade => (
                <option key={grade} value={grade}>Grade {grade}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Capacity
              </label>
              <input
                type="number"
                value={newClass.capacity}
                onChange={(e) => setNewClass({...newClass, capacity: parseInt(e.target.value) || 30})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                min="1"
                max="100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Academic Year
              </label>
              <select
                value={newClass.academic_year}
                onChange={(e) => setNewClass({...newClass, academic_year: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              >
                {academicYears.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Courses Selection */}
          {newClass.grade && courses.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Select Courses for Grade {newClass.grade}
              </label>
              <div className="space-y-2 max-h-48 overflow-y-auto p-2 border border-gray-300 dark:border-gray-600 rounded-lg">
                {courses.map((course) => {
                  const isSelected = newClass.courses?.some(c => c.id === course.id);
                  return (
                    <div
                      key={course.id}
                      onClick={() => toggleCourseSelection(course)}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700'
                          : 'hover:bg-gray-50 dark:hover:bg-gray-700 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="font-medium text-gray-900 dark:text-white">
                            {course.name}
                            <span className="ml-2 text-sm text-gray-500">({course.code})</span>
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Grade: {course.grade}
                          </div>
                          {course.subjects && course.subjects.length > 0 && (
                            <div className="mt-2">
                              <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                                Subjects in this course:
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {course.subjects.map((subject, idx) => (
                                  <span 
                                    key={idx}
                                    className="px-1.5 py-0.5 text-[10px] bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-300 rounded"
                                  >
                                    {subject.name}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="ml-3">
                          {isSelected ? (
                            <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                          ) : (
                            <div className="h-5 w-5 rounded-full border-2 border-gray-300 dark:border-gray-500"></div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-start mt-2 text-xs text-gray-500 dark:text-gray-400">
                <AlertCircle className="h-4 w-4 mr-1 flex-shrink-0 mt-0.5" />
                <span>Click to select/deselect courses. Courses are automatically loaded based on grade.</span>
              </div>
            </div>
          )}

          {/* Subjects Selection */}
          {allSubjects.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Select Subjects for Class
              </label>
              <div className="space-y-2 max-h-48 overflow-y-auto p-2 border border-gray-300 dark:border-gray-600 rounded-lg">
                {allSubjects.map((subject) => {
                  const isSelected = newClass.subjects?.some(s => s.id === subject.id);
                  return (
                    <div
                      key={subject.id}
                      onClick={() => toggleSubjectSelection(subject)}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-purple-50 dark:bg-purple-900 border border-purple-200 dark:border-purple-700'
                          : 'hover:bg-gray-50 dark:hover:bg-gray-700 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {subject.name}
                            <span className="ml-2 text-sm text-gray-500">({subject.code})</span>
                          </div>
                        </div>
                        <div>
                          {isSelected ? (
                            <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                          ) : (
                            <div className="h-5 w-5 rounded-full border-2 border-gray-300 dark:border-gray-500"></div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Description (Optional)
            </label>
            <textarea
              value={newClass.description}
              onChange={(e) => setNewClass({...newClass, description: e.target.value})}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              placeholder="Class description..."
            />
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
            <Button onClick={handleEditClass} disabled={!newClass.grade}>
              <Edit className="h-5 w-5 mr-2" />
              Update Class
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Class"
        size="sm"
      >
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900 mb-4">
            <Trash2 className="h-6 w-6 text-red-600 dark:text-red-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Delete {selectedClass?.name}?
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            Are you sure you want to delete this class? This action cannot be undone.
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
              onClick={handleDeleteClass}
            >
              <Trash2 className="h-5 w-5 mr-2" />
              Delete Class
            </Button>
          </div>
        </div>
      </Modal>

      {/* View Class Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Class Details"
        size="lg"
      >
        {selectedClass && (
          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  {selectedClass.name}
                </h3>
                <div className="flex items-center mt-2 space-x-4">
                  <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 text-sm font-medium rounded-full">
                    Grade {selectedClass.grade}
                  </span>
                  <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300 text-sm font-medium rounded-full">
                    {selectedClass.academic_year}
                  </span>
                  {selectedClass.school_id && (
                    <span className="px-3 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-300 text-sm font-medium rounded-full flex items-center">
                      <GraduationCap className="h-3 w-3 mr-1" />
                      {selectedClass.school_id}
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500 dark:text-gray-400">Class Code</p>
                <p className="font-medium text-gray-900 dark:text-white">{selectedClass.code}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    Student Statistics
                  </label>
                  <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Enrollment</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {selectedClass.students} / {selectedClass.capacity}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full"
                        style={{ width: `${(selectedClass.students / Math.max(selectedClass.capacity, 1)) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    Academic Information
                  </label>
                  <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Academic Year</p>
                        <p className="font-medium text-gray-900 dark:text-white">{selectedClass.academic_year}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Capacity</p>
                        <p className="font-medium text-gray-900 dark:text-white">{selectedClass.capacity}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      Courses ({selectedClass.courses?.length || 0})
                    </label>
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {selectedClass.courses && selectedClass.courses.length > 0 ? (
                      selectedClass.courses.map((course, index) => (
                        <div key={`${selectedClass.id}-course-${course.id || index}`} className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                          <div className="font-medium text-gray-900 dark:text-white">
                            {course.name || 'Unnamed Course'}
                            {course.code && <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">({course.code})</span>}
                          </div>
                          {course.subjects && course.subjects.length > 0 && (
                            <div className="mt-1">
                              <div className="text-xs text-gray-500 dark:text-gray-400">
                                Subjects: {course.subjects.map(s => s.name).join(', ')}
                              </div>
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                        No courses assigned
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Subjects Section */}
            <div>
              <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Assigned Subjects ({selectedClass.subjects?.length || 0})
              </label>
              <div className="mt-2 space-y-2 max-h-48 overflow-y-auto">
                {selectedClass.subjects && selectedClass.subjects.length > 0 ? (
                  selectedClass.subjects.map((subject, index) => (
                    <div key={`${selectedClass.id}-subject-${subject.id || index}`} className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <div className="flex justify-between items-center">
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {subject.name}
                            <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">({subject.code})</span>
                          </div>
                          {subject.description && (
                            <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                              {subject.description}
                            </div>
                          )}
                        </div>
                        {subject.credits && (
                          <span className="px-2 py-1 text-xs bg-purple-100 dark:bg-purple-800 text-purple-800 dark:text-purple-300 rounded">
                            {subject.credits} credits
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                    No subjects directly assigned to this class
                  </div>
                )}
              </div>
            </div>

            {selectedClass.description && (
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-300">
                  Description
                </label>
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-gray-700 dark:text-gray-300">{selectedClass.description}</p>
                </div>
              </div>
            )}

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
                  openManageSubjectsModal(selectedClass);
                }}
                variant="outline"
              >
                <Layers className="h-5 w-5 mr-2" />
                Manage Subjects
              </Button>
              <Button
                onClick={() => {
                  setShowViewModal(false);
                  openEditModal(selectedClass);
                }}
              >
                <Edit className="h-5 w-5 mr-2" />
                Edit Class
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Manage Subjects Modal */}
      <Modal
        isOpen={showManageSubjectsModal}
        onClose={() => {
          setShowManageSubjectsModal(false);
          resetForm();
        }}
        title="Manage Class Subjects"
        size="lg"
      >
        {selectedClass && (
          <div className="space-y-6">
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
              <div className="flex items-center">
                <BookMarked className="h-5 w-5 text-blue-600 dark:text-blue-400 mr-2" />
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {selectedClass.name} - Grade {selectedClass.grade}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Assign subjects to this class
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Available Subjects ({allSubjects.length})
              </label>
              <div className="space-y-2 max-h-64 overflow-y-auto p-2 border border-gray-300 dark:border-gray-600 rounded-lg">
                {allSubjects.length > 0 ? (
                  allSubjects.map((subject) => {
                    const isSelected = newClass.subjects?.some(s => s.id === subject.id);
                    return (
                      <div
                        key={subject.id}
                        onClick={() => toggleSubjectSelection(subject)}
                        className={`p-3 rounded-lg cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-purple-50 dark:bg-purple-900 border border-purple-200 dark:border-purple-700'
                            : 'hover:bg-gray-50 dark:hover:bg-gray-700 border border-transparent'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium text-gray-900 dark:text-white">
                              {subject.name}
                              <span className="ml-2 text-sm text-gray-500">({subject.code})</span>
                            </div>
                            {subject.description && (
                              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                {subject.description}
                              </div>
                            )}
                            {subject.credits && (
                              <div className="text-xs text-gray-500 dark:text-gray-400">
                                Credits: {subject.credits}
                              </div>
                            )}
                          </div>
                          <div>
                            {isSelected ? (
                              <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                            ) : (
                              <div className="h-5 w-5 rounded-full border-2 border-gray-300 dark:border-gray-500"></div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                    No subjects available. Please add subjects first.
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Selected Subjects ({newClass.subjects?.length || 0})
              </label>
              <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg min-h-[60px]">
                {newClass.subjects && newClass.subjects.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {newClass.subjects.map((subject) => (
                      <span
                        key={subject.id}
                        className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-300"
                      >
                        {subject.name}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSubjectSelection(subject);
                          }}
                          className="ml-2 text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-200"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-2 text-gray-500 dark:text-gray-400">
                    No subjects selected
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button
                variant="outline"
                onClick={() => {
                  setShowManageSubjectsModal(false);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleManageSubjects}>
                <CheckCircle className="h-5 w-5 mr-2" />
                Update Subjects
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ClassesPage;
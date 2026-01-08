import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  MapPin, 
  School, 
  BookOpen,
  Award,
  Edit2,
  Shield,
  Heart,
  Users,
  Briefcase,
  GraduationCap,
  Clock,
  Star,
  Activity,
  FileText
} from 'lucide-react';
import axios from 'axios';

interface StudentProfileData {
  personal: {
    name: string;
    email: string;
    phone: string;
    date_of_birth: string;
    gender: string;
    blood_group: string;
    medical_conditions: string;
    address: string;
  };
  academic: {
    student_id: string;
    roll_number: string;
    class: string;
    section: string;
    admission_date: string;
    academic_year: string;
    grade: string;
  };
  parent: {
    parent_name: string;
    parent_phone: string;
    parent_email: string;
    parent_occupation: string;
    relationship: string;
  };
  performance: {
    attendance: number;
    overall_percentage: number;
    last_semester_gpa: number;
    rank_in_class: number;
    total_assignments: number;
    assignments_submitted: number;
    average_score: number;
  };
  school: {
    school_name: string;
    school_code: string;
    school_id: string;
    principal_name: string;
    school_address: string;
  };
}

const StudentProfile: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [profileData, setProfileData] = useState<StudentProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('personal');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    phone: '',
    address: '',
    medical_conditions: '',
    parent_phone: '',
    parent_email: ''
  });

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      setIsLoading(true);
      
      // First, try to get from user context
      if (user) {
        const studentProfile: StudentProfileData = {
          personal: {
            name: user.fullName || 'Student Name',
            email: user.email || '',
            phone: user.phone || '+91 9876543210',
            date_of_birth: user.date_of_birth || '2005-05-15',
            gender: user.gender || 'Male',
            blood_group: user.blood_group || 'O+',
            medical_conditions: user.medical_conditions || 'None',
            address: user.address || '123 Street, City, State, Country'
          },
          academic: {
            student_id: user.student_id || 'STU2024001',
            roll_number: user.roll_number || '25',
            class: user.class || '12th',
            section: user.section || 'A',
            admission_date: user.admission_date || '2020-04-01',
            academic_year: '2024-2025',
            grade: 'A+'
          },
          parent: {
            parent_name: user.parent_name || 'John Doe',
            parent_phone: user.parent_phone || '+91 9876543211',
            parent_email: user.parent_email || 'parent@example.com',
            parent_occupation: user.parent_occupation || 'Business',
            relationship: 'Father'
          },
          performance: {
            attendance: user.attendance || 95,
            overall_percentage: user.performance || 88.5,
            last_semester_gpa: 3.8,
            rank_in_class: 5,
            total_assignments: 24,
            assignments_submitted: 22,
            average_score: 85
          },
          school: {
            school_name: user.schoolName || 'Delhi Public School',
            school_code: user.schoolCode || 'DPS001',
            school_id: user.schoolId || 'SCH001',
            principal_name: 'Dr. Sharma',
            school_address: 'Knowledge Street, Delhi'
          }
        };
        
        setProfileData(studentProfile);
        setEditForm({
          phone: studentProfile.personal.phone,
          address: studentProfile.personal.address,
          medical_conditions: studentProfile.personal.medical_conditions,
          parent_phone: studentProfile.parent.parent_phone,
          parent_email: studentProfile.parent.parent_email
        });
      }
      
      // You can also fetch from API if needed
      try {
        const response = await axios.get('/api/student/profile', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('auth_token')}`
          }
        });
        
        if (response.data.success) {
          setProfileData(response.data.data);
        }
      } catch (apiError) {
        console.log('Using cached profile data');
      }
      
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      // Update in context
      if (user) {
        updateUser({
          phone: editForm.phone,
          address: editForm.address,
          medical_conditions: editForm.medical_conditions,
          parent_phone: editForm.parent_phone,
          parent_email: editForm.parent_email
        });
      }
      
      // Update via API
      await axios.put('/api/student/profile', editForm, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`
        }
      });
      
      setIsEditing(false);
      fetchProfileData(); // Refresh data
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Profile data not found</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'personal', label: 'Personal Info', icon: <User className="w-4 h-4" /> },
    { id: 'academic', label: 'Academic', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'family', label: 'Family', icon: <Users className="w-4 h-4" /> },
    { id: 'performance', label: 'Performance', icon: <Activity className="w-4 h-4" /> },
    { id: 'school', label: 'School', icon: <School className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Student Profile
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Manage your personal information and academic details
            </p>
          </div>
          
        </div>
      </div>

      {/* Profile Card */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-8">
        <div className="flex items-center space-x-6">
          <div className="relative">
            <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
              <span className="text-white text-3xl font-bold">
                {profileData.personal.name.charAt(0)}
              </span>
            </div>
            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-green-500 rounded-full flex items-center justify-center border-4 border-white">
              <Award className="w-5 h-5 text-white" />
            </div>
          </div>
          
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {profileData.personal.name}
                </h2>
                <p className="text-gray-600 dark:text-gray-400 flex items-center space-x-2 mt-1">
                  <GraduationCap className="w-4 h-4" />
                  <span>Class {profileData.academic.class} - Section {profileData.academic.section}</span>
                </p>
                <div className="flex items-center space-x-4 mt-3">
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                    <Shield className="w-3 h-3 mr-1" />
                    {profileData.academic.student_id}
                  </span>
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                    <Star className="w-3 h-3 mr-1" />
                    Rank #{profileData.performance.rank_in_class}
                  </span>
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                    <Clock className="w-3 h-3 mr-1" />
                    {profileData.performance.attendance}% Attendance
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 mb-6 overflow-x-auto pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center space-x-2 px-4 py-3 rounded-xl whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
        {activeTab === 'personal' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                  <User className="w-5 h-5 mr-2" />
                  Personal Details
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <Mail className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="font-medium">{profileData.personal.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Phone className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Phone</p>
                      {isEditing ? (
                        <input
                          type="text"
                          value={editForm.phone}
                          onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                          className="w-full px-3 py-1 border rounded-lg"
                        />
                      ) : (
                        <p className="font-medium">{profileData.personal.phone}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Date of Birth</p>
                      <p className="font-medium">{formatDate(profileData.personal.date_of_birth)}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Heart className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Blood Group</p>
                      <p className="font-medium">{profileData.personal.blood_group}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                  <MapPin className="w-5 h-5 mr-2" />
                  Address & Medical
                </h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Address</p>
                    {isEditing ? (
                      <textarea
                        value={editForm.address}
                        onChange={(e) => setEditForm({...editForm, address: e.target.value})}
                        className="w-full px-3 py-2 border rounded-lg"
                        rows={3}
                      />
                    ) : (
                      <p className="font-medium">{profileData.personal.address}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Medical Conditions</p>
                    {isEditing ? (
                      <textarea
                        value={editForm.medical_conditions}
                        onChange={(e) => setEditForm({...editForm, medical_conditions: e.target.value})}
                        className="w-full px-3 py-2 border rounded-lg"
                        rows={2}
                      />
                    ) : (
                      <p className="font-medium">{profileData.personal.medical_conditions}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'academic' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-blue-50 dark:bg-blue-900/20 p-5 rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                <span className="text-sm font-semibold text-blue-700 dark:text-blue-300">Academic ID</span>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {profileData.academic.student_id}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Roll No: {profileData.academic.roll_number}</p>
            </div>

            <div className="bg-green-50 dark:bg-green-900/20 p-5 rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <Calendar className="w-6 h-6 text-green-600 dark:text-green-400" />
                <span className="text-sm font-semibold text-green-700 dark:text-green-300">Class & Section</span>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {profileData.academic.class} - {profileData.academic.section}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Academic Year: {profileData.academic.academic_year}</p>
            </div>

            <div className="bg-purple-50 dark:bg-purple-900/20 p-5 rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <Clock className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                <span className="text-sm font-semibold text-purple-700 dark:text-purple-300">Admission Date</span>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {formatDate(profileData.academic.admission_date)}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Student Since</p>
            </div>
          </div>
        )}

        {activeTab === 'family' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-xl">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                <Users className="w-5 h-5 mr-2" />
                Parent/Guardian Details
              </h3>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Parent Name</p>
                  <p className="font-medium text-lg">{profileData.parent.parent_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Relationship</p>
                  <p className="font-medium">{profileData.parent.relationship}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.parent_phone}
                      onChange={(e) => setEditForm({...editForm, parent_phone: e.target.value})}
                      className="w-full px-3 py-1 border rounded-lg mt-1"
                    />
                  ) : (
                    <p className="font-medium">{profileData.parent.parent_phone}</p>
                  )}
                </div>
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  {isEditing ? (
                    <input
                      type="email"
                      value={editForm.parent_email}
                      onChange={(e) => setEditForm({...editForm, parent_email: e.target.value})}
                      className="w-full px-3 py-1 border rounded-lg mt-1"
                    />
                  ) : (
                    <p className="font-medium">{profileData.parent.parent_email}</p>
                  )}
                </div>
                <div>
                  <p className="text-sm text-gray-500">Occupation</p>
                  <p className="font-medium">{profileData.parent.parent_occupation}</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-6 rounded-xl">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                <Briefcase className="w-5 h-5 mr-2" />
                Emergency Contact
              </h3>
              <div className="space-y-4">
                <div className="p-4 bg-white dark:bg-gray-700 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1">Primary Contact</p>
                  <p className="font-medium">{profileData.parent.parent_name}</p>
                  <p className="text-sm text-gray-600">{profileData.parent.parent_phone}</p>
                </div>
                <p className="text-sm text-gray-500">
                  In case of emergency, the school will contact the parent/guardian listed above.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'performance' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-5 rounded-xl">
                <p className="text-sm opacity-90">Attendance</p>
                <p className="text-3xl font-bold mt-2">{profileData.performance.attendance}%</p>
              </div>
              <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-5 rounded-xl">
                <p className="text-sm opacity-90">Overall %</p>
                <p className="text-3xl font-bold mt-2">{profileData.performance.overall_percentage}%</p>
              </div>
              <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-5 rounded-xl">
                <p className="text-sm opacity-90">GPA</p>
                <p className="text-3xl font-bold mt-2">{profileData.performance.last_semester_gpa}</p>
              </div>
              <div className="bg-gradient-to-r from-amber-500 to-amber-600 text-white p-5 rounded-xl">
                <p className="text-sm opacity-90">Class Rank</p>
                <p className="text-3xl font-bold mt-2">#{profileData.performance.rank_in_class}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-50 dark:bg-gray-700 p-5 rounded-xl">
                <h4 className="font-semibold mb-3 flex items-center">
                  <FileText className="w-4 h-4 mr-2" />
                  Assignments Status
                </h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span>Total Assignments</span>
                    <span className="font-bold">{profileData.performance.total_assignments}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Submitted</span>
                    <span className="font-bold text-green-600">{profileData.performance.assignments_submitted}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Pending</span>
                    <span className="font-bold text-amber-600">
                      {profileData.performance.total_assignments - profileData.performance.assignments_submitted}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full"
                      style={{ 
                        width: `${(profileData.performance.assignments_submitted / profileData.performance.total_assignments) * 100}%` 
                      }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-gray-700 p-5 rounded-xl">
                <h4 className="font-semibold mb-3 flex items-center">
                  <Award className="w-4 h-4 mr-2" />
                  Average Score
                </h4>
                <div className="text-center">
                  <div className="text-5xl font-bold text-gray-900 dark:text-white mb-2">
                    {profileData.performance.average_score}%
                  </div>
                  <p className="text-gray-600 dark:text-gray-400">Across all submitted assignments</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'school' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 p-6 rounded-xl">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                <School className="w-5 h-5 mr-2" />
                School Information
              </h3>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">School Name</p>
                  <p className="font-medium text-lg">{profileData.school.school_name}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">School Code</p>
                    <p className="font-medium">{profileData.school.school_code}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">School ID</p>
                    <p className="font-medium">{profileData.school.school_id}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Principal</p>
                  <p className="font-medium">{profileData.school.principal_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Address</p>
                  <p className="font-medium">{profileData.school.school_address}</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-rose-50 to-pink-50 dark:from-rose-900/20 dark:to-pink-900/20 p-6 rounded-xl">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                <Shield className="w-5 h-5 mr-2" />
                School Policies
              </h3>
              <div className="space-y-3">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  • Minimum attendance required: 75%
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  • Assignment submission deadline: Within 7 days
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  • Parent-teacher meetings: First Saturday of every month
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  • Report cards: Distributed quarterly
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  • School hours: 8:00 AM to 2:00 PM
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {isEditing && (
        <div className="mt-6 p-6 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
          <h4 className="font-semibold text-amber-800 dark:text-amber-200 mb-4">Edit Mode Active</h4>
          <div className="flex space-x-4">
            <button
              onClick={handleSaveProfile}
              className="px-6 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors"
            >
              Save Changes
            </button>
            <button
              onClick={() => setIsEditing(false)}
              className="px-6 py-2 bg-gray-600 text-white rounded-xl hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentProfile;
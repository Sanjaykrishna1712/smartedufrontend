// src/pages/Dashboard/SettingsPage.tsx
import React, { useState, useEffect } from 'react';
import { 
  Save,
  Upload,
  Bell,
  Shield,
  Users,
  Globe,
  Key,
  Trash2,
  AlertCircle,
  CheckCircle,
  Building,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react';
import Button from '../../components/UI/Button';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';

interface SchoolSettings {
  name: string;
  code: string;
  address: string;
  email: string;
  phone: string;
  website: string;
  academicYear: string;
  principalName: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;
  establishedYear?: string;
  totalStudents?: number;
  totalTeachers?: number;
}

interface NotificationSettings {
  emailAlerts: boolean;
  smsAlerts: boolean;
  weeklyReports: boolean;
  teacherUpdates: boolean;
  studentUpdates: boolean;
  attendanceAlerts: boolean;
  paymentReminders: boolean;
  eventNotifications: boolean;
}

interface PasswordChange {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const SettingsPage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const [schoolSettings, setSchoolSettings] = useState<SchoolSettings>({
    name: '',
    code: '',
    address: '',
    email: '',
    phone: '',
    website: '',
    academicYear: '2024-2025',
    principalName: ''
  });

  const [passwordChange, setPasswordChange] = useState<PasswordChange>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [notifications, setNotifications] = useState<NotificationSettings>({
    emailAlerts: true,
    smsAlerts: false,
    weeklyReports: true,
    teacherUpdates: true,
    studentUpdates: true,
    attendanceAlerts: true,
    paymentReminders: false,
    eventNotifications: true
  });

  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  // Load school data on component mount
  useEffect(() => {
    fetchSchoolData();
    fetchNotificationSettings();
  }, []);

  const fetchSchoolData = async () => {
    try {
      setLoading(true);
      const schoolId = user?.schoolId;
      
      if (!schoolId) {
        console.warn('No school ID available');
        return;
      }

      // Try to fetch school data from multiple sources
      const responses = await Promise.allSettled([
        api.get(`/admin/school-contacts?school_id=${schoolId}`),
        api.get(`/teachers/statistics?school_id=${schoolId}`),
        api.get(`/students/statistics?school_id=${schoolId}`)
      ]);

      // Process school contact data
      if (responses[0].status === 'fulfilled' && responses[0].value.data?.data) {
        const schoolData = Array.isArray(responses[0].value.data.data) 
          ? responses[0].value.data.data.find((s: any) => s.school_id === schoolId)
          : responses[0].value.data.data;

        if (schoolData) {
          setSchoolSettings(prev => ({
            ...prev,
            name: schoolData.school_name || schoolData.name || user?.schoolName || '',
            code: schoolData.school_id || user?.schoolId || '',
            address: schoolData.address || '',
            email: schoolData.email || '',
            phone: schoolData.phone || '',
            website: schoolData.website || '',
            principalName: schoolData.principal_name || user?.fullName || '',
            city: schoolData.city,
            state: schoolData.state,
            country: schoolData.country,
            pincode: schoolData.pincode,
            establishedYear: schoolData.established_year
          }));
        }
      }

      // Update counts from statistics
      if (responses[1].status === 'fulfilled' && responses[1].value.data?.data) {
        setSchoolSettings(prev => ({
          ...prev,
          totalTeachers: responses[1].value.data.data.total_teachers
        }));
      }

      if (responses[2].status === 'fulfilled' && responses[2].value.data?.data) {
        setSchoolSettings(prev => ({
          ...prev,
          totalStudents: responses[2].value.data.data.total_students
        }));
      }

    } catch (error) {
      console.error('Error fetching school data:', error);
      // Set fallback data from user context
      setSchoolSettings(prev => ({
        ...prev,
        name: user?.schoolName || '',
        code: user?.schoolId || '',
        principalName: user?.fullName || ''
      }));
    } finally {
      setLoading(false);
    }
  };

  const fetchNotificationSettings = async () => {
    try {
      // In a real app, you would fetch these from an API
      // For now, we'll use localStorage
      const savedNotifications = localStorage.getItem('notificationSettings');
      if (savedNotifications) {
        setNotifications(JSON.parse(savedNotifications));
      }
    } catch (error) {
      console.error('Error loading notification settings:', error);
    }
  };

  const saveSchoolSettings = async () => {
    try {
      setSaving(true);
      setMessage(null);

      const schoolId = user?.schoolId;
      if (!schoolId) {
        throw new Error('School ID not available');
      }

      // Prepare update data
      const updateData = {
        school_name: schoolSettings.name,
        address: schoolSettings.address,
        email: schoolSettings.email,
        phone: schoolSettings.phone,
        website: schoolSettings.website,
        principal_name: schoolSettings.principalName,
        city: schoolSettings.city,
        state: schoolSettings.state,
        country: schoolSettings.country,
        pincode: schoolSettings.pincode,
        academic_year: schoolSettings.academicYear
      };

      // Update school information
      const response = await api.put(`/admin/school-contacts/${schoolId}`, updateData);
      
      if (response.data.success) {
        setMessage({ type: 'success', text: 'School settings saved successfully!' });
        
        // Update user context if school name changed
        if (schoolSettings.name !== user?.schoolName) {
          updateUser({ ...user, schoolName: schoolSettings.name });
        }
      } else {
        throw new Error(response.data.message || 'Failed to save settings');
      }

    } catch (error: any) {
      console.error('Error saving school settings:', error);
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || error.message || 'Failed to save settings' 
      });
    } finally {
      setSaving(false);
    }
  };

  const saveNotificationSettings = () => {
    try {
      localStorage.setItem('notificationSettings', JSON.stringify(notifications));
      setMessage({ type: 'success', text: 'Notification settings saved!' });
    } catch (error) {
      console.error('Error saving notification settings:', error);
      setMessage({ type: 'error', text: 'Failed to save notification settings' });
    }
  };

  const changePassword = async () => {
    try {
      if (passwordChange.newPassword !== passwordChange.confirmPassword) {
        setMessage({ type: 'error', text: 'New passwords do not match' });
        return;
      }

      if (passwordChange.newPassword.length < 8) {
        setMessage({ type: 'error', text: 'Password must be at least 8 characters' });
        return;
      }

      setSaving(true);
      setMessage(null);

      const response = await api.post('/auth/change-password', {
        currentPassword: passwordChange.currentPassword,
        newPassword: passwordChange.newPassword
      });

      if (response.data.success) {
        setMessage({ type: 'success', text: 'Password changed successfully!' });
        setPasswordChange({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      } else {
        throw new Error(response.data.message || 'Failed to change password');
      }

    } catch (error: any) {
      console.error('Error changing password:', error);
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || error.message || 'Failed to change password' 
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleTwoFactorAuth = async () => {
    try {
      const newState = !twoFactorEnabled;
      const response = await api.post('/auth/two-factor', {
        enabled: newState
      });

      if (response.data.success) {
        setTwoFactorEnabled(newState);
        setMessage({ 
          type: 'success', 
          text: `Two-factor authentication ${newState ? 'enabled' : 'disabled'} successfully!` 
        });
      }
    } catch (error) {
      console.error('Error toggling two-factor auth:', error);
      setMessage({ type: 'error', text: 'Failed to update two-factor authentication' });
    }
  };

  const handleExportData = async () => {
    try {
      const schoolId = user?.schoolId;
      if (!schoolId) return;

      // Export teachers
      const teachersResponse = await api.get(`/teachers/export?school_id=${schoolId}`);
      // Export students
      const studentsResponse = await api.get(`/students/export?school_id=${schoolId}`);
      // Export classes
      const classesResponse = await api.get(`/classes/export?school_id=${schoolId}`);

      // In a real app, you would create a downloadable file
      console.log('Exporting data...', {
        teachers: teachersResponse.data,
        students: studentsResponse.data,
        classes: classesResponse.data
      });

      setMessage({ type: 'success', text: 'Data export initiated!' });
    } catch (error) {
      console.error('Error exporting data:', error);
      setMessage({ type: 'error', text: 'Failed to export data' });
    }
  };

  const handleDeleteStudentData = async () => {
    if (!window.confirm('Are you sure you want to delete all student data? This action cannot be undone.')) {
      return;
    }

    try {
      const schoolId = user?.schoolId;
      if (!schoolId) return;

      const response = await api.delete(`/students/clear?school_id=${schoolId}`);
      
      if (response.data.success) {
        setMessage({ type: 'success', text: 'Student data deleted successfully!' });
      }
    } catch (error) {
      console.error('Error deleting student data:', error);
      setMessage({ type: 'error', text: 'Failed to delete student data' });
    }
  };

  const handleDeactivateAccount = async () => {
    if (!window.confirm('Are you sure you want to deactivate your school account? You will need to contact support to reactivate.')) {
      return;
    }

    try {
      const schoolId = user?.schoolId;
      if (!schoolId) return;

      const response = await api.post(`/admin/school-contacts/${schoolId}/deactivate`);
      
      if (response.data.success) {
        setMessage({ type: 'success', text: 'School account deactivated successfully!' });
        // Redirect to login or home page
        window.location.href = '/login';
      }
    } catch (error) {
      console.error('Error deactivating account:', error);
      setMessage({ type: 'error', text: 'Failed to deactivate account' });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Message Banner */}
      {message && (
        <div className={`p-4 rounded-lg flex items-center justify-between ${
          message.type === 'success' 
            ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' 
            : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
        }`}>
          <div className="flex items-center">
            {message.type === 'success' ? (
              <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400 mr-2" />
            ) : (
              <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mr-2" />
            )}
            <span className={`text-sm ${
              message.type === 'success' 
                ? 'text-green-800 dark:text-green-300' 
                : 'text-red-800 dark:text-red-300'
            }`}>
              {message.text}
            </span>
          </div>
          <button 
            onClick={() => setMessage(null)}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            ×
          </button>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          School Settings
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Manage your school's profile and preferences • School ID: {schoolSettings.code}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* School Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <Building className="h-5 w-5 text-gray-500 dark:text-gray-400 mr-2" />
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  School Information
                </h2>
              </div>
              <Button onClick={saveSchoolSettings} loading={saving}>
                <Save className="h-5 w-5 mr-2" />
                Save Changes
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  School Name *
                </label>
                <input
                  type="text"
                  value={schoolSettings.name}
                  onChange={(e) => setSchoolSettings({...schoolSettings, name: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter school name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  School Code
                </label>
                <input
                  type="text"
                  value={schoolSettings.code}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400"
                  disabled
                  readOnly
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Address
                </label>
                <textarea
                  value={schoolSettings.address}
                  onChange={(e) => setSchoolSettings({...schoolSettings, address: e.target.value})}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="Full school address"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Academic Year
                </label>
                <select
                  value={schoolSettings.academicYear}
                  onChange={(e) => setSchoolSettings({...schoolSettings, academicYear: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                >
                  <option value="2023-2024">2023-2024</option>
                  <option value="2024-2025">2024-2025</option>
                  <option value="2025-2026">2025-2026</option>
                  <option value="2026-2027">2026-2027</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Principal Name
                </label>
                <input
                  type="text"
                  value={schoolSettings.principalName}
                  onChange={(e) => setSchoolSettings({...schoolSettings, principalName: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="Principal's full name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <div className="flex items-center">
                    <Mail className="h-4 w-4 mr-1 text-gray-400" />
                    Contact Email
                  </div>
                </label>
                <input
                  type="email"
                  value={schoolSettings.email}
                  onChange={(e) => setSchoolSettings({...schoolSettings, email: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="contact@school.edu"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <div className="flex items-center">
                    <Phone className="h-4 w-4 mr-1 text-gray-400" />
                    Phone Number
                  </div>
                </label>
                <input
                  type="tel"
                  value={schoolSettings.phone}
                  onChange={(e) => setSchoolSettings({...schoolSettings, phone: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="+1 (555) 123-4567"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <div className="flex items-center">
                    <Globe className="h-4 w-4 mr-1 text-gray-400" />
                    Website
                  </div>
                </label>
                <input
                  type="url"
                  value={schoolSettings.website}
                  onChange={(e) => setSchoolSettings({...schoolSettings, website: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="https://www.school.edu"
                />
              </div>
            </div>
          </div>

          {/* Security Settings */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <div className="flex items-center mb-6">
              <Shield className="h-5 w-5 text-gray-500 dark:text-gray-400 mr-2" />
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Security Settings
              </h2>
            </div>
            <div className="space-y-6">
              {/* Password Change */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Change Password
                </h3>
                <div className="space-y-3">
                  <div className="relative">
                    <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                      Current Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword.current ? "text" : "password"}
                        value={passwordChange.currentPassword}
                        onChange={(e) => setPasswordChange({...passwordChange, currentPassword: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 pr-10"
                        placeholder="Enter current password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword({...showPassword, current: !showPassword.current})}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        {showPassword.current ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>
                  <div className="relative">
                    <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword.new ? "text" : "password"}
                        value={passwordChange.newPassword}
                        onChange={(e) => setPasswordChange({...passwordChange, newPassword: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 pr-10"
                        placeholder="Enter new password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword({...showPassword, new: !showPassword.new})}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        {showPassword.new ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>
                  <div className="relative">
                    <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword.confirm ? "text" : "password"}
                        value={passwordChange.confirmPassword}
                        onChange={(e) => setPasswordChange({...passwordChange, confirmPassword: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 pr-10"
                        placeholder="Confirm new password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword({...showPassword, confirm: !showPassword.confirm})}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        {showPassword.confirm ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>
                  <Button onClick={changePassword} loading={saving}>
                    <Key className="h-5 w-5 mr-2" />
                    Change Password
                  </Button>
                </div>
              </div>

              {/* Two-Factor Authentication */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    Two-Factor Authentication
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Add an extra layer of security to your account
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={twoFactorEnabled}
                    onChange={toggleTwoFactorAuth}
                    className="sr-only peer" 
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Settings */}
        <div className="space-y-6">
          {/* Notifications */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <Bell className="h-5 w-5 text-gray-500 dark:text-gray-400 mr-2" />
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Notifications
                </h2>
              </div>
              <Button variant="outline" size="sm" onClick={saveNotificationSettings}>
                Save
              </Button>
            </div>
            <div className="space-y-4">
              {Object.entries(notifications).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between">
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  </span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={value}
                      onChange={(e) => setNotifications({
                        ...notifications,
                        [key]: e.target.checked
                      })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Data Management */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <div className="flex items-center mb-4">
              <Save className="h-5 w-5 text-gray-500 dark:text-gray-400 mr-2" />
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Data Management
              </h2>
            </div>
            <div className="space-y-3">
              <Button variant="outline" className="w-full" onClick={handleExportData}>
                <Upload className="h-5 w-5 mr-2" />
                Export All Data
              </Button>
              <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                Download all school data in CSV format
              </p>
            </div>
          </div>

          {/* School Statistics */}
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-900/10 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              School Statistics
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">Total Teachers</span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {schoolSettings.totalTeachers || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">Total Students</span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {schoolSettings.totalStudents || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">Academic Year</span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {schoolSettings.academicYear}
                </span>
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-xl p-6">
            <div className="flex items-center mb-4">
              <Trash2 className="h-5 w-5 text-red-600 dark:text-red-400 mr-2" />
              <h2 className="text-lg font-semibold text-red-700 dark:text-red-300">
                Danger Zone
              </h2>
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-red-600 dark:text-red-400 mb-2">
                  Delete all student data
                </p>
                <Button 
                  variant="danger" 
                  className="w-full"
                  onClick={handleDeleteStudentData}
                >
                  Delete Student Data
                </Button>
              </div>
              <div>
                <p className="text-sm text-red-600 dark:text-red-400 mb-2">
                  Deactivate school account
                </p>
                <Button 
                  variant="danger-outline" 
                  className="w-full"
                  onClick={handleDeactivateAccount}
                >
                  Deactivate Account
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
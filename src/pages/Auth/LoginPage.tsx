// src/pages/Auth/LoginPage.tsx
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  LogIn, 
  AlertCircle,
  GraduationCap,
  BookOpen,
  ChevronRight,
  Shield,
  Crown,
  Home
} from 'lucide-react';
import GradientButton from '../../components/UI/GradientButton';
import AuthLayout from '../../components/Auth/AuthLayout';
import { motion, AnimatePresence } from 'framer-motion';

type LoginRole = 'student' | 'teacher' | 'principal' | 'superadmin' | null;
type LoginMethod = 'email' | 'demo';

const LoginPage: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState<LoginRole>(null);
  const [activeForm, setActiveForm] = useState<'role-select' | 'login-form'>('role-select');
  const [loginMethod, setLoginMethod] = useState<LoginMethod>('email');
  const [formData, setFormData] = useState({
  email: '',
  password: ''
  
});
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();
  const location = useLocation();
  const { login: authLogin } = useAuth();

  const roleConfig = {
    student: {
      title: "Student Login",
      subtitle: "Access your learning materials and assignments",
      icon: GraduationCap,
      color: "from-blue-500 to-cyan-500",
      iconColor: "text-blue-500",
      bgColor: "bg-blue-50 dark:bg-blue-900/20",
      demoData: {
        email: 'student@school.edu',
        password: 'password123',
        studentId: 'STU2024001'
      }
    },
    teacher: {
      title: "Teacher Login",
      subtitle: "Manage classes, assignments, and student progress",
      icon: BookOpen,
      color: "from-purple-500 to-pink-600",
      iconColor: "text-purple-500",
      bgColor: "bg-purple-50 dark:bg-purple-900/20",
      demoData: {
        email: 'teacher@school.edu',
        password: 'password123',
        teacherCode: 'TCH001'
      }
    },
    principal: {
      title: "School Principal Login",
      subtitle: "Manage school operations and analytics",
      icon: Shield,
      color: "from-indigo-500 to-purple-600",
      iconColor: "text-indigo-500",
      bgColor: "bg-indigo-50 dark:bg-indigo-900/20",
      demoData: {
        email: 'principal@school.edu',
        password: 'password123',
        principalCode: 'PRI001'
      }
    },
    superadmin: {
      title: "Super Admin Login",
      subtitle: "System administration and management",
      icon: Crown,
      color: "from-amber-500 to-orange-600",
      iconColor: "text-amber-500",
      bgColor: "bg-amber-50 dark:bg-amber-900/20",
      demoData: {
        email: 'admin@gmail.com',
        password: 'admin',
        superadminCode: 'SUPER001'
      }
    }
  };

  const handleRoleSelect = (role: LoginRole) => {
  setSelectedRole(role);
  setActiveForm('login-form');
  setError('');
  
  // Reset form data - only email and password
  setFormData({
    email: '',
    password: ''
  });
};

  const handleBackToRoleSelect = () => {
    setSelectedRole(null);
    setActiveForm('role-select');
    setError('');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  // In your LoginPage.tsx, no major changes needed, but here's the updated handleSubmit function:

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!selectedRole) return;
  
  setIsLoading(true);
  setError('');

  try {
    // Remove extraData completely
    await authLogin(formData.email, formData.password, selectedRole);
    
    // Navigate based on role
    const redirectPath = location.state?.from?.pathname || 
      (selectedRole === 'principal' ? '/dashboard/school' :
       selectedRole === 'teacher' ? '/dashboard/teacher' :
       selectedRole === 'superadmin' ? '/dashboard/admin' : '/dashboard/student');
    
    navigate(redirectPath, { replace: true });
    
  } catch (error: any) {
    console.error('Login error:', error);
    setError(error.message || 'Login failed. Please check your credentials and try again.');
  } finally {
    setIsLoading(false);
  }
};
  const RoleCard = ({ role, title, subtitle, icon: Icon, color }: any) => (
    <motion.button
      type="button"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => handleRoleSelect(role)}
      className={`relative p-6 rounded-2xl border-2 border-transparent hover:border-${color.split('-')[1]}-200 dark:hover:border-${color.split('-')[1]}-700 bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-all duration-300 group`}
    >
      <div className="flex items-start space-x-4">
        <div className={`p-3 rounded-xl bg-gradient-to-br ${color} group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1 text-left">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-gray-700 dark:group-hover:text-gray-300">
            {title}
          </h3>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            {subtitle}
          </p>
        </div>
        <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300 group-hover:translate-x-1 transition-transform" />
      </div>
      <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
    </motion.button>
  );

  return (
    <AuthLayout
      title={selectedRole ? `Welcome Back, ${selectedRole === 'principal' ? 'Principal' : selectedRole === 'superadmin' ? 'Super Admin' : selectedRole}` : "Welcome to IntelliLearn"}
      subtitle={selectedRole ? roleConfig[selectedRole].subtitle : "Select your role to continue"}
      showBackButton={selectedRole !== null}
      onBackClick={handleBackToRoleSelect}
    >
      {/* Back to Home Button */}
      <div className="absolute top-4 left-4 sm:top-6 sm:left-6">
        <Link
          to="/"
          className="inline-flex items-center text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <Home className="w-4 h-4 mr-2" />
          Back to Home
        </Link>
      </div>

      <AnimatePresence mode="wait">
        {activeForm === 'role-select' ? (
          <motion.div
            key="role-select"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="grid gap-4">
              <RoleCard
                role="student"
                title="Student Login"
                subtitle="Access learning materials and track progress"
                icon={GraduationCap}
                color="from-blue-500 to-cyan-500"
              />
              <RoleCard
                role="teacher"
                title="Teacher Login"
                subtitle="Manage classes and student performance"
                icon={BookOpen}
                color="from-purple-500 to-pink-600"
              />
              <RoleCard
                role="principal"
                title="School Principal Login"
                subtitle="Manage school operations and analytics"
                icon={Shield}
                color="from-indigo-500 to-purple-600"
              />
              <RoleCard
                role="superadmin"
                title="Super Admin Login"
                subtitle="System administration and management"
                icon={Crown}
                color="from-amber-500 to-orange-600"
              />
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="login-form"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            {selectedRole && (
              <div className={`p-4 rounded-xl ${roleConfig[selectedRole].bgColor} border border-current/20`}>
                <div className="flex items-center">
                  <div className={`p-2 rounded-lg bg-gradient-to-br ${roleConfig[selectedRole].color}`}>
                    {React.createElement(roleConfig[selectedRole].icon, { className: "w-5 h-5 text-white" })}
                  </div>
                  <div className="ml-3">
                    <h3 className="font-medium text-gray-900 dark:text-white">
                      {roleConfig[selectedRole].title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {roleConfig[selectedRole].subtitle}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4"
              >
                <div className="flex items-center">
                  <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mr-2" />
                  <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
                </div>
              </motion.div>
            )}

            <div className="space-y-4">
  <div>
    <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
      {selectedRole === 'student' ? 'Student Email' : 
       selectedRole === 'teacher' ? 'Teacher Email' : 
       selectedRole === 'principal' ? 'Principal Email' : 
       'Super Admin Email'}
    </label>
    <div className="relative">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <Mail className="h-5 w-5 text-gray-400" />
      </div>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        required
        value={formData.email}
        onChange={handleChange}
        disabled={isLoading}
        className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        placeholder={
          selectedRole === 'superadmin' ? 'admin@gmail.com' : 'you@school.edu'
        }
      />
    </div>
  </div>

  <div>
    <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
      Password
    </label>
    <div className="relative">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <Lock className="h-5 w-5 text-gray-400" />
      </div>
      <input
        id="password"
        name="password"
        type={showPassword ? "text" : "password"}
        autoComplete="current-password"
        required
        value={formData.password}
        onChange={handleChange}
        disabled={isLoading}
        className="block w-full pl-10 pr-10 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        placeholder={
          selectedRole === 'superadmin' ? 'admin' : '••••••••'
        }
      />
      <button
        type="button"
        onClick={() => setShowPassword(!showPassword)}
        disabled={isLoading}
        className="absolute inset-y-0 right-0 pr-3 flex items-center hover:scale-110 transition-transform disabled:cursor-not-allowed"
      >
        {showPassword ? (
          <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
        ) : (
          <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
        )}
      </button>
    </div>
  </div>
</div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  disabled={isLoading}
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700 dark:text-gray-300">
                  Remember me
                </label>
              </div>

              <Link
                to="/forgot-password"
                className="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            <GradientButton
              type="submit"
              isLoading={isLoading}
              disabled={isLoading}
              className={`w-full py-3 text-lg bg-gradient-to-r ${selectedRole ? roleConfig[selectedRole].color : 'from-blue-500 to-purple-600'}`}
            >
              <LogIn className="w-5 h-5 mr-2" />
              {selectedRole === 'superadmin' ? 'Login as Super Admin' : `Sign In as ${selectedRole === 'principal' ? 'Principal' : selectedRole}`}
            </GradientButton>

            {selectedRole === 'superadmin' && (
              <div className="text-sm text-gray-600 dark:text-gray-400 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="font-medium mb-1">Default Super Admin Credentials:</p>
                <p>Email: <span className="font-mono">admin@gmail.com</span></p>
                <p>Password: <span className="font-mono">admin</span></p>
              </div>
            )}

            <div className="text-center mt-6">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Are you a School Principal?{' '}
                <Link
                  to="/contact"
                  className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                >
                  Register your school
                </Link>
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                Don't have an account?{' '}
                <Link
                  to="/signup"
                  className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                >
                  Sign up now
                </Link>
              </p>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </AuthLayout>
  );
};

export default LoginPage;
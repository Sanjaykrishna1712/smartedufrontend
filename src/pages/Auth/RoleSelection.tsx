// src/pages/Auth/RoleSelection.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  GraduationCap, 
  BookOpen, 
  Users, 
  Building,
  ChevronRight,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import GradientButton from '../../components/UI/GradientButton';

interface RoleOption {
  id: 'student' | 'teacher' | 'parent' | 'admin' | 'principal';
  title: string;
  description: string;
  icon: React.ReactNode;
  gradient: string;
  features: string[];
}

const RoleSelection: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState<'student' | 'teacher' | 'parent' | 'admin' | 'principal' | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const roleOptions: RoleOption[] = [
    {
      id: 'student',
      title: 'Student',
      description: 'I\'m here to learn and grow with AI-powered personalized education',
      icon: <GraduationCap className="w-8 h-8" />,
      gradient: 'from-blue-500 to-cyan-400',
      features: ['AI Tutor', 'Personalized Learning Path', 'Gamified Learning', 'Progress Analytics']
    },
    {
      id: 'teacher',
      title: 'Teacher',
      description: 'I create content, guide students, and monitor progress',
      icon: <BookOpen className="w-8 h-8" />,
      gradient: 'from-purple-500 to-pink-500',
      features: ['Class Management', 'AI Recommendations', 'Assignment Creator', 'Student Analytics']
    },
    {
      id: 'parent',
      title: 'Parent',
      description: 'I monitor my child\'s progress and support their learning journey',
      icon: <Users className="w-8 h-8" />,
      gradient: 'from-green-500 to-emerald-400',
      features: ['Progress Tracking', 'Study Time Reports', 'Achievement Alerts', 'Teacher Communication']
    },
    {
      id: 'admin',
      title: 'Platform Admin',
      description: 'I manage the entire platform and system configuration',
      icon: <ShieldCheck className="w-8 h-8" />,
      gradient: 'from-orange-500 to-red-500',
      features: ['System Settings', 'User Management', 'Platform Analytics', 'Feature Management']
    },
    {
      id: 'principal',
      title: 'School Principal/Admin',
      description: 'I manage my school, staff, students, and institutional operations',
      icon: <Building className="w-8 h-8" />,
      gradient: 'from-indigo-500 to-purple-600',
      features: ['School Management', 'Staff Management', 'Student Analytics', 'Institution Settings']
    }
  ];

  const handleRoleSelect = (roleId: 'student' | 'teacher' | 'parent' | 'admin' | 'principal') => {
    setSelectedRole(roleId);
  };

  const handleContinue = async () => {
    if (!selectedRole) return;
    
    setIsLoading(true);
    
    // Store role in localStorage
    localStorage.setItem('user_role', selectedRole);
    
    // For principal, set hasCompletedOnboarding to true
    if (selectedRole === 'principal') {
      localStorage.setItem('onboarding_data', JSON.stringify({
        role: 'principal',
        completed: true
      }));
    }
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Navigate based on role
    switch(selectedRole) {
      case 'student':
        navigate('/onboarding/student');
        break;
      case 'principal':
        navigate('/dashboard/school');
        break;
      default:
        navigate(`/dashboard/${selectedRole}`);
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 px-6 py-3 rounded-full mb-6">
            <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span className="text-lg font-medium text-blue-700 dark:text-blue-300">
              Choose Your Role
            </span>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Welcome to <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500 bg-clip-text text-transparent">IntelliLearn</span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Select your role to get a personalized experience tailored just for you
          </p>
        </div>

        {/* Role Cards Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {roleOptions.map((role) => (
            <button
              key={role.id}
              onClick={() => handleRoleSelect(role.id)}
              className={`relative group bg-white dark:bg-gray-800 rounded-2xl p-6 border-2 transition-all duration-300 ${
                selectedRole === role.id
                  ? 'border-blue-500 shadow-2xl scale-[1.02]'
                  : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-xl'
              }`}
            >
              {/* Selection Indicator */}
              {selectedRole === role.id && (
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                  <div className="w-3 h-3 bg-white rounded-full" />
                </div>
              )}

              {/* Icon */}
              <div className={`w-16 h-16 bg-gradient-to-r ${role.gradient} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                <div className="text-white">
                  {role.icon}
                </div>
              </div>

              {/* Content */}
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                {role.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                {role.description}
              </p>

              {/* Features */}
              <div className="space-y-2">
                {role.features.map((feature, index) => (
                  <div key={index} className="flex items-center text-sm">
                    <div className="w-1.5 h-1.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mr-2" />
                    <span className="text-gray-700 dark:text-gray-300">{feature}</span>
                  </div>
                ))}
              </div>

              {/* Hover Overlay */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r opacity-0 group-hover:opacity-5 transition-opacity duration-300 pointer-events-none from-blue-500 to-purple-500" />
            </button>
          ))}
        </div>

        {/* Continue Button */}
        <div className="max-w-md mx-auto">
          <GradientButton
            onClick={handleContinue}
            disabled={!selectedRole}
            isLoading={isLoading}
            className="w-full py-4 text-lg"
          >
            <span>Continue as {selectedRole ? roleOptions.find(r => r.id === selectedRole)?.title : '...'}</span>
            <ChevronRight className="w-5 h-5 ml-2" />
          </GradientButton>
          
          <p className="text-center text-gray-500 dark:text-gray-400 text-sm mt-4">
            You can change your role later in settings
          </p>
        </div>

        {/* Preview Section */}
        {selectedRole && (
          <div className="mt-12 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-8">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">
              What you'll get as a <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {roleOptions.find(r => r.id === selectedRole)?.title}
              </span>
            </h3>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6">
                <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-4">Dashboard Preview</h4>
                <div className="space-y-3">
                  <div className="h-3 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full w-3/4"></div>
                  <div className="h-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full w-1/2"></div>
                  <div className="h-3 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full w-5/6"></div>
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6">
                <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-4">Key Features</h4>
                <ul className="space-y-2">
                  {roleOptions
                    .find(r => r.id === selectedRole)
                    ?.features.map((feature, index) => (
                      <li key={index} className="flex items-center">
                        <div className="w-2 h-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mr-3" />
                        <span className="text-gray-700 dark:text-gray-300">{feature}</span>
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RoleSelection;
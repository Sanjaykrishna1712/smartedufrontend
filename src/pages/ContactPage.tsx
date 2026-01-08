import React, { useState } from 'react';
import { 
  Send, 
  Building2, 
  User, 
  Mail, 
  Phone, 
  Users, 
  GraduationCap, 
  Globe, 
  MapPin, 
  Calendar,
  CheckCircle,
  Clock,
  AlertCircle,
  Shield,
  MessageSquare,
  Award,
  BookOpen,
  Target,
  TrendingUp
} from 'lucide-react';
import Layout from '../components/Layout';

interface SchoolInfo {
  schoolName: string;
  schoolId: string;
  principalName: string;
  email: string;
  phone: string;
  schoolType: string;
  studentCount: string;
  grades: string[];
  address: string;
  city: string;
  state: string;
  country: string;
  website: string;
  interests: string[];
  message: string;
  preferredContact: string;
  timeline: string;
}

const ContactPage: React.FC = () => {
  const [schoolInfo, setSchoolInfo] = useState<SchoolInfo>({
    schoolName: '',
    schoolId: '',
    principalName: '',
    email: '',
    phone: '',
    schoolType: '',
    studentCount: '',
    grades: [],
    address: '',
    city: '',
    state: '',
    country: '',
    website: '',
    interests: [],
    message: '',
    preferredContact: 'email',
    timeline: '3_months'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<{[key: string]: string}>({});

  const schoolTypes = [
    'Elementary School',
    'Middle School',
    'High School',
    'Private School',
    'Public School',
    'Charter School',
    'International School',
    'University',
    'College',
    'Vocational School'
  ];

  const gradeRanges = [
    'Pre-K',
    'K-5',
    '6-8',
    '9-12',
    'Undergraduate',
    'Graduate',
    'All Grades'
  ];

  const interests = [
    'AI-Powered Learning',
    'Teacher Training',
    'Student Analytics',
    'Gamified Learning',
    'STEM Education',
    'Language Learning',
    'Special Education',
    'Test Preparation',
    'Curriculum Integration',
    'Parent Portal',
    'Administrative Tools',
    'Custom Development'
  ];

  const timelineOptions = [
    { value: 'immediate', label: 'Immediate (< 1 month)' },
    { value: '1_month', label: 'Within 1 month' },
    { value: '3_months', label: 'Within 3 months' },
    { value: '6_months', label: 'Within 6 months' },
    { value: 'planning', label: 'Just exploring options' }
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setSchoolInfo(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, checked } = e.target;
    if (name === 'grades' || name === 'interests') {
      setSchoolInfo(prev => ({
        ...prev,
        [name]: checked 
          ? [...(prev[name] as string[]), value]
          : (prev[name] as string[]).filter(item => item !== value)
      }));
    }
  };

  const validateStep1 = () => {
    const newErrors: {[key: string]: string} = {};
    
    if (!schoolInfo.schoolName.trim()) {
      newErrors.schoolName = 'School name is required';
    }
    if (!schoolInfo.schoolId.trim()) {
      newErrors.schoolId = 'School ID is required';
    }
    if (!schoolInfo.principalName.trim()) {
      newErrors.principalName = "Principal's name is required";
    }
    if (!schoolInfo.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(schoolInfo.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!schoolInfo.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }
    if (!schoolInfo.schoolType.trim()) {
      newErrors.schoolType = 'School type is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors: {[key: string]: string} = {};
    
    if (!schoolInfo.address.trim()) {
      newErrors.address = 'Address is required';
    }
    if (!schoolInfo.city.trim()) {
      newErrors.city = 'City is required';
    }
    if (!schoolInfo.state.trim()) {
      newErrors.state = 'State/Province is required';
    }
    if (!schoolInfo.country.trim()) {
      newErrors.country = 'Country is required';
    }
    if (schoolInfo.interests.length === 0) {
      newErrors.interests = 'Please select at least one area of interest';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Validate all steps before submitting
    if (!validateStep1() || !validateStep2()) {
      alert('Please fill in all required fields');
      setIsSubmitting(false);
      return;
    }

    try {
      console.log("📤 Sending payload:", schoolInfo);
      
      const response = await fetch('https://smartedubackend-1.onrender.com/api/school-contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...schoolInfo,
          grades: schoolInfo.grades,
          interests: schoolInfo.interests,
          studentCount: schoolInfo.studentCount // Make sure this is included
        })
      });

      console.log("📥 Response status:", response.status);
      
      const data = await response.json();
      console.log("📥 Response data:", data);
      
      if (!response.ok) {
        throw new Error(data.error || data.message || `Submission failed with status ${response.status}`);
      }

      setIsSubmitted(true);
      // Reset after 5 seconds
      setTimeout(() => {
        setIsSubmitted(false);
        setSchoolInfo({
          schoolName: '',
          schoolId: '',
          principalName: '',
          email: '',
          phone: '',
          schoolType: '',
          studentCount: '',
          grades: [],
          address: '',
          city: '',
          state: '',
          country: '',
          website: '',
          interests: [],
          message: '',
          preferredContact: 'email',
          timeline: '3_months'
        });
        setStep(1);
        setErrors({});
      }, 5000);

    } catch (err: any) {
      console.error('❌ Submission error:', err);
      alert(err.message || 'Submission failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => {
    if (step === 1) {
      if (!validateStep1()) {
        return;
      }
    } else if (step === 2) {
      if (!validateStep2()) {
        return;
      }
    }
    
    if (step < 3) setStep(step + 1);
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const benefits = [
    {
      icon: <Target className="w-6 h-6" />,
      title: "Personalized Implementation",
      description: "Custom solution tailored to your school's specific needs"
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: "Student Performance Boost",
      description: "Average 30% improvement in student outcomes"
    },
    {
      icon: <Award className="w-6 h-6" />,
      title: "Teacher Support",
      description: "Comprehensive training and ongoing support"
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Data Security",
      description: "Enterprise-grade security and privacy protection"
    }
  ];

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        {/* Benefits Section */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-center mb-8 text-gray-900 dark:text-white">
            Why Schools Choose IntelliLearn
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit, index) => (
              <div 
                key={index}
                className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center mb-4">
                  <div className="text-white">
                    {benefit.icon}
                  </div>
                </div>
                <h3 className="font-bold text-lg mb-2 text-gray-900 dark:text-white">
                  {benefit.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-12">
          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
              {/* Progress Steps */}
              <div className="flex justify-between mb-8">
                {[1, 2, 3].map((stepNumber) => (
                  <div key={stepNumber} className="flex flex-col items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${
                      step >= stepNumber 
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' 
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-400'
                    }`}>
                      {step > stepNumber ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : (
                        <span className="font-bold">{stepNumber}</span>
                      )}
                    </div>
                    <span className={`text-sm font-medium ${
                      step >= stepNumber 
                        ? 'text-gray-900 dark:text-white' 
                        : 'text-gray-500'
                    }`}>
                      {stepNumber === 1 && 'School Info'}
                      {stepNumber === 2 && 'Needs'}
                      {stepNumber === 3 && 'Contact'}
                    </span>
                  </div>
                ))}
              </div>

              {isSubmitted ? (
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                    Thank You!
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-6">
                    We've received your inquiry. Our education specialist will contact you within 24 hours.
                  </p>
                  <div className="flex items-center justify-center text-gray-500">
                    <Clock className="w-4 h-4 mr-2" />
                    <span>Redirecting in 5 seconds...</span>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  {/* Step 1: Basic Information */}
                  {step === 1 && (
                    <div className="space-y-6">
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                        School Information
                      </h3>
                      
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            <Building2 className="w-4 h-4 inline-block mr-1" />
                            School Name *
                          </label>
                          <input
                            type="text"
                            name="schoolName"
                            value={schoolInfo.schoolName}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                              errors.schoolName 
                                ? 'border-red-500 dark:border-red-500' 
                                : 'border-gray-300 dark:border-gray-600'
                            }`}
                            placeholder="Enter your school name"
                          />
                          {errors.schoolName && (
                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.schoolName}</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            <Building2 className="w-4 h-4 inline-block mr-1" />
                            School ID *
                          </label>
                          <input
                            type="text"
                            name="schoolId"
                            value={schoolInfo.schoolId}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                              errors.schoolId 
                                ? 'border-red-500 dark:border-red-500' 
                                : 'border-gray-300 dark:border-gray-600'
                            }`}
                            placeholder="Enter your school ID"
                          />
                          {errors.schoolId && (
                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.schoolId}</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            <User className="w-4 h-4 inline-block mr-1" />
                            Principal's Name *
                          </label>
                          <input
                            type="text"
                            name="principalName"
                            value={schoolInfo.principalName}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                              errors.principalName 
                                ? 'border-red-500 dark:border-red-500' 
                                : 'border-gray-300 dark:border-gray-600'
                            }`}
                            placeholder="Principal's full name"
                          />
                          {errors.principalName && (
                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.principalName}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            <Mail className="w-4 h-4 inline-block mr-1" />
                            Email Address *
                          </label>
                          <input
                            type="email"
                            name="email"
                            value={schoolInfo.email}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                              errors.email 
                                ? 'border-red-500 dark:border-red-500' 
                                : 'border-gray-300 dark:border-gray-600'
                            }`}
                            placeholder="principal@school.edu"
                          />
                          {errors.email && (
                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.email}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            <Phone className="w-4 h-4 inline-block mr-1" />
                            Phone Number *
                          </label>
                          <input
                            type="tel"
                            name="phone"
                            value={schoolInfo.phone}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                              errors.phone 
                                ? 'border-red-500 dark:border-red-500' 
                                : 'border-gray-300 dark:border-gray-600'
                            }`}
                            placeholder="+1 (555) 123-4567"
                          />
                          {errors.phone && (
                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.phone}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            <GraduationCap className="w-4 h-4 inline-block mr-1" />
                            School Type *
                          </label>
                          <select
                            name="schoolType"
                            value={schoolInfo.schoolType}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                              errors.schoolType 
                                ? 'border-red-500 dark:border-red-500' 
                                : 'border-gray-300 dark:border-gray-600'
                            }`}
                          >
                            <option value="">Select school type</option>
                            {schoolTypes.map(type => (
                              <option key={type} value={type}>{type}</option>
                            ))}
                          </select>
                          {errors.schoolType && (
                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.schoolType}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            <Users className="w-4 h-4 inline-block mr-1" />
                            Number of Students *
                          </label>
                          <input
                            type="text"
                            name="studentCount"
                            value={schoolInfo.studentCount}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="e.g., 500-1000"
                          />
                        </div>
                      </div>

                      <div className="pt-4">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                          <BookOpen className="w-4 h-4 inline-block mr-1" />
                          Grade Levels
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {gradeRanges.map(grade => (
                            <label key={grade} className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                name="grades"
                                value={grade}
                                checked={schoolInfo.grades.includes(grade)}
                                onChange={handleCheckboxChange}
                                className="rounded border-gray-300 dark:border-gray-600"
                              />
                              <span className="text-gray-700 dark:text-gray-300">{grade}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={nextStep}
                          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Next: School Details
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Step 2: School Details */}
                  {step === 2 && (
                    <div className="space-y-6">
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                        School Details & Requirements
                      </h3>

                      <div className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              <MapPin className="w-4 h-4 inline-block mr-1" />
                              School Address *
                            </label>
                            <input
                              type="text"
                              name="address"
                              value={schoolInfo.address}
                              onChange={handleChange}
                              className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                errors.address 
                                  ? 'border-red-500 dark:border-red-500' 
                                  : 'border-gray-300 dark:border-gray-600'
                              }`}
                              placeholder="Street address"
                            />
                            {errors.address && (
                              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.address}</p>
                            )}
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              City *
                            </label>
                            <input
                              type="text"
                              name="city"
                              value={schoolInfo.city}
                              onChange={handleChange}
                              className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                errors.city 
                                  ? 'border-red-500 dark:border-red-500' 
                                  : 'border-gray-300 dark:border-gray-600'
                              }`}
                              placeholder="City"
                            />
                            {errors.city && (
                              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.city}</p>
                            )}
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              State/Province *
                            </label>
                            <input
                              type="text"
                              name="state"
                              value={schoolInfo.state}
                              onChange={handleChange}
                              className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                errors.state 
                                  ? 'border-red-500 dark:border-red-500' 
                                  : 'border-gray-300 dark:border-gray-600'
                              }`}
                              placeholder="State or province"
                            />
                            {errors.state && (
                              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.state}</p>
                            )}
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Country *
                            </label>
                            <input
                              type="text"
                              name="country"
                              value={schoolInfo.country}
                              onChange={handleChange}
                              className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                errors.country 
                                  ? 'border-red-500 dark:border-red-500' 
                                  : 'border-gray-300 dark:border-gray-600'
                              }`}
                              placeholder="Country"
                            />
                            {errors.country && (
                              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.country}</p>
                            )}
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            <Globe className="w-4 h-4 inline-block mr-1" />
                            School Website
                          </label>
                          <input
                            type="url"
                            name="website"
                            value={schoolInfo.website}
                            onChange={handleChange}
                            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="https://www.school.edu"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                            <Target className="w-4 h-4 inline-block mr-1" />
                            Areas of Interest *
                          </label>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {interests.map(interest => (
                              <label key={interest} className="flex items-center space-x-2 p-2 bg-gray-50 dark:bg-gray-900 rounded-lg">
                                <input
                                  type="checkbox"
                                  name="interests"
                                  value={interest}
                                  checked={schoolInfo.interests.includes(interest)}
                                  onChange={handleCheckboxChange}
                                  className="rounded border-gray-300 dark:border-gray-600"
                                />
                                <span className="text-gray-700 dark:text-gray-300 text-sm">{interest}</span>
                              </label>
                            ))}
                          </div>
                          {errors.interests && (
                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.interests}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            <Calendar className="w-4 h-4 inline-block mr-1" />
                            Implementation Timeline *
                          </label>
                          <div className="space-y-2">
                            {timelineOptions.map(option => (
                              <label key={option.value} className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                                <input
                                  type="radio"
                                  name="timeline"
                                  value={option.value}
                                  checked={schoolInfo.timeline === option.value}
                                  onChange={handleChange}
                                  className="text-blue-600"
                                />
                                <span className="text-gray-700 dark:text-gray-300">{option.label}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-between pt-6">
                        <button
                          type="button"
                          onClick={prevStep}
                          className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                        >
                          Back
                        </button>
                        <button
                          type="button"
                          onClick={nextStep}
                          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Next: Final Details
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Step 3: Final Details */}
                  {step === 3 && (
                    <div className="space-y-6">
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                        Additional Information
                      </h3>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          <MessageSquare className="w-4 h-4 inline-block mr-1" />
                          Tell us about your goals
                        </label>
                        <textarea
                          name="message"
                          value={schoolInfo.message}
                          onChange={handleChange}
                          rows={4}
                          className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="What are your main goals for implementing AI learning? Any specific challenges you're facing?"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                          Preferred Contact Method *
                        </label>
                        <div className="grid grid-cols-2 gap-4">
                          <label className="flex items-center justify-center p-4 border-2 border-gray-300 dark:border-gray-600 rounded-lg hover:border-blue-500 cursor-pointer">
                            <input
                              type="radio"
                              name="preferredContact"
                              value="email"
                              checked={schoolInfo.preferredContact === 'email'}
                              onChange={handleChange}
                              className="sr-only"
                            />
                            <div className="text-center">
                              <Mail className="w-6 h-6 mx-auto mb-2" />
                              <span className="text-gray-700 dark:text-gray-300">Email</span>
                            </div>
                          </label>
                          <label className="flex items-center justify-center p-4 border-2 border-gray-300 dark:border-gray-600 rounded-lg hover:border-blue-500 cursor-pointer">
                            <input
                              type="radio"
                              name="preferredContact"
                              value="phone"
                              checked={schoolInfo.preferredContact === 'phone'}
                              onChange={handleChange}
                              className="sr-only"
                            />
                            <div className="text-center">
                              <Phone className="w-6 h-6 mx-auto mb-2" />
                              <span className="text-gray-700 dark:text-gray-300">Phone Call</span>
                            </div>
                          </label>
                        </div>
                      </div>

                      <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-4">
                        <div className="flex items-start space-x-3">
                          <AlertCircle className="w-5 h-5 text-blue-500 mt-0.5" />
                          <div className="text-sm text-gray-700 dark:text-gray-300">
                            <p className="font-medium mb-1">What happens next?</p>
                            <ol className="list-decimal list-inside space-y-1">
                              <li>You'll receive a confirmation email</li>
                              <li>Our education specialist will contact you within 24 hours</li>
                              <li>Schedule a personalized demo for your team</li>
                              <li>Receive a custom proposal and implementation plan</li>
                            </ol>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-between pt-6">
                        <button
                          type="button"
                          onClick={prevStep}
                          className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                        >
                          Back
                        </button>
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                        >
                          {isSubmitting ? (
                            <>
                              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              <span>Submitting...</span>
                            </>
                          ) : (
                            <>
                              <Send className="w-5 h-5" />
                              <span>Submit Inquiry</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </form>
              )}
            </div>
          </div>

          {/* Contact Information */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-8">
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-8">
                <h3 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
                  Quick Support
                </h3>
                
                <div className="space-y-6">
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Phone className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 dark:text-white">Call Us</h4>
                      <p className="text-gray-600 dark:text-gray-300">+1 (555) 123-4567</p>
                      <p className="text-sm text-gray-500">Mon-Fri, 9AM-6PM EST</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Mail className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 dark:text-white">Email Us</h4>
                      <p className="text-gray-600 dark:text-gray-300">schools@intellilearn.com</p>
                      <p className="text-sm text-gray-500">Response within 24 hours</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center flex-shrink-0">
                      <MessageSquare className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 dark:text-white">Live Chat</h4>
                      <p className="text-gray-600 dark:text-gray-300">Available on website</p>
                      <p className="text-sm text-gray-500">Real-time support</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg">
                <h3 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
                  What You'll Get
                </h3>
                
                <ul className="space-y-4">
                  <li className="flex items-start space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 dark:text-gray-300">Personalized demo session</span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 dark:text-gray-300">Custom implementation plan</span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 dark:text-gray-300">Free teacher training</span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 dark:text-gray-300">Pricing for institutions</span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 dark:text-gray-300">Success case studies</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ContactPage;
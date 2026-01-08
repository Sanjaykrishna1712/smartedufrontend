// src/pages/Auth/StudentOnboarding.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BookOpen, 
  Target, 
  Clock, 
  Brain,
  CheckCircle,
  ChevronRight,
  ChevronLeft,
  Sparkles
} from 'lucide-react';
import GradientButton from '../../components/UI/GradientButton';
import OnboardingProgress from '../../components/Auth/OnboardingProgress';

interface OnboardingData {
  academicLevel: string;
  primaryGoal: string;
  subjects: string[];
  learningStyle: string[];
  dailyStudyTime: string;
  assessmentAnswers: { [key: number]: number };
}

const StudentOnboarding: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState<OnboardingData>({
    academicLevel: '',
    primaryGoal: '',
    subjects: [],
    learningStyle: [],
    dailyStudyTime: '1',
    assessmentAnswers: {}
  });

  // Options
  const academicLevels = [
    'Elementary School (Grades 1-5)',
    'Middle School (Grades 6-8)',
    'High School (Grades 9-12)',
    'Undergraduate',
    'Graduate',
    'Professional Development'
  ];

  const primaryGoals = [
    'Score higher in exams',
    'Learn new skills',
    'Complete curriculum',
    'Prepare for competitive exams',
    'Improve grades',
    'Explore interests'
  ];

  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology',
    'Computer Science', 'History', 'Geography', 'Economics',
    'Literature', 'Languages', 'Art', 'Music'
  ];

  const learningStyles = [
    { id: 'video', label: 'Video Lessons', icon: '🎥' },
    { id: 'reading', label: 'Reading & Articles', icon: '📖' },
    { id: 'interactive', label: 'Interactive Exercises', icon: '✍️' },
    { id: 'gamified', label: 'Gamified Quizzes', icon: '🧩' },
    { id: 'audio', label: 'Audio & Podcasts', icon: '🎧' }
  ];

  const studyTimes = ['30 min', '1 hr', '2 hrs', '3+ hrs'];

  // Math assessment questions (for demo)
  const assessmentQuestions = [
    { id: 1, question: 'What is 15% of 200?', options: ['20', '30', '25', '35'], correct: 1 },
    { id: 2, question: 'Solve for x: 2x + 5 = 15', options: ['5', '10', '7.5', '6'], correct: 0 },
    { id: 3, question: 'What is the area of a circle with radius 7?', options: ['154', '49π', '44π', '14π'], correct: 1 },
    { id: 4, question: 'Simplify: (3x²)(2x³)', options: ['6x⁵', '5x⁵', '6x⁶', '5x⁶'], correct: 0 },
    { id: 5, question: 'What is the slope of y = 2x + 3?', options: ['2', '3', '1/2', '-2'], correct: 0 }
  ];

  const handleInputChange = (field: keyof OnboardingData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubjectToggle = (subject: string) => {
    setFormData(prev => ({
      ...prev,
      subjects: prev.subjects.includes(subject)
        ? prev.subjects.filter(s => s !== subject)
        : [...prev.subjects, subject]
    }));
  };

  const handleLearningStyleToggle = (styleId: string) => {
    setFormData(prev => ({
      ...prev,
      learningStyle: prev.learningStyle.includes(styleId)
        ? prev.learningStyle.filter(s => s !== styleId)
        : [...prev.learningStyle, styleId].slice(0, 2) // Max 2 selections
    }));
  };

  const handleAssessmentAnswer = (questionId: number, answerIndex: number) => {
    setFormData(prev => ({
      ...prev,
      assessmentAnswers: { ...prev.assessmentAnswers, [questionId]: answerIndex }
    }));
  };

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    setIsLoading(true);
    
    // Save onboarding data to localStorage
    localStorage.setItem('onboarding_data', JSON.stringify(formData));
    
    // Calculate initial proficiency (demo)
    const correctAnswers = Object.entries(formData.assessmentAnswers).filter(
      ([qId, answer]) => assessmentQuestions[parseInt(qId) - 1]?.correct === answer
    ).length;
    
    const proficiency = Math.round((correctAnswers / assessmentQuestions.length) * 100);
    localStorage.setItem('initial_proficiency', proficiency.toString());
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Navigate to dashboard
    navigate('/dashboard/student');
    
    setIsLoading(false);
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-8">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
                Academic Profile
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Let's start by understanding your academic background and goals
              </p>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  What is your current academic level?
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {academicLevels.map((level, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleInputChange('academicLevel', level)}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${
                        formData.academicLevel === level
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                      }`}
                    >
                      <div className="flex items-center">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mr-3 ${
                          formData.academicLevel === level
                            ? 'border-blue-500 bg-blue-500'
                            : 'border-gray-300'
                        }`}>
                          {formData.academicLevel === level && (
                            <CheckCircle className="w-4 h-4 text-white" />
                          )}
                        </div>
                        <span className="font-medium text-gray-900 dark:text-white">{level}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  What is your primary learning goal?
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {primaryGoals.map((goal, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleInputChange('primaryGoal', goal)}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${
                        formData.primaryGoal === goal
                          ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-purple-300'
                      }`}
                    >
                      <div className="flex items-center">
                        <Target className="w-5 h-5 mr-3 text-purple-500" />
                        <span className="font-medium text-gray-900 dark:text-white">{goal}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Select subjects you're interested in (Select up to 5)
                </label>
                <div className="flex flex-wrap gap-2">
                  {subjects.map((subject) => (
                    <button
                      key={subject}
                      type="button"
                      onClick={() => handleSubjectToggle(subject)}
                      className={`px-4 py-2 rounded-full border transition-all ${
                        formData.subjects.includes(subject)
                          ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white border-transparent'
                          : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-blue-400'
                      }`}
                    >
                      {subject}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-8">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Brain className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
                Learning Preferences
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Help us personalize your learning experience
              </p>
            </div>

            <div className="space-y-8">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
                  How do you prefer to learn? (Select up to 2)
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {learningStyles.map((style) => (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => handleLearningStyleToggle(style.id)}
                      className={`p-6 rounded-2xl border-2 flex flex-col items-center justify-center transition-all ${
                        formData.learningStyle.includes(style.id)
                          ? 'border-green-500 bg-green-50 dark:bg-green-900/20 scale-105'
                          : 'border-gray-200 dark:border-gray-700 hover:border-green-300'
                      }`}
                    >
                      <span className="text-3xl mb-3">{style.icon}</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {style.label}
                      </span>
                      {formData.learningStyle.includes(style.id) && (
                        <div className="mt-3 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                          <CheckCircle className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
                  How much time can you dedicate daily to learning?
                </label>
                <div className="relative pt-8">
                  <div className="flex justify-between mb-2">
                    {studyTimes.map((time, index) => (
                      <button
                        key={time}
                        type="button"
                        onClick={() => handleInputChange('dailyStudyTime', (index + 1).toString())}
                        className={`flex flex-col items-center ${
                          parseInt(formData.dailyStudyTime) === index + 1
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-gray-500'
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 ${
                          parseInt(formData.dailyStudyTime) === index + 1
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-200 dark:bg-gray-700'
                        }`}>
                          {index + 1}
                        </div>
                        <span className="text-sm">{time}</span>
                      </button>
                    ))}
                  </div>
                  <div className="absolute top-0 left-0 right-0 h-2 bg-gray-200 dark:bg-gray-700 rounded-full">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full transition-all duration-300"
                      style={{ width: `${(parseInt(formData.dailyStudyTime) / 4) * 100}%` }}
                    />
                  </div>
                </div>
                <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-gray-800 dark:to-gray-900 rounded-xl">
                  <div className="flex items-center">
                    <Clock className="w-5 h-5 text-blue-500 mr-2" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      Based on your selection, we'll optimize content for {studyTimes[parseInt(formData.dailyStudyTime) - 1]} sessions
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-8">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
                Initial Assessment
              </h2>
              <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                Answer a few questions to help us gauge your starting point and create a personalized learning path
              </p>
            </div>

            <div className="space-y-8">
              {assessmentQuestions.map((q, qIndex) => (
                <div key={q.id} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                  <div className="flex items-start mb-6">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center mr-4">
                      <span className="text-white font-bold">{q.id}</span>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                        {q.question}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Select the correct answer
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {q.options.map((option, oIndex) => (
                      <button
                        key={oIndex}
                        type="button"
                        onClick={() => handleAssessmentAnswer(q.id, oIndex)}
                        className={`p-4 rounded-xl border-2 text-left transition-all ${
                          formData.assessmentAnswers[q.id] === oIndex
                            ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                            : 'border-gray-200 dark:border-gray-700 hover:border-green-300'
                        }`}
                      >
                        <div className="flex items-center">
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mr-3 ${
                            formData.assessmentAnswers[q.id] === oIndex
                              ? 'border-green-500 bg-green-500'
                              : 'border-gray-300'
                          }`}>
                            {formData.assessmentAnswers[q.id] === oIndex && (
                              <CheckCircle className="w-4 h-4 text-white" />
                            )}
                          </div>
                          <span className="font-medium text-gray-900 dark:text-white">{option}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl">
              <div className="flex items-center">
                <Sparkles className="w-6 h-6 text-green-500 mr-3" />
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white">
                    Why this assessment?
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                    This helps our AI understand your current level and create a perfectly tailored learning journey
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      case 4:
        const answeredQuestions = Object.keys(formData.assessmentAnswers).length;
        const correctAnswers = Object.entries(formData.assessmentAnswers).filter(
          ([qId, answer]) => assessmentQuestions[parseInt(qId) - 1]?.correct === answer
        ).length;
        const proficiency = Math.round((correctAnswers / assessmentQuestions.length) * 100);

        return (
          <div className="space-y-8">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
                You're All Set! 🎉
              </h2>
              <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                Your AI tutor is getting ready. Here's what we've learned about you:
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-6">
                <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-4">Your Profile</h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Academic Level:</span>
                    <span className="font-medium text-gray-900 dark:text-white">{formData.academicLevel}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Primary Goal:</span>
                    <span className="font-medium text-gray-900 dark:text-white">{formData.primaryGoal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Subjects:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {formData.subjects.slice(0, 3).join(', ')}
                      {formData.subjects.length > 3 && '...'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Study Time:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {studyTimes[parseInt(formData.dailyStudyTime) - 1]}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-6">
                <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-4">Assessment Results</h4>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-gray-600 dark:text-gray-400">Initial Proficiency</span>
                      <span className="font-bold text-blue-600">{proficiency}%</span>
                    </div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-1000"
                        style={{ width: `${proficiency}%` }}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-3 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                      <div className="text-2xl font-bold text-green-600">{correctAnswers}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Correct</div>
                    </div>
                    <div className="text-center p-3 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                      <div className="text-2xl font-bold text-blue-600">{answeredQuestions}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Answered</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500 rounded-2xl p-8 text-center">
              <h3 className="text-2xl font-bold text-white mb-4">Ready to Start Your Journey?</h3>
              <p className="text-blue-100 mb-6">
                Based on your inputs, your AI tutor will focus on {formData.subjects[0] || 'Mathematics'} 
                and recommend {formData.learningStyle[0]?.replace(' Lessons', '') || 'Interactive'} content
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={handleBack}
                  className="px-8 py-3 bg-white/20 text-white rounded-xl hover:bg-white/30 transition-colors"
                >
                  Review Settings
                </button>
                <GradientButton
                  onClick={handleComplete}
                  isLoading={isLoading}
                  className="px-8 py-3 bg-white text-blue-600 hover:bg-gray-100"
                >
                  Launch My Dashboard
                </GradientButton>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 py-12">
      <div className="max-w-4xl mx-auto px-4">
        {/* Progress Bar */}
        <OnboardingProgress currentStep={currentStep} totalSteps={4} />
        
        {/* Step Content */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 md:p-12 mt-8">
          {renderStep()}
          
          {/* Navigation Buttons */}
          {currentStep < 4 && (
            <div className="flex justify-between mt-12 pt-8 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={handleBack}
                disabled={currentStep === 1}
                className={`px-6 py-3 rounded-xl border transition-colors ${
                  currentStep === 1
                    ? 'border-gray-300 dark:border-gray-700 text-gray-400 cursor-not-allowed'
                    : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                <ChevronLeft className="w-5 h-5 inline mr-2" />
                Back
              </button>
              
              <GradientButton
                onClick={handleNext}
                disabled={
                  (currentStep === 1 && (!formData.academicLevel || !formData.primaryGoal || formData.subjects.length === 0)) ||
                  (currentStep === 2 && formData.learningStyle.length === 0)
                }
                className="px-8 py-3"
              >
                {currentStep === 3 ? 'Complete Assessment' : 'Continue'}
                <ChevronRight className="w-5 h-5 ml-2" />
              </GradientButton>
            </div>
          )}
        </div>

        {/* Helper Text */}
        <div className="text-center mt-8 text-gray-500 dark:text-gray-400 text-sm">
          <p>Your data helps us personalize your learning experience. You can update preferences anytime.</p>
        </div>
      </div>
    </div>
  );
};

export default StudentOnboarding;
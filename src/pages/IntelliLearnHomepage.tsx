import React, { useState, useEffect, useRef } from 'react';
import { 
  Brain, 
  Bot, 
  BarChart3, 
  Gamepad2, 
  Sparkles, 
  Target, 
  Zap, 
  Award, 
  Trophy, 
  TrendingUp, 
  Users, 
  Star, 
  ChevronRight,
  PlayCircle,
  CheckCircle,
  ChevronLeft,
  Quote,
  Rocket,
  Globe,
  Shield,
  ArrowRight,
  GraduationCap,
  Cpu,
  Heart,
  Cog,
  Drone,
  Camera,
  Sparkle
} from 'lucide-react';
import Layout from '../components/Layout';

// Color constants matching your primary blue
const COLORS = {
  primary: '#2A52BE',
  primaryLight: '#4A6CD4',
  primaryDark: '#1A3C9E',
  accent: '#FF6B35',
  success: '#10B981',
  warning: '#F59E0B',
  white: '#FFFFFF',
  gray50: '#F9FAFB',
  gray100: '#F3F4F6',
  gray200: '#E5E7EB',
  gray300: '#D1D5DB',
  gray700: '#374151',
  gray800: '#1F2937',
  gray900: '#111827'
};

// Type Definitions
interface Stats {
  students: number;
  teachers: number;
  lessons: number;
  successRate: number;
}

interface Feature {
  id: number;
  icon: React.ReactNode;
  title: string;
  description: string;
}

interface Testimonial {
  id: number;
  name: string;
  role: string;
  content: string;
  rating: number;
  avatar: string;
}

interface GamificationItem {
  id: number;
  icon: React.ReactNode;
  label: string;
  value: string;
}

interface LearningPathStep {
  id: number;
  title: string;
  description: string;
  completed: boolean;
}

interface DashboardData {
  [key: string]: {
    progress: number;
    data: number[];
  };
}

type DashboardTab = 'student' | 'teacher';

const IntelliLearnHomepage: React.FC = () => {
  // State Management
  const [activeDashboardTab, setActiveDashboardTab] = useState<DashboardTab>('student');
  const [stats, setStats] = useState<Stats>({
    students: 0,
    teachers: 0,
    lessons: 0,
    successRate: 0
  });
  
  const [activeStep, setActiveStep] = useState<number>(0);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  
  // Refs
  const statsIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Custom CSS
  const customStyles = `
    .primary-blue {
      color: ${COLORS.primary};
    }
    
    .bg-primary {
      background-color: ${COLORS.primary};
    }
    
    .hover\\:bg-primary-dark:hover {
      background-color: ${COLORS.primaryDark};
    }
    
    .border-primary {
      border-color: ${COLORS.primary};
    }
    
    .text-primary-light {
      color: ${COLORS.primaryLight};
    }
    
    .bg-primary-light {
      background-color: ${COLORS.primaryLight};
    }
    
    .text-accent {
      color: ${COLORS.accent};
    }
    
    .bg-accent {
      background-color: ${COLORS.accent};
    }
    
    .hover\\:bg-accent:hover {
      background-color: ${COLORS.accent};
      filter: brightness(0.9);
    }
    
    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    .animate-fade-in-up {
      animation: fadeInUp 0.6s ease-out forwards;
    }
  `;

  // Features Data
  const features: Feature[] = [
    {
      id: 1,
      icon: <Brain className="w-8 h-8" />,
      title: "Adaptive Learning Paths",
      description: "AI algorithms create personalized learning journeys based on your pace and performance."
    },
    {
      id: 2,
      icon: <Bot className="w-8 h-8" />,
      title: "AI Teaching Assistants",
      description: "24/7 AI tutors that explain concepts, answer questions, and provide instant feedback."
    },
    {
      id: 3,
      icon: <BarChart3 className="w-8 h-8" />,
      title: "Performance Analytics",
      description: "Real-time insights into strengths, weaknesses, and progress with predictive analysis."
    },
    {
      id: 4,
      icon: <Gamepad2 className="w-8 h-8" />,
      title: "Gamified Learning",
      description: "Earn points, unlock badges, and climb leaderboards while mastering concepts."
    }
  ];

  // Core Values
  const values = [
    {
      id: 1,
      icon: Brain,
      title: "Intelligence",
      description: "Adaptive AI that learns and evolves for smarter learning"
    },
    {
      id: 2,
      icon: Target,
      title: "Precision",
      description: "Data-driven accuracy in every learning path, delivering precision and performance."
    },
    {
      id: 3,
      icon: Shield,
      title: "Reliability",
      description: "Trusted platform built for performance and security"
    },
    {
      id: 4,
      icon: Rocket,
      title: "Innovation",
      description: "Pushing boundaries to create tomorrow's education today"
    }
  ];

  // Testimonials Data
  const testimonials: Testimonial[] = [
    {
      id: 1,
      name: "Priya Sharma",
      role: "Class 12 Student, Delhi",
      content: "IntelliLearn helped me improve my Physics score from 65% to 92% in just 3 months! The AI tutor was incredibly helpful.",
      rating: 5,
      avatar: "PS"
    },
    {
      id: 2,
      name: "Dr. Arvind Kumar",
      role: "Physics Professor",
      content: "The AI's ability to identify learning gaps is revolutionary for education. Our students are achieving unprecedented results.",
      rating: 5,
      avatar: "AK"
    },
    {
      id: 3,
      name: "Rahul Patel",
      role: "Parent of Class 10 Student",
      content: "We can track our son's progress in real-time. The personalized approach works wonders for his learning style!",
      rating: 4,
      avatar: "RP"
    }
  ];

  // Gamification Items Data
  const gamificationItems: GamificationItem[] = [
    { 
      id: 1, 
      icon: <Award className="w-6 h-6" />, 
      label: "Mastery Badges", 
      value: "150+" 
    },
    { 
      id: 2, 
      icon: <Trophy className="w-6 h-6" />, 
      label: "Daily Streaks", 
      value: "42 days" 
    },
    { 
      id: 3, 
      icon: <TrendingUp className="w-6 h-6" />, 
      label: "XP Points", 
      value: "15,820" 
    },
    { 
      id: 4, 
      icon: <Users className="w-6 h-6" />, 
      label: "Leaderboards", 
      value: "Top 5%" 
    }
  ];

  // Learning Path Steps
  const learningPathSteps: LearningPathStep[] = [
    {
      id: 1,
      title: "Initial Assessment",
      description: "AI analyzes current skill level",
      completed: true
    },
    {
      id: 2,
      title: "Gap Identification",
      description: "Identifies knowledge gaps",
      completed: true
    },
    {
      id: 3,
      title: "Personalized Plan",
      description: "Creates custom learning path",
      completed: false
    },
    {
      id: 4,
      title: "AI Tutor Sessions",
      description: "Interactive learning sessions",
      completed: false
    }
  ];

  // Dashboard Data
  const dashboardData: DashboardData = {
    student: {
      progress: 78,
      data: [65, 70, 75, 78, 80, 82, 85]
    },
    teacher: {
      progress: 92,
      data: [85, 88, 90, 91, 92, 93, 94]
    }
  };

  // Subjects
  const subjects = [
    { name: "Mathematics" },
    { name: "Science" },
    { name: "Languages" },
    { name: "History" },
    { name: "Computer Science" }
  ];

  // Effects
  useEffect(() => {
    // Animate counters
    const targetStats = {
      students: 50000,
      teachers: 5000,
      lessons: 100000,
      successRate: 95
    };

    const animateCounter = (current: number, target: number, speed: number) => {
      const increment = Math.ceil((target - current) / 20);
      return current + increment > target ? target : current + increment;
    };

    statsIntervalRef.current = setInterval(() => {
      setStats(prev => ({
        students: animateCounter(prev.students, targetStats.students, 1000),
        teachers: animateCounter(prev.teachers, targetStats.teachers, 100),
        lessons: animateCounter(prev.lessons, targetStats.lessons, 2000),
        successRate: animateCounter(prev.successRate, targetStats.successRate, 1)
      }));
    }, 50);

    // Animate learning path steps
    const stepInterval = setInterval(() => {
      setActiveStep(prev => (prev + 1) % learningPathSteps.length);
    }, 3000);

    return () => {
      if (statsIntervalRef.current) clearInterval(statsIntervalRef.current);
      clearInterval(stepInterval);
    };
  }, []);

  // Event Handlers
  const handleGetStarted = (): void => {
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 1000);
    console.log('Get Started clicked');
  };

  const handleViewDemo = (): void => {
    console.log('View Demo clicked');
  };

  const handleDashboardTabChange = (tab: DashboardTab): void => {
    setActiveDashboardTab(tab);
  };

  const handleNextStep = (): void => {
    setActiveStep(prev => (prev + 1) % learningPathSteps.length);
  };

  const handlePrevStep = (): void => {
    setActiveStep(prev => prev === 0 ? learningPathSteps.length - 1 : prev - 1);
  };

  // Helper Functions
  const renderStars = (rating: number): React.ReactNode => {
    return Array.from({ length: 5 }).map((_, index) => (
      <Star 
        key={`star-${index}`} 
        className={`w-4 h-4 ${index < rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
      />
    ));
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K+';
    }
    return num.toString();
  };

  // Render Functions
  const renderStats = (): React.ReactNode => (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-8">
      {Object.entries(stats).map(([key, value]) => (
        <div key={key} className="text-center animate-fade-in-up" style={{ animationDelay: `${parseInt(key) * 100}ms` }}>
          <div className="text-3xl md:text-4xl font-bold primary-blue mb-2">
            {key === 'successRate' ? `${value}%` : formatNumber(value)}
          </div>
          <div className="text-sm text-gray-600 uppercase tracking-wider font-medium">
            {key.replace(/([A-Z])/g, ' $1')}
          </div>
        </div>
      ))}
    </div>
  );

  const renderFeatures = (): React.ReactNode => (
    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
      {features.map((feature, index) => (
        <div 
          key={feature.id}
          className="group bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-up border border-gray-100"
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
            <div className="text-white">
              {feature.icon}
            </div>
          </div>
          
          <h3 className="text-lg font-semibold mb-3 text-gray-900">
            {feature.title}
          </h3>
          
          <p className="text-gray-600 text-sm leading-relaxed">
            {feature.description}
          </p>
        </div>
      ))}
    </div>
  );

  const renderTestimonials = (): React.ReactNode => (
    <div className="grid md:grid-cols-3 gap-6">
      {testimonials.map((testimonial, index) => (
        <div key={testimonial.id} className="group animate-fade-in-up" style={{ animationDelay: `${index * 100}ms` }}>
          <div className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100">
            <div className="flex items-start mb-4">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-semibold text-sm mr-3">
                {testimonial.avatar}
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 text-sm mb-1">{testimonial.name}</h4>
                <p className="text-gray-500 text-xs">{testimonial.role}</p>
              </div>
            </div>
            
            <div className="flex mb-3">
              {renderStars(testimonial.rating)}
            </div>
            
            <div className="relative">
              <Quote className="absolute -top-1 -left-1 w-4 h-4 text-primary/20 rotate-180" />
              <p className="text-gray-700 text-sm leading-relaxed pl-3">
                "{testimonial.content}"
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderGamificationItems = (): React.ReactNode => (
    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
      {gamificationItems.map((item, index) => (
        <div key={item.id} className="group animate-fade-in-up" style={{ animationDelay: `${index * 100}ms` }}>
          <div className="bg-white rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
              <div className="text-white">
                {item.icon}
              </div>
            </div>
            <div className="text-2xl font-semibold text-gray-900 mb-2">
              {item.value}
            </div>
            <div className="text-gray-600 font-medium text-sm">
              {item.label}
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderProgressBars = (): React.ReactNode => {
    const progressData = [
      { label: "Mathematics Mastery", percentage: 85 },
      { label: "Science Concepts", percentage: 72 },
      { label: "Language Skills", percentage: 91 }
    ];

    return (
      <div className="mt-8 bg-white rounded-xl p-6 shadow-lg border border-gray-100">
        {progressData.map((item, index) => (
          <div key={index} className="mb-6 last:mb-0">
            <div className="flex justify-between mb-2">
              <span className="font-medium text-gray-900 text-sm">{item.label}</span>
              <span className="font-semibold text-primary">{item.percentage}%</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary rounded-full transition-all duration-1000"
                style={{ width: `${item.percentage}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderDashboardPreview = (): React.ReactNode => (
    <div className="relative">
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
        <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
          {/* Tab Navigation */}
          <div className="flex space-x-3 mb-6">
            <button 
              className={`px-4 py-2 rounded-md font-medium text-sm transition-all ${
                activeDashboardTab === 'student' 
                  ? 'bg-primary text-white shadow-sm' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              onClick={() => handleDashboardTabChange('student')}
            >
              Student View
            </button>
            <button 
              className={`px-4 py-2 rounded-md font-medium text-sm transition-all ${
                activeDashboardTab === 'teacher' 
                  ? 'bg-primary text-white shadow-sm' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              onClick={() => handleDashboardTabChange('teacher')}
            >
              Teacher View
            </button>
          </div>
          
          {/* Dashboard Content */}
          <div className="space-y-6">
            {/* Progress Summary */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Overall Progress
                </h3>
                <p className="text-gray-500 text-sm">
                  {activeDashboardTab === 'student' ? 'Your learning journey' : 'Class performance'}
                </p>
              </div>
              <div className="text-4xl font-bold primary-blue">
                {dashboardData[activeDashboardTab].progress}%
              </div>
            </div>

            {/* Progress Graph */}
            <div className="h-32 flex items-end space-x-2 p-4 bg-gray-50 rounded-md border border-gray-200">
              {dashboardData[activeDashboardTab].data.map((value, index) => (
                <div 
                  key={index}
                  className="flex-1 group relative"
                >
                  <div 
                    className="bg-primary rounded-t-md transition-all duration-500 hover:bg-primary-dark"
                    style={{ height: `${value * 0.8}%` }}
                  />
                  <div className="text-xs text-gray-500 text-center mt-2">W{index + 1}</div>
                </div>
              ))}
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-primary/5 p-4 rounded-md border border-primary/10">
                <div className="text-xl font-semibold text-gray-900 mb-1">
                  {activeDashboardTab === 'student' ? '85%' : '92%'}
                </div>
                <div className="text-sm text-gray-600">
                  {activeDashboardTab === 'student' ? 'Math Mastery' : 'Class Average'}
                </div>
              </div>
              <div className="bg-accent/5 p-4 rounded-md border border-accent/10">
                <div className="text-xl font-semibold text-gray-900 mb-1">
                  {activeDashboardTab === 'student' ? '42' : '95%'}
                </div>
                <div className="text-sm text-gray-600">
                  {activeDashboardTab === 'student' ? 'Day Streak' : 'Engagement'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <Layout>
      {/* Inject custom styles */}
      <style>{customStyles}</style>
      
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-gray-50 via-white to-gray-100">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
        </div>
        
        <div className="relative z-10 container mx-auto px-4 py-12 md:py-20">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center space-x-2 bg-primary/10 px-4 py-2 rounded-full border border-primary/20 animate-fade-in-up">
                <Sparkles className="w-4 h-4 primary-blue" />
                <span className="text-sm font-medium primary-blue">
                  AI-Powered Adaptive Learning
                </span>
              </div>
              
              <h1 className="text-4xl md:text-5xl font-bold leading-tight animate-fade-in-up">
                <span className="block text-gray-900">
                  Personalized
                </span>
                <span className="block primary-blue">
                  Learning Powered
                </span>
                <span className="block text-gray-900">
                  by AI
                </span>
              </h1>
              
              <p className="text-lg text-gray-600 max-w-xl animate-fade-in-up">
                Adaptive learning paths, AI tutors, real-time analytics, and gamified education — 
                all in one intelligent platform transforming how students learn.
              </p>
              
              {/* Subject Tags */}
              <div className="flex flex-wrap gap-2 mb-6 animate-fade-in-up">
                {subjects.map((subject, index) => (
                  <span key={index} className="px-3 py-1.5 bg-primary/10 text-primary rounded-full text-xs font-medium border border-primary/20">
                    {subject.name}
                  </span>
                ))}
              </div>
              
              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 animate-fade-in-up">
                <button 
                  onClick={handleGetStarted}
                  className={`relative px-6 py-3 bg-primary hover:bg-primary-dark text-white rounded-lg font-medium transition-all ${
                    isAnimating ? 'animate-pulse' : ''
                  } flex items-center justify-center space-x-2`}
                >
                  <span>Get Started Free</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                
                <button 
                  onClick={handleViewDemo}
                  className="px-6 py-3 bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 rounded-lg font-medium transition-all flex items-center justify-center space-x-2 shadow-sm"
                >
                  <PlayCircle className="w-4 h-4" />
                  <span>View Demo</span>
                </button>
              </div>

              {/* Stats */}
              {renderStats()}
            </div>

            {/* Hero Illustration */}
            <div className="relative animate-fade-in-up">
              {renderDashboardPreview()}
              
              {/* Floating AI Elements */}
              <div className="absolute -top-4 -right-4 w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-xl border border-gray-200">
                <Bot className="w-8 h-8 primary-blue" />
              </div>
              <div className="absolute -bottom-4 -left-4 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-xl border border-gray-200">
                <Brain className="w-6 h-6 primary-blue" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-flex items-center px-4 py-2 bg-primary/10 rounded-full border border-primary/20 mb-4 animate-fade-in-up">
              <span className="text-sm font-medium primary-blue">Our Advantages</span>
            </div>
            <h2 className="text-3xl font-bold mb-4 text-gray-900 animate-fade-in-up">Why Choose IntelliLearn?</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto animate-fade-in-up">
              We combine cutting-edge AI technology with deep educational expertise
            </p>
          </div>
          
          {renderFeatures()}
        </div>
      </section>

      
      {/* Core Values */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="bg-white rounded-xl p-8 shadow-lg border border-gray-100 mb-12 animate-fade-in-up">
            <div className="flex items-center justify-between mb-8">
              <div>
                <div className="inline-flex items-center px-4 py-2 bg-primary/10 rounded-full border border-primary/20 mb-3">
                  <span className="text-sm font-medium primary-blue">Our Values</span>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-3">Our Core Principles</h2>
                <p className="text-gray-600 text-sm">
                  The principles that guide our innovation and shape every learning experience
                </p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center border border-primary/20">
                <Brain className="h-6 w-6 primary-blue" />
              </div>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {values.map((value, index) => (
                <div key={value.id} className="group animate-fade-in-up" style={{ animationDelay: `${index * 100}ms` }}>
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-primary/30 transition-all duration-200">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-200 border border-primary/20">
                      <value.icon className="h-6 w-6 primary-blue" />
                    </div>
                    <h3 className="font-semibold text-gray-900 text-sm mb-1">{value.title}</h3>
                    <p className="text-gray-600 text-xs leading-relaxed">{value.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      

      {/* Testimonials Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 animate-fade-in-up">
            <div className="inline-flex items-center px-4 py-2 bg-primary/10 rounded-full border border-primary/20 mb-4">
              <span className="text-sm font-medium primary-blue">Testimonials</span>
            </div>
            <h2 className="text-3xl font-bold mb-4 text-gray-900">
              What Our Learners Say
            </h2>
            <p className="text-gray-600 text-sm max-w-xl mx-auto">
              Join thousands of students and educators already experiencing personalized learning
            </p>
          </div>
          
          {renderTestimonials()}
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 bg-primary">
        <div className="container mx-auto px-4">
          <div className="relative rounded-xl overflow-hidden">
            {/* Main Content */}
            <div className="relative z-10 max-w-2xl mx-auto text-center py-12 px-4">
              <div className="w-16 h-16 bg-white/20 rounded-lg flex items-center justify-center mx-auto mb-6 backdrop-blur-sm border border-white/30">
                <Rocket className="h-8 w-8 text-white" />
              </div>
              
              <h2 className="text-2xl md:text-3xl font-bold mb-4 text-white">
                Ready to Transform Your <span className="text-accent">Learning?</span>
              </h2>
              
              <p className="text-white/90 text-sm mb-8 max-w-lg mx-auto">
                Join IntelliLearn today and experience personalized education powered by cutting-edge AI.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button 
                  onClick={handleGetStarted}
                  className="px-6 py-3 bg-white hover:bg-gray-100 text-primary rounded-lg font-medium transition-all flex items-center justify-center shadow-lg"
                >
                  Start Learning Now
                  <ArrowRight className="ml-2 h-4 w-4" />
                </button>
                
                <button 
                  onClick={handleViewDemo}
                  className="px-6 py-3 bg-transparent hover:bg-white/10 border-2 border-white text-white rounded-lg font-medium transition-all"
                >
                  Request Institution Demo
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default IntelliLearnHomepage;
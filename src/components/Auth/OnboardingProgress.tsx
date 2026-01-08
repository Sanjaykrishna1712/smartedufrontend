// src/components/Auth/OnboardingProgress.tsx
import React from 'react';
import { CheckCircle } from 'lucide-react';

interface OnboardingProgressProps {
  currentStep: number;
  totalSteps: number;
}

const OnboardingProgress: React.FC<OnboardingProgressProps> = ({ currentStep, totalSteps }) => {
  const steps = [
    { number: 1, label: 'Academic Profile' },
    { number: 2, label: 'Preferences' },
    { number: 3, label: 'Assessment' },
    { number: 4, label: 'Complete' }
  ];

  return (
    <div className="mb-8">
      <div className="flex justify-between relative">
        {/* Progress Line */}
        <div className="absolute top-4 left-0 right-0 h-1 bg-gray-200 dark:bg-gray-700 -translate-y-1/2">
          <div 
            className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
            style={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }}
          />
        </div>
        
        {/* Steps */}
        {steps.map((step) => (
          <div key={step.number} className="flex flex-col items-center relative z-10">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-3 transition-all ${
              step.number < currentStep
                ? 'bg-gradient-to-r from-green-500 to-emerald-500 scale-110'
                : step.number === currentStep
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 scale-110 shadow-lg'
                : 'bg-gray-200 dark:bg-gray-700'
            }`}>
              {step.number < currentStep ? (
                <CheckCircle className="w-6 h-6 text-white" />
              ) : (
                <span className={`font-bold ${
                  step.number <= currentStep ? 'text-white' : 'text-gray-500'
                }`}>
                  {step.number}
                </span>
              )}
            </div>
            <div className="text-center">
              <span className={`text-sm font-medium block ${
                step.number <= currentStep 
                  ? 'text-gray-900 dark:text-white' 
                  : 'text-gray-500'
              }`}>
                {step.label}
              </span>
              {step.number === currentStep && (
                <span className="text-xs text-blue-600 dark:text-blue-400 mt-1 block">
                  Current
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
      
      {/* Progress Text */}
      <div className="text-center mt-6">
        <p className="text-gray-600 dark:text-gray-400">
          Step {currentStep} of {totalSteps}
        </p>
      </div>
    </div>
  );
};

export default OnboardingProgress;

import React from 'react';
import { Check } from 'lucide-react';

interface Step {
  id: string;
  title: string;
}

interface ProgressStepsProps {
  steps: Step[];
  currentStep: string;
  setCurrentStep: (step: string) => void;
  clientType: 'individual' | 'business';
}

export const ProgressSteps: React.FC<ProgressStepsProps> = ({ 
  steps, 
  currentStep, 
  setCurrentStep,
  clientType
}) => {
  const currentStepIndex = steps.findIndex(step => step.id === currentStep);

  return (
    <div className="relative after:absolute after:top-[9px] after:left-0 after:right-0 after:h-[2px] after:bg-muted">
      <div className="relative z-10 flex justify-between">
        {steps.map((step, index) => (
          <div 
            key={step.id} 
            className="flex flex-col items-center"
            onClick={() => {
              // Allow clicking on completed steps only
              if (index < currentStepIndex) {
                setCurrentStep(step.id);
              }
            }}
          >
            <div 
              className={`flex h-6 w-6 items-center justify-center rounded-full text-sm font-medium cursor-pointer transition-colors ${
                step.id === currentStep
                  ? 'bg-primary text-primary-foreground'
                  : index < currentStepIndex
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              {index < currentStepIndex ? (
                <Check className="h-4 w-4" />
              ) : (
                index + 1
              )}
            </div>
            <span className="text-xs mt-2 font-medium text-center">
              {step.title}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

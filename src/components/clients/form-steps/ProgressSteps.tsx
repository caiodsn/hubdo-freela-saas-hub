
import React from 'react';
import { Check } from 'lucide-react';

interface ProgressStep {
  id: string;
  title: string;
}

type StepType = 'personal' | 'contact' | 'social' | 'access' | 'company' | 'additional';

interface ProgressStepsProps {
  steps: ProgressStep[];
  currentStep: StepType;
  setCurrentStep: (step: StepType) => void;
  clientType: 'individual' | 'business';
}

export const ProgressSteps: React.FC<ProgressStepsProps> = ({
  steps,
  currentStep,
  setCurrentStep,
  clientType
}) => {
  // Find the current step index once
  const currentStepIndex = steps.findIndex(s => s.id === currentStep);

  // Create a memoized handler for step clicks to avoid recreating functions on each render
  const handleStepClick = (stepId: string, index: number) => {
    // Only allow clicking on completed steps or the current step
    // We don't allow clicking on future steps anymore to prevent skipping
    if (index <= currentStepIndex) {
      setCurrentStep(stepId as StepType);
    }
  };

  return (
    <div className="relative pb-6 after:absolute after:top-[9px] after:left-0 after:right-0 after:h-[2px] after:bg-muted">
      <div className="relative z-10 flex justify-between">
        {steps.map((step, index) => {
          const stepId = step.id as StepType;
          const isCompleted = index < currentStepIndex;
          const isCurrent = stepId === currentStep;
          
          return (
            <div 
              key={step.id}
              className={`flex flex-col items-center ${
                index <= currentStepIndex ? 'cursor-pointer' : 'cursor-not-allowed'
              }`}
              onClick={() => handleStepClick(stepId, index)}
            >
              <div 
                className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-medium ${
                  isCurrent
                    ? 'bg-primary text-primary-foreground'
                    : isCompleted
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {isCompleted ? (
                  <Check className="h-3 w-3" />
                ) : (
                  index + 1
                )}
              </div>
              <span className="text-xs mt-2 font-medium text-center">
                {step.title}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

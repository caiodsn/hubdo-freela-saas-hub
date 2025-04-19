
import React from 'react';
import { Check } from 'lucide-react';
import { FormStep } from './ClientFormSteps';

interface ProgressStep {
  id: string;
  title: string;
}

interface ProgressStepsProps {
  steps: ProgressStep[];
  currentStep: FormStep;
  setCurrentStep: (step: FormStep) => void;
  clientType: 'individual' | 'business';
}

export const ProgressSteps: React.FC<ProgressStepsProps> = ({
  steps,
  currentStep,
  setCurrentStep,
  clientType
}) => {
  return (
    <div className="relative after:absolute after:top-[9px] after:left-0 after:right-0 after:h-[2px] after:bg-muted">
      <div className="relative z-10 flex justify-between">
        {steps.map((step, index) => {
          const stepId = step.id as FormStep;
          const stepIndex = steps.findIndex(s => s.id === currentStep);
          const isCompleted = steps.findIndex(s => s.id === stepId) < stepIndex;
          const isCurrent = stepId === currentStep;
          
          return (
            <div 
              key={step.id}
              className="flex flex-col items-center cursor-pointer"
              onClick={() => {
                // Allow clicking on completed steps
                const targetIndex = steps.findIndex(s => s.id === stepId);
                if (targetIndex <= stepIndex) {
                  setCurrentStep(stepId);
                }
              }}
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

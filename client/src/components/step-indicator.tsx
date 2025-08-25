interface Step {
  key: string;
  label: string;
  number: number;
}

interface StepIndicatorProps {
  steps: Step[];
  currentStep: string;
  onStepClick: (stepKey: string) => void;
}

export function StepIndicator({ steps, currentStep, onStepClick }: StepIndicatorProps) {
  const currentIndex = steps.findIndex(step => step.key === currentStep);

  return (
    <div className="flex items-center justify-between">
      {steps.map((step, index) => {
        const isActive = step.key === currentStep;
        const isCompleted = index < currentIndex;
        const isClickable = index <= currentIndex;

        return (
          <div key={step.key} className="flex items-center">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => isClickable && onStepClick(step.key)}
                disabled={!isClickable}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary text-white"
                    : isCompleted
                    ? "bg-green-500 text-white"
                    : "bg-gray-300 text-gray-500"
                } ${isClickable ? "cursor-pointer hover:opacity-80" : "cursor-not-allowed"}`}
                data-testid={`step-${step.key}`}
              >
                {isCompleted ? "✓" : step.number}
              </button>
              <span 
                className={`text-sm font-medium ${
                  isActive ? "text-primary" : isCompleted ? "text-green-600" : "text-gray-500"
                }`}
                data-testid={`text-step-${step.key}`}
              >
                {step.label}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div className="w-12 h-px bg-gray-300 mx-4"></div>
            )}
          </div>
        );
      })}
    </div>
  );
}

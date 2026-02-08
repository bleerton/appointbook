interface BookingProgressProps {
  currentStep: number;
  steps: string[];
}

export function BookingProgress({ currentStep, steps }: BookingProgressProps) {
  return (
    <div className="booking-progress booking-animate booking-animate-delay-1">
      {steps.map((step, index) => {
        const stepNum = index + 1;
        const isCompleted = stepNum < currentStep;
        const isActive = stepNum === currentStep;

        return (
          <div
            key={step}
            className={`booking-progress-step ${isCompleted ? 'completed' : ''} ${
              isActive ? 'active' : ''
            }`}
          >
            <div className="booking-progress-circle">
              {isCompleted ? (
                <span>✓</span>
              ) : (
                <span>{stepNum}</span>
              )}
            </div>
            <div className="booking-progress-label">{step}</div>
          </div>
        );
      })}
    </div>
  );
}

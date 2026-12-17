```react
import React from 'react';
import { Step } from '../types';

interface StepperProps {
  currentStep: Step;
}

const STEPS: { id: Step; number: number; label: string }[] = [
  { id: 'bvn', number: 1, label: 'BVN' },
  { id: 'confirm', number: 2, label: 'Details' },
  { id: 'face', number: 3, label: 'Face' },
  { id: 'done', number: 4, label: 'Done' },
];

export default function Stepper({ currentStep }: StepperProps) {
  const currentIndex = STEPS.findIndex((s) => s.id === currentStep);

  return (
    <nav className="stepper" aria-label="Onboarding progress">
      <ol className="stepper-list">
        {STEPS.map((item, idx) => {
          const isCompleted = idx < currentIndex;
          const isActive = idx === currentIndex;
          let statusClass = 'step-upcoming';
          if (isCompleted) statusClass = 'step-completed';
          if (isActive) statusClass = 'step-active';

          return (
            <li
              key={item.id}
              className={'stepper-item ' + statusClass}
              aria-current={isActive ? 'step' : undefined}
            >
              <span className="step-badge" aria-hidden="true">
                {isCompleted ? (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="3 8.5 6.5 12 13 4.5" />
                  </svg>
                ) : (
                  item.number
                )}
              </span>
              <span className="step-label">{item.label}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
```

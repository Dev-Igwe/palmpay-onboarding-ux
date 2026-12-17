import React from 'react';
import { Step } from '../types';

interface StepperProps {
  currentStep: Step;
}

const STEPS: { id: Step; label: string; badge: string }[] = [
  { id: 'bvn', label: 'BVN', badge: '1' },
  { id: 'confirm', label: 'Details', badge: '2' },
  { id: 'face', label: 'Face', badge: '3' },
  { id: 'done', label: 'Done', badge: '4' },
];

export default function Stepper({ currentStep }: StepperProps) {
  const currentIndex = STEPS.findIndex((s) => s.id === currentStep);

  return (
    <nav className="stepper" aria-label="Onboarding progress">
      <ol className="stepper-list">
        {STEPS.map((item, index) => {
          const isActive = item.id === currentStep;
          const isCompleted = index < currentIndex;
          const statusClass = isActive
            ? 'step-active'
            : isCompleted
            ? 'step-completed'
            : 'step-upcoming';

          return (
            <li
              key={item.id}
              className={`stepper-item ${statusClass}`}
              aria-current={isActive ? 'step' : undefined}
            >
              <span className="step-badge" aria-hidden="true">
                {isCompleted ? '✓' : item.badge}
              </span>
              <span className="step-label">{item.label}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

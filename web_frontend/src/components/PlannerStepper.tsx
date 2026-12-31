import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { cn } from '../utils/cn';

interface StepItem {
  step: number;
  label: string;
  to: (spaceType: string) => string;
}

const STEPS: StepItem[] = [
  { step: 1, label: 'Space', to: () => '/garden/planner/space' },
  { step: 2, label: 'Dimensions', to: (s) => `/garden/planner/dimensions/${encodeURIComponent(s)}` },
  { step: 3, label: 'Containers', to: () => '/garden/planner/containers' },
  { step: 4, label: 'Categories', to: () => '/garden/planner/categories' },
  { step: 5, label: 'Plants', to: () => '/garden/planner/recommendations' },
];

export interface PlannerStepperProps {
  currentStep: 1 | 2 | 3 | 4 | 5;
  spaceType?: string;
}

/**
 * Accessible horizontal progress indicator for the 5-step Garden Planner wizard.
 * Completed steps remain clickable so users can revise earlier choices.
 */
export function PlannerStepper({ currentStep, spaceType = 'Terrace' }: PlannerStepperProps) {
  return (
    <nav aria-label="Garden planner progress" className="mb-6">
      <ol className="flex items-center gap-2 overflow-x-auto pb-1">
        {STEPS.map(({ step, label, to }, idx) => {
          const isCompleted = step < currentStep;
          const isCurrent = step === currentStep;
          const content = (
            <span
              className={cn(
                'inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors',
                isCurrent && 'bg-aura-primary border-aura-primary text-white',
                isCompleted && 'bg-aura-mint-100 border-aura-border text-aura-deep hover:bg-aura-mint-200',
                !isCurrent && !isCompleted && 'bg-white border-aura-border text-aura-subtle'
              )}
            >
              <span
                className={cn(
                  'flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold',
                  isCurrent && 'bg-white/25 text-white',
                  isCompleted && 'bg-aura-primary text-white',
                  !isCurrent && !isCompleted && 'bg-gray-100 text-aura-subtle'
                )}
              >
                {isCompleted ? <Check className="h-3 w-3" aria-hidden="true" /> : step}
              </span>
              <span>{label}</span>
            </span>
          );

          return (
            <li key={step} className="flex items-center gap-2 shrink-0">
              {isCompleted ? (
                <Link to={to(spaceType)} className="focus-visible:rounded-full">
                  {content}
                </Link>
              ) : (
                <span aria-current={isCurrent ? 'step' : undefined}>{content}</span>
              )}
              {idx < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'h-0.5 w-4 sm:w-6 rounded-full',
                    step < currentStep ? 'bg-aura-primary' : 'bg-aura-border'
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

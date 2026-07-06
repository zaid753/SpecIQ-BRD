'use client';

import { Check, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StepWizardProps {
  currentStep: number;
  onStepClick: (step: number) => void;
}

const steps = [
  { label: 'Ingest Data', description: 'Upload sources' },
  { label: 'Configure BRD', description: 'Set details' },
  { label: 'Generate', description: 'AI creation' },
];

export default function StepWizard({ currentStep, onStepClick }: StepWizardProps) {
  return (
    <div className="w-full max-w-3xl mx-auto mb-10 mt-6 relative z-10">
      <div className="flex items-center justify-between relative p-1.5 bg-white/40 dark:bg-black/20 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)]">
        
        {/* Animated background pill for active state */}
        <div 
          className="absolute inset-y-1.5 rounded-full bg-white dark:bg-gray-800 shadow-sm border border-gray-200/50 dark:border-gray-700/50 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]"
          style={{
            width: `calc(33.333% - 8px)`,
            left: `calc(${currentStep * 33.333}% + 4px)`,
          }}
        />

        {steps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;
          const isFuture = index > currentStep;

          return (
            <button
              key={step.label}
              onClick={() => {
                if (isCompleted) onStepClick(index);
              }}
              disabled={isFuture}
              className={cn(
                'relative flex-1 flex items-center justify-center gap-3 py-2.5 px-4 rounded-full transition-all duration-300 z-10 outline-none',
                isCompleted && 'cursor-pointer group',
                isCurrent && 'cursor-default',
                isFuture && 'cursor-not-allowed opacity-60'
              )}
            >
              <div className={cn(
                "flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold transition-all duration-300",
                isCompleted && "bg-indigo-600 text-white shadow-md group-hover:scale-110",
                isCurrent && "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300 ring-2 ring-indigo-600/30",
                isFuture && "bg-gray-200 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
              )}>
                {isCompleted ? <Check className="w-3.5 h-3.5" /> : index + 1}
              </div>
              
              <div className="flex flex-col items-start text-left">
                <span className={cn(
                  "text-sm font-semibold transition-colors duration-300",
                  (isCompleted || isCurrent) ? "text-gray-900 dark:text-white" : "text-gray-500 dark:text-gray-400"
                )}>
                  {step.label}
                </span>
                <span className={cn(
                  "text-[10px] tracking-wide transition-colors duration-300 hidden sm:block",
                  (isCompleted || isCurrent) ? "text-gray-500 dark:text-gray-400" : "text-gray-400 dark:text-gray-500"
                )}>
                  {step.description}
                </span>
              </div>

              {index < steps.length - 1 && (
                <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 z-0 hidden md:block opacity-30">
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

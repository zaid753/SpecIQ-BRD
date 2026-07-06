'use client';

import React from 'react';
import AuthGuard from '@/components/auth/AuthGuard';
import StepWizard from '@/components/workspace/StepWizard';
import IngestPanel from '@/components/workspace/IngestPanel';
import ConfigPanel from '@/components/workspace/ConfigPanel';
import BRDGenerator from '@/components/workspace/BRDGenerator';
import { useBRDStore } from '@/lib/brd-store';
import { ArrowLeft, Sparkles } from 'lucide-react';
import Link from 'next/link';

function WorkspaceContent() {
  const { currentStep, setCurrentStep, setIsGenerating, reset } = useBRDStore();

  const steps = [
    { label: 'Ingest Sources', description: 'Add your communication data' },
    { label: 'Configure', description: 'Set BRD preferences' },
    { label: 'Generate', description: 'AI creates your BRD' },
  ];

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div className="min-h-screen relative">      {/* Floating Glassmorphic Top Bar */}
      <div className="sticky top-0 z-50 px-4 pt-4 pb-2">
        <div className="mx-auto max-w-5xl rounded-2xl border border-white/20 dark:border-white/10 bg-white/60 dark:bg-black/40 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] transition-all">
          <div className="flex items-center justify-between px-5 py-3.5">
            <div className="flex items-center gap-4">
              {currentStep > 0 ? (
                <button
                  onClick={handleBack}
                  className="group flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium text-gray-600 dark:text-gray-300 transition-all hover:bg-gray-100/50 dark:hover:bg-white/5 active:scale-95"
                >
                  <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
                  Back
                </button>
              ) : (
                <Link
                  href="/dashboard"
                  className="group flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium text-gray-600 dark:text-gray-300 transition-all hover:bg-gray-100/50 dark:hover:bg-white/5 active:scale-95"
                >
                  <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
                  Dashboard
                </Link>
              )}
              <div className="h-5 w-px bg-gray-300/50 dark:bg-gray-700/50" />
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  <Sparkles className="h-4 w-4" />
                </div>
                <h1 className="text-base font-bold tracking-tight text-gray-900 dark:text-white">New BRD</h1>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 px-3 py-1 text-xs font-semibold text-gray-600 dark:text-gray-300">
                Step {currentStep + 1} of {steps.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Step Wizard */}
      <div className="mx-auto max-w-5xl px-6 pt-8">
        <StepWizard currentStep={currentStep} onStepClick={setCurrentStep} />
      </div>

      {/* Step Content */}
      <div className="mx-auto max-w-5xl px-6 py-8">
        {currentStep === 0 && (
          <IngestPanel
            onContinue={() => setCurrentStep(1)}
          />
        )}
        {currentStep === 1 && (
          <ConfigPanel
            onGenerate={() => {
              setCurrentStep(2);
              setIsGenerating(true);
            }}
          />
        )}
        {currentStep === 2 && (
          <BRDGenerator onReset={() => { reset(); setCurrentStep(0); }} />
        )}
      </div>
    </div>
  );
}

export default function WorkspacePage() {
  return (
    <AuthGuard>
      <WorkspaceContent />
    </AuthGuard>
  );
}

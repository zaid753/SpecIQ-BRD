'use client';

import { useState, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { X, Plus, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBRDStore } from '@/lib/brd-store';

interface ConfigPanelProps {
  onGenerate: () => void;
}

const configSchema = z.object({
  projectName: z.string().min(3, 'Project name must be at least 3 characters'),
  projectDescription: z.string().min(10, 'Description must be at least 10 characters'),
  targetAudience: z.string().min(1, 'Please select a target audience'),
  outputStyle: z.enum(['concise', 'standard', 'detailed']),
});

type ConfigFormData = z.infer<typeof configSchema>;

const sectionOptions = [
  'Executive Summary',
  'Business Objectives',
  'Stakeholder Analysis',
  'Functional Requirements',
  'Non-Functional Requirements',
  'Assumptions & Constraints',
  'Success Metrics & KPIs',
  'Timeline & Milestones',
  'Risk Assessment',
  'Appendix',
];

const audienceOptions = [
  'Internal Team',
  'Client Delivery',
  'Executive Review',
  'Regulatory Submission',
];

const outputStyleDescriptions = {
  concise: 'Brief, high-level overview focused on key decisions',
  standard: 'Balanced detail suitable for most stakeholders',
  detailed: 'Comprehensive documentation with full specifications',
};

export default function ConfigPanel({ onGenerate }: ConfigPanelProps) {
  const { setProjectConfig, ingestedContent } = useBRDStore();
  const [stakeholders, setStakeholders] = useState<string[]>([]);
  const [stakeholderInput, setStakeholderInput] = useState('');
  const [selectedSections, setSelectedSections] = useState<string[]>([...sectionOptions]);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isValid },
    watch,
  } = useForm<ConfigFormData>({
    mode: 'onChange',
    defaultValues: {
      projectName: '',
      projectDescription: '',
      targetAudience: '',
      outputStyle: 'standard',
    },
  });

  const projectName = watch('projectName');
  const projectDescription = watch('projectDescription');

  const addStakeholder = useCallback(() => {
    const name = stakeholderInput.trim();
    if (name && !stakeholders.includes(name)) {
      setStakeholders((prev) => [...prev, name]);
      setStakeholderInput('');
    }
  }, [stakeholderInput, stakeholders]);

  const removeStakeholder = (name: string) => {
    setStakeholders((prev) => prev.filter((s) => s !== name));
  };

  const handleStakeholderKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addStakeholder();
    }
  };

  const toggleSection = (section: string) => {
    setSelectedSections((prev) =>
      prev.includes(section)
        ? prev.filter((s) => s !== section)
        : [...prev, section]
    );
  };

  const onSubmit = (data: ConfigFormData) => {
    const config = {
      projectName: data.projectName,
      projectDescription: data.projectDescription,
      stakeholders,
      targetAudience: data.targetAudience,
      sections: selectedSections,
      outputStyle: data.outputStyle,
    };
    setProjectConfig(config);
    onGenerate();
  };

  const canSubmit = projectName?.length >= 3 && projectDescription?.length >= 10;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-10 max-w-4xl mx-auto">
      <div className="bg-white/60 dark:bg-gray-900/60 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-3xl p-6 md:p-10 shadow-xl shadow-gray-200/20 dark:shadow-black/20 space-y-8">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Project Name */}
          <div className="group relative">
            <input
              {...register('projectName', { required: true, minLength: 3 })}
              type="text"
              id="projectName"
              className="peer w-full bg-transparent border-b-2 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white pt-4 pb-2 focus:outline-none focus:border-indigo-500 transition-colors placeholder-transparent"
              placeholder="Project Name"
            />
            <label 
              htmlFor="projectName"
              className="absolute left-0 top-0 text-gray-500 text-xs font-bold uppercase tracking-wider transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-placeholder-shown:font-normal peer-focus:top-0 peer-focus:text-xs peer-focus:font-bold peer-focus:text-indigo-500"
            >
              Project Name <span className="text-red-500">*</span>
            </label>
            {errors.projectName && <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.projectName.message || 'Project name must be at least 3 characters'}</p>}
          </div>

          {/* Target Audience */}
          <div className="group relative">
            <select
              {...register('targetAudience', { required: true })}
              id="targetAudience"
              className="peer w-full bg-transparent border-b-2 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white pt-4 pb-2 focus:outline-none focus:border-indigo-500 transition-colors appearance-none"
            >
              <option value="" className="dark:bg-gray-900">Select audience...</option>
              {audienceOptions.map((opt) => (
                <option key={opt} value={opt} className="dark:bg-gray-900">{opt}</option>
              ))}
            </select>
            <label 
              htmlFor="targetAudience"
              className="absolute left-0 top-0 text-gray-500 text-xs font-bold uppercase tracking-wider text-indigo-500 transition-all"
            >
              Target Audience <span className="text-red-500">*</span>
            </label>
            {errors.targetAudience && <p className="mt-1.5 text-xs text-red-500 font-medium">Please select a target audience</p>}
          </div>
        </div>

        {/* Project Description */}
        <div className="group relative">
          <textarea
            {...register('projectDescription', { required: true, minLength: 10 })}
            id="projectDescription"
            rows={3}
            className="peer w-full bg-gray-50 dark:bg-gray-800/50 rounded-xl border-2 border-transparent text-gray-900 dark:text-white px-4 pt-6 pb-3 focus:outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-gray-900 transition-all resize-y placeholder-transparent mt-2"
            placeholder="Description"
          />
          <label 
            htmlFor="projectDescription"
            className="absolute left-4 top-5 text-gray-500 text-sm transition-all peer-placeholder-shown:top-5 peer-placeholder-shown:text-sm peer-focus:top-2.5 peer-focus:text-xs peer-focus:font-bold peer-focus:text-indigo-500"
          >
            Project Description <span className="text-red-500">*</span>
          </label>
          {errors.projectDescription && <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.projectDescription.message || 'Description must be at least 10 characters'}</p>}
        </div>

        {/* Stakeholders */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
            Stakeholders
          </label>
          <div className="flex gap-2 p-1.5 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
            <input
              type="text"
              value={stakeholderInput}
              onChange={(e) => setStakeholderInput(e.target.value)}
              onKeyDown={handleStakeholderKeyDown}
              placeholder="Type a name and press Enter"
              className="flex-1 bg-transparent px-3 py-1.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={addStakeholder}
              className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors font-medium text-sm flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
          {stakeholders.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {stakeholders.map((name) => (
                <span
                  key={name}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm text-gray-700 dark:text-gray-300 text-sm font-medium rounded-full animate-fade-in-up"
                >
                  {name}
                  <button
                    type="button"
                    onClick={() => removeStakeholder(name)}
                    className="text-gray-400 hover:text-red-500 transition-colors hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Sections */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-4">
            Sections to Include
          </label>
          <div className="flex flex-wrap gap-2.5">
            {sectionOptions.map((section) => {
              const isSelected = selectedSections.includes(section);
              return (
                <button
                  type="button"
                  key={section}
                  onClick={() => toggleSection(section)}
                  className={cn(
                    'px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 border',
                    isSelected
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-500/20 scale-105'
                      : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-750'
                  )}
                >
                  {section}
                </button>
              );
            })}
          </div>
        </div>

        {/* Output Style */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-4">
            Output Style
          </label>
          <Controller
            name="outputStyle"
            control={control}
            render={({ field }) => (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {(['concise', 'standard', 'detailed'] as const).map((style) => {
                  const isSelected = field.value === style;
                  return (
                    <label
                      key={style}
                      className={cn(
                        'relative flex flex-col p-5 rounded-2xl border-2 cursor-pointer transition-all duration-300 overflow-hidden group',
                        isSelected
                          ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20 shadow-md shadow-indigo-500/10'
                          : 'border-transparent bg-gray-50 dark:bg-gray-800 hover:border-gray-200 dark:hover:border-gray-700'
                      )}
                    >
                      <input
                        type="radio"
                        {...field}
                        value={style}
                        checked={isSelected}
                        className="sr-only"
                      />
                      {isSelected && (
                        <div className="absolute top-0 right-0 p-3">
                          <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.8)]" />
                        </div>
                      )}
                      <span className={cn(
                        "text-lg font-bold capitalize transition-colors duration-300",
                        isSelected ? "text-indigo-700 dark:text-indigo-400" : "text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white"
                      )}>
                        {style}
                      </span>
                      <span className={cn(
                        "text-xs mt-2 transition-colors duration-300",
                        isSelected ? "text-indigo-600/80 dark:text-indigo-400/80" : "text-gray-500 dark:text-gray-400"
                      )}>
                        {outputStyleDescriptions[style]}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          />
        </div>
      </div>

      {/* Generate Button & Summary */}
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-center gap-3 text-sm text-gray-500 dark:text-gray-400 bg-white/40 dark:bg-gray-900/40 backdrop-blur-md py-2 px-4 rounded-full border border-gray-200/50 dark:border-gray-800/50 mx-auto w-fit">
          <Sparkles className="w-4 h-4 text-indigo-500" />
          <span>
            <strong className="text-gray-900 dark:text-white">{ingestedContent.length}</strong> sources and <strong className="text-gray-900 dark:text-white">{selectedSections.length}</strong> sections
          </span>
        </div>
        
        <button
          type="submit"
          disabled={!canSubmit}
          className="w-full relative group overflow-hidden flex items-center justify-center gap-2 py-4 px-8 text-lg font-bold text-white bg-indigo-600 rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-[1.02] shadow-xl shadow-indigo-500/25 active:scale-[0.98]"
        >
          <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
          Generate BRD
        </button>
      </div>
    </form>
  );
}

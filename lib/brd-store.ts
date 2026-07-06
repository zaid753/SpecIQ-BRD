import { create } from 'zustand';
import type { BRD, IngestedContent, ProjectConfig, EditHistoryEntry } from '@/lib/types';

interface BRDStoreState {
  currentStep: number;
  ingestedContent: IngestedContent[];
  projectConfig: ProjectConfig;
  generatedBRD: BRD | null;
  editHistory: EditHistoryEntry[];
  isGenerating: boolean;

  setCurrentStep: (step: number) => void;
  addIngestedContent: (content: IngestedContent) => void;
  removeIngestedContent: (id: string) => void;
  clearIngestedContent: () => void;
  setProjectConfig: (config: Partial<ProjectConfig>) => void;
  setGeneratedBRD: (brd: BRD | null) => void;
  addEditHistoryEntry: (entry: EditHistoryEntry) => void;
  popEditHistoryEntry: () => EditHistoryEntry | undefined;
  setIsGenerating: (generating: boolean) => void;
  reset: () => void;
}

const defaultProjectConfig: ProjectConfig = {
  projectName: '',
  projectDescription: '',
  stakeholders: [],
  targetAudience: '',
  sections: [
    'Executive Summary',
    'Project Objectives',
    'Scope',
    'Stakeholder Analysis',
    'Functional Requirements',
    'Non-Functional Requirements',
    'Constraints & Assumptions',
    'Timeline & Milestones',
    'Budget Considerations',
    'Risk Assessment',
    'Success Metrics',
    'Appendix',
  ],
  outputStyle: 'standard',
};

export const useBRDStore = create<BRDStoreState>((set, get) => ({
  currentStep: 0,
  ingestedContent: [],
  projectConfig: { ...defaultProjectConfig },
  generatedBRD: null,
  editHistory: [],
  isGenerating: false,

  setCurrentStep: (step: number) => set({ currentStep: step }),

  addIngestedContent: (content: IngestedContent) =>
    set((state) => ({
      ingestedContent: [...state.ingestedContent, content],
    })),

  removeIngestedContent: (id: string) =>
    set((state) => ({
      ingestedContent: state.ingestedContent.filter((c) => c.id !== id),
    })),

  clearIngestedContent: () => set({ ingestedContent: [] }),

  setProjectConfig: (config: Partial<ProjectConfig>) =>
    set((state) => ({
      projectConfig: { ...state.projectConfig, ...config },
    })),

  setGeneratedBRD: (brd: BRD | null) => set({ generatedBRD: brd }),

  addEditHistoryEntry: (entry: EditHistoryEntry) =>
    set((state) => ({
      editHistory: [...state.editHistory, entry],
    })),

  popEditHistoryEntry: () => {
    const history = get().editHistory;
    if (history.length === 0) return undefined;
    const entry = history[history.length - 1];
    set({ editHistory: history.slice(0, -1) });
    return entry;
  },

  setIsGenerating: (generating: boolean) => set({ isGenerating: generating }),

  reset: () =>
    set({
      currentStep: 0,
      ingestedContent: [],
      projectConfig: { ...defaultProjectConfig },
      generatedBRD: null,
      editHistory: [],
      isGenerating: false,
    }),
}));

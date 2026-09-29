'use client';

import { useState, useEffect } from 'react';
import { useBRDStore } from '@/lib/brd-store';
import { useAuthContext } from '@/lib/auth-context';
import { saveBRD, logActivity } from '@/lib/firebase-helpers';
import DocumentViewer from '@/components/brd/DocumentViewer';
import AIEditBar from '@/components/brd/AIEditBar';
import ExportMenu from '@/components/brd/ExportMenu';
import ConflictDetector from '@/components/brd/ConflictDetector';
import { Brain, Sparkles, AlertCircle, RefreshCw, Save, Share, Play } from 'lucide-react';
import { useToast } from '@/app/providers';

const statusMessages = [
  'Reading your sources...',
  'Extracting requirements...',
  'Filtering noise...',
  'Structuring document...',
  'Generating sections...',
  'Finalizing BRD...'
];

export default function BRDGenerator({ onReset }: { onReset: () => void }) {
  const { ingestedContent, projectConfig, generatedBRD, setGeneratedBRD, setIsGenerating, reset, editHistory, addEditHistoryEntry, popEditHistoryEntry } = useBRDStore();
  const { user } = useAuthContext();
  const { toast } = useToast();
  
  const [statusIndex, setStatusIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [isAIEditing, setIsAIEditing] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (!generatedBRD && !error) {
      interval = setInterval(() => {
        setStatusIndex((prev) => (prev + 1) % statusMessages.length);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [generatedBRD, error]);

  useEffect(() => {
    const generate = async () => {
      try {
        setIsGenerating(true);
        const response = await fetch('/api/generate-brd', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ingestedContent: ingestedContent.map(c => c.content),
            projectName: projectConfig?.projectName,
            projectDescription: projectConfig?.projectDescription,
            stakeholders: projectConfig?.stakeholders,
            sections: projectConfig?.sections,
            outputStyle: projectConfig?.outputStyle
          })
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || 'Generation failed');
        }

        const data = await response.json();
        if (user) {
          data.author = {
            name: user.displayName || user.email?.split('@')[0] || 'Unknown Author',
            email: user.email || '',
            photoURL: user.photoURL || '',
          };
        }
        setGeneratedBRD(data);
        
        // Auto-save the BRD immediately after generation
        if (user) {
          try {
            await saveBRD(user.uid, data);
            await logActivity(user.uid, {
              type: 'brd_generated',
              description: `Generated BRD: ${data.projectName}`,
            });
          } catch (saveErr) {
            console.error('Failed to auto-save BRD:', saveErr);
          }
        }
        
      } catch (err: any) {
        setError(err.message || 'An error occurred during generation');
      } finally {
        setIsGenerating(false);
      }
    };

    if (!generatedBRD && !error) {
      generate();
    }
  }, []);

  const handleSave = async () => {
    if (!generatedBRD || !user) return;
    try {
      setIsSaving(true);
      await saveBRD(user.uid, generatedBRD);
      await logActivity(user.uid, {
        type: 'brd_generated',
        description: `Generated BRD: ${generatedBRD.projectName}`,
      });
      toast({ title: 'Success', description: 'BRD saved to your account.' });
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to save BRD', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleAIEdit = async (instruction: string, targetSectionId: string | null) => {
    if (!generatedBRD) return;
    
    if (!targetSectionId) {
       toast({ title: 'Select Section', description: 'Please select a specific section to edit.', variant: 'destructive' });
       return;
    }

    const sectionIndex = generatedBRD.sections.findIndex(s => s.id === targetSectionId);
    if (sectionIndex === -1) return;
    const targetSection = generatedBRD.sections[sectionIndex];

    const fullBRDContext = generatedBRD.sections.map(s => `## ${s.title}\n${s.content}`).join('\n\n');

    try {
      setIsAIEditing(true);

      addEditHistoryEntry({
        timestamp: new Date().toISOString(),
        instruction,
        sectionId: targetSectionId,
        previousContent: targetSection.content
      });

      const res = await fetch('/api/edit-brd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentSection: { title: targetSection.title, content: targetSection.content },
          editInstruction: instruction,
          fullBRDContext
        })
      });

      if (!res.ok) throw new Error('Failed to edit BRD');
      if (!res.body) throw new Error('No stream');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let newContent = '';

      const updatedBRD = { ...generatedBRD };
      updatedBRD.sections[sectionIndex].content = '';
      setGeneratedBRD({ ...updatedBRD });

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const text = decoder.decode(value, { stream: true });
        newContent += text;
        
        const streamingBRD = { ...generatedBRD };
        streamingBRD.sections[sectionIndex].content = newContent;
        setGeneratedBRD({ ...streamingBRD });
      }

    } catch (err: any) {
      toast({ title: 'Edit Failed', description: err.message, variant: 'destructive' });
      const last = popEditHistoryEntry();
      if (last) {
         const restoredBRD = { ...generatedBRD };
         restoredBRD.sections[sectionIndex].content = last.previousContent;
         setGeneratedBRD({ ...restoredBRD });
      }
    } finally {
      setIsAIEditing(false);
    }
  };

  const handleUndo = () => {
    if (!generatedBRD) return;
    const entry = popEditHistoryEntry();
    if (entry) {
       const sectionIndex = generatedBRD.sections.findIndex(s => s.id === entry.sectionId);
       if (sectionIndex !== -1) {
          const restoredBRD = { ...generatedBRD };
          restoredBRD.sections[sectionIndex].content = entry.previousContent;
          setGeneratedBRD({ ...restoredBRD });
          toast({ title: 'Undo Successful', description: 'Restored previous content.' });
       }
    }
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center bg-white/60 dark:bg-gray-900/60 backdrop-blur-xl rounded-3xl border border-red-200 dark:border-red-900/50 shadow-xl shadow-red-500/10 max-w-2xl mx-auto mt-10">
        <div className="w-20 h-20 bg-red-100 dark:bg-red-500/20 rounded-full flex items-center justify-center mb-6">
          <AlertCircle className="w-10 h-10 text-red-500" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Generation Failed</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md">{error}</p>
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-8 py-3.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-2xl font-bold hover:scale-105 transition-all shadow-lg shadow-gray-500/20 active:scale-95"
        >
          <RefreshCw className="w-5 h-5" /> Try Again
        </button>
      </div>
    );
  }

  if (!generatedBRD) {
    return (
      <div className="flex flex-col items-center justify-center p-16 text-center rounded-3xl bg-white/40 dark:bg-black/20 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] max-w-3xl mx-auto mt-10 relative overflow-hidden">
        {/* Animated Background Orbs */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-indigo-500/20 dark:bg-indigo-500/10 blur-[80px] rounded-full animate-pulse-slow pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px] bg-violet-500/20 dark:bg-violet-500/10 blur-[60px] rounded-full animate-pulse-slow pointer-events-none" style={{ animationDelay: '1s' }} />

        <div className="relative mb-12">
          <div className="w-24 h-24 bg-white dark:bg-gray-800 rounded-full shadow-2xl flex items-center justify-center border-4 border-indigo-50 dark:border-indigo-900/30 relative z-10">
            <Brain className="w-12 h-12 text-indigo-600 dark:text-indigo-400 animate-pulse" />
          </div>
          <div className="absolute inset-0 rounded-full border-4 border-t-indigo-500 border-r-transparent border-b-transparent border-l-transparent animate-spin" style={{ animationDuration: '3s' }} />
          <Sparkles className="w-8 h-8 text-amber-400 absolute -top-4 -right-4 animate-bounce" style={{ animationDuration: '2s' }} />
        </div>
        
        <h3 className="text-3xl font-extrabold mb-4 text-gray-900 dark:text-white tracking-tight">
          Crafting your BRD
        </h3>
        
        <div className="h-8 mb-8 overflow-hidden relative w-full flex justify-center">
          <p 
            key={statusIndex}
            className="text-lg text-gray-600 dark:text-gray-300 font-medium animate-fade-in-up absolute"
          >
            {statusMessages[statusIndex]}
          </p>
        </div>

        <div className="w-64 h-1.5 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden mb-6 relative">
          <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full w-1/3 animate-[slide_2s_ease-in-out_infinite_alternate]" />
        </div>
        
        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
          This usually takes 30-60 seconds. Grab a coffee! ☕
        </p>
      </div>
    );
  }

  return (
    <div className="relative pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-6 border-b border-gray-200 dark:border-gray-800 gap-6">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">{generatedBRD.projectName}</h2>
          <div className="flex items-center gap-2 mt-2 text-sm text-gray-500 dark:text-gray-400">
            <span className="px-2.5 py-1 rounded-md bg-gray-100 dark:bg-gray-800 font-medium">
              {generatedBRD.metadata.totalRequirements} requirements
            </span>
            <span>•</span>
            <span>{generatedBRD.metadata.sourcesAnalyzed.length} sources analyzed</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <ConflictDetector brd={generatedBRD} />
          <button 
            onClick={onReset} 
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all shadow-sm"
          >
            <RefreshCw className="w-4 h-4" /> Start Over
          </button>
          {user && (
            <button 
              onClick={handleSave} 
              disabled={isSaving}
              className="group relative overflow-hidden flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-all shadow-md shadow-indigo-500/20 disabled:opacity-50"
            >
              <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
              {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save
            </button>
          )}
          <ExportMenu brd={generatedBRD} />
        </div>
      </div>

      <DocumentViewer 
        brd={generatedBRD} 
        onSectionEdit={(id) => setActiveSectionId(id)} 
      />
      
      <div className="fixed bottom-0 left-0 right-0 p-6 pointer-events-none z-40">
        <div className="pointer-events-auto">
          <AIEditBar 
            brd={generatedBRD} 
            onEdit={handleAIEdit} 
            onUndo={handleUndo} 
            isEditing={isAIEditing} 
            editHistory={editHistory} 
            activeSectionId={activeSectionId}
            onSectionChange={setActiveSectionId}
          />
        </div>
      </div>
    </div>
  );
}

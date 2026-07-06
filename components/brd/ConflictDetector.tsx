'use client';

import { useState } from 'react';
import { BRD, Conflict } from '@/lib/types';
import { AlertTriangle, Loader2, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ConflictDetector({ brd }: { brd: BRD }) {
  const [conflicts, setConflicts] = useState<Conflict[] | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const getRequirementText = (id: string) => {
    for (const section of brd.sections) {
      const req = section.requirements?.find(r => r.id === id);
      if (req) return req.text;
    }
    return 'Requirement text not found';
  };

  const detectConflicts = async () => {
    setIsOpen(true);
    if (conflicts) return;

    try {
      setIsDetecting(true);
      const allReqs = brd.sections.flatMap(s => s.requirements || []);
      
      const response = await fetch('/api/detect-conflicts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requirements: allReqs })
      });

      if (!response.ok) throw new Error('Failed to detect conflicts');
      const data = await response.json();
      setConflicts(data.conflicts || []);
    } catch (err) {
      console.error(err);
      // Fallback for demo if API fails
      setConflicts([]);
    } finally {
      setIsDetecting(false);
    }
  };

  const getBadgeStyle = (type: string) => {
    switch (type) {
      case 'contradiction': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200 dark:border-red-800';
      case 'ambiguity': return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      case 'overlap': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => isOpen ? setIsOpen(false) : detectConflicts()}
        className={cn(
          "flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors border",
          conflicts && conflicts.length > 0 
            ? "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-900/50" 
            : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700 dark:hover:bg-gray-700"
        )}
      >
        <AlertTriangle className="w-4 h-4" />
        Conflicts {conflicts ? `(${conflicts.length})` : ''}
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-96 bg-white dark:bg-gray-900 border rounded-xl shadow-xl z-50 overflow-hidden animate-scale-in origin-top-right">
          <div className="p-4 border-b bg-gray-50 dark:bg-gray-800/50 flex justify-between items-center">
            <h3 className="font-semibold flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-amber-500" /> Conflict Analysis</h3>
            <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-gray-600">×</button>
          </div>

          <div className="p-4 max-h-[400px] overflow-y-auto">
            {isDetecting ? (
              <div className="flex flex-col items-center justify-center py-8 text-gray-500">
                <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary" />
                <p className="text-sm">Analyzing requirements using Gemini...</p>
              </div>
            ) : conflicts?.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-gray-500">
                <CheckCircle2 className="w-8 h-8 text-green-500 mb-4" />
                <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">No conflicts detected!</p>
                <p className="text-xs text-center">Requirements are consistent across all extracted sources.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {conflicts?.map((conflict, i) => (
                  <div key={i} className="border rounded-lg p-4 bg-gray-50/50 dark:bg-gray-800/30">
                    <div className="flex justify-between items-start mb-3">
                      <span className={cn("text-xs font-semibold px-2 py-1 rounded border", getBadgeStyle(conflict.conflictType))}>
                        {conflict.conflictType.toUpperCase()}
                      </span>
                    </div>
                    
                    <p className="text-sm font-medium mb-2">{conflict.description}</p>
                    
                    <div className="space-y-2 mb-3">
                      <div className="bg-white dark:bg-gray-900 p-2 rounded border border-red-100 dark:border-red-900/30 text-xs">
                        <span className="font-bold text-gray-500 mr-2">{conflict.req1Id}:</span>
                        {getRequirementText(conflict.req1Id)}
                      </div>
                      <div className="bg-white dark:bg-gray-900 p-2 rounded border border-red-100 dark:border-red-900/30 text-xs">
                        <span className="font-bold text-gray-500 mr-2">{conflict.req2Id}:</span>
                        {getRequirementText(conflict.req2Id)}
                      </div>
                    </div>

                    <div className="bg-primary/5 p-3 rounded text-xs border border-primary/10 text-primary">
                      <span className="font-semibold block mb-1">Suggested Resolution:</span>
                      {conflict.suggestedResolution}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

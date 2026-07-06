'use client';

import { useState, useEffect } from 'react';
import { BRD, EditHistoryEntry } from '@/lib/types';
import { Send, Loader2, Undo2, ChevronUp } from 'lucide-react';

interface AIEditBarProps {
  brd: BRD;
  onEdit: (instruction: string, targetSectionId: string | null) => void;
  onUndo: () => void;
  isEditing: boolean;
  editHistory: EditHistoryEntry[];
  activeSectionId?: string | null;
  onSectionChange?: (id: string | null) => void;
}

export default function AIEditBar({ brd, onEdit, onUndo, isEditing, editHistory, activeSectionId, onSectionChange }: AIEditBarProps) {
  const [instruction, setInstruction] = useState('');
  const [targetSection, setTargetSection] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!instruction.trim() || isEditing) return;
    onEdit(instruction, targetSection);
    setInstruction('');
  };

  useEffect(() => {
    if (activeSectionId !== undefined) {
      setTargetSection(activeSectionId);
    }
  }, [activeSectionId]);

  return (
    <div className="max-w-3xl mx-auto">
      {editHistory.length > 0 && (
        <div className="flex items-center gap-2 mb-2 overflow-x-auto pb-2 scrollbar-hide px-4">
          <button 
            onClick={onUndo}
            disabled={isEditing}
            className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white dark:bg-gray-800 border rounded-full shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
          >
            <Undo2 className="w-3.5 h-3.5" /> Undo Last
          </button>
          <div className="h-4 w-px bg-gray-300 dark:bg-gray-600"></div>
          {editHistory.slice(-3).map((entry, i) => (
            <span key={i} className="flex-shrink-0 px-3 py-1 text-xs text-gray-500 bg-gray-100 dark:bg-gray-800 rounded-full border border-transparent truncate max-w-[150px]">
              "{entry.instruction}"
            </span>
          ))}
        </div>
      )}

      <form 
        onSubmit={handleSubmit}
        className="flex items-center gap-3 p-2 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-gray-200 dark:border-gray-700 shadow-2xl rounded-2xl"
      >
        <div className="relative">
          <select
            value={targetSection || ''}
            onChange={(e) => {
              setTargetSection(e.target.value || null);
              if (onSectionChange) onSectionChange(e.target.value || null);
            }}
            className="appearance-none bg-gray-100 dark:bg-gray-800 border-none text-sm font-medium rounded-xl py-2.5 pl-4 pr-10 focus:ring-2 focus:ring-primary outline-none text-gray-700 dark:text-gray-300"
            disabled={isEditing}
          >
            <option value="">All Sections</option>
            {brd.sections?.map(s => (
              <option key={s.id} value={s.id}>{s.title}</option>
            ))}
          </select>
          <ChevronUp className="w-4 h-4 text-gray-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        <input
          type="text"
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          placeholder="Type an edit instruction... (e.g., 'Make the timeline more aggressive')"
          className="flex-1 bg-transparent border-none text-sm focus:ring-0 outline-none px-2"
          disabled={isEditing}
        />

        <button
          type="submit"
          disabled={!instruction.trim() || isEditing}
          className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md hover:shadow-lg disabled:opacity-50 transition-all"
        >
          {isEditing ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Send className="w-5 h-5 ml-0.5" />
          )}
        </button>
      </form>
    </div>
  );
}

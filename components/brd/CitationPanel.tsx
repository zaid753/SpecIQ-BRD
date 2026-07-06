'use client';

import { BRDSection } from '@/lib/types';
import { FileText, Link, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export default function CitationPanel({ sections }: { sections: BRDSection[] }) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Extract all citations from all sections
  const allCitations = sections.flatMap(s => s.citations || []);

  if (allCitations.length === 0) {
    return (
      <div className="w-64 hidden xl:block flex-shrink-0">
        <div className="sticky top-24 p-6 border rounded-xl bg-gray-50 dark:bg-gray-800/50 text-center">
          <Link className="w-8 h-8 mx-auto text-gray-400 mb-2" />
          <p className="text-sm text-gray-500">No citations available for this document.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-72 hidden xl:block flex-shrink-0">
      <div className="sticky top-24 h-[calc(100vh-8rem)] flex flex-col bg-white dark:bg-gray-900 rounded-xl border shadow-sm overflow-hidden">
        <div className="p-4 border-b bg-gray-50 dark:bg-gray-800/50 flex items-center gap-2">
          <Link className="w-4 h-4 text-primary" />
          <h4 className="font-semibold text-sm">Source Citations</h4>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
          {allCitations.map((citation, idx) => {
            const isExpanded = expandedId === `${idx}`;
            
            // Determine icon based on source reference hint
            const Icon = citation.sourceRef.toLowerCase().includes('mail') ? MessageSquare : 
                         citation.sourceRef.toLowerCase().includes('slack') ? MessageSquare : FileText;

            return (
              <div 
                key={idx} 
                className="border rounded-lg p-3 bg-gray-50/50 dark:bg-gray-800/30 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="flex items-start gap-2 mb-2">
                  <Icon className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <p className="text-xs font-medium truncate" title={citation.sourceRef}>{citation.sourceRef}</p>
                </div>
                
                <div 
                  className="cursor-pointer"
                  onClick={() => setExpandedId(isExpanded ? null : `${idx}`)}
                >
                  <p className={cn("text-xs text-gray-600 dark:text-gray-400 italic bg-white dark:bg-gray-900 border rounded p-2 mb-2", !isExpanded && "line-clamp-3")}>
                    "{citation.excerpt}"
                  </p>
                </div>
                
                <p className="text-[11px] text-gray-500 font-medium">
                  {citation.relevance}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState, useRef, useEffect } from 'react';
import { BRD } from '@/lib/types';
import { Download, FileText, File, FileCode, Braces, Loader2 } from 'lucide-react';
import { exportToPDF, exportToDOCX, exportToMarkdown, exportToJSON } from '@/lib/export-helpers';
import { useToast } from '@/hooks/use-toast';

export default function ExportMenu({ brd }: { brd: BRD }) {
  const [isOpen, setIsOpen] = useState(false);
  const [loadingType, setLoadingType] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleExport = async (type: string, action: () => Promise<void> | void) => {
    try {
      setLoadingType(type);
      await action();
      toast({
        title: 'Export Successful',
        description: `Your ${type} has been downloaded.`,
      });
      setIsOpen(false);
    } catch (error: any) {
      console.error(`Error exporting ${type}:`, error);
      toast({
        title: 'Export Failed',
        description: error.message || `Failed to export ${type}. Please try again.`,
        variant: 'destructive',
      });
    } finally {
      setLoadingType(null);
    }
  };

  const exportOptions = [
    { type: 'PDF', label: 'Download PDF', icon: FileText, action: () => exportToPDF(brd) },
    { type: 'DOCX', label: 'Download DOCX', icon: File, action: () => exportToDOCX(brd) },
    { type: 'Markdown', label: 'Download Markdown', icon: FileCode, action: () => exportToMarkdown(brd) },
    { type: 'JSON', label: 'Download JSON', icon: Braces, action: () => exportToJSON(brd) },
  ];

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 text-sm font-medium border bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
        disabled={loadingType !== null}
      >
        {loadingType ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} 
        {loadingType ? 'Exporting...' : 'Export'}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-lg border overflow-hidden z-50 animate-scale-in origin-top-right">
          <div className="py-1">
            {exportOptions.map((option, idx) => (
              <button
                key={idx}
                onClick={() => handleExport(option.type, option.action)}
                disabled={loadingType !== null}
                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
              >
                {loadingType === option.type ? (
                  <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                ) : (
                  <option.icon className="w-4 h-4 text-gray-500" />
                )}
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

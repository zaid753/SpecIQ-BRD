'use client';

import { useState, useRef, useCallback } from 'react';
import {
  Upload,
  FileText,
  File,
  FileCode,
  Table2,
  Loader2,
  CheckCircle,
  XCircle,
  X,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { cn, formatFileSize, generateId } from '@/lib/utils';
import { parseFile } from '@/lib/file-parser';
import { useBRDStore } from '@/lib/brd-store';
import type { IngestedContent } from '@/lib/types';

interface FileUploaderProps {
  onFilesProcessed?: (files: IngestedContent[]) => void;
}

interface FileItem {
  id: string;
  file: File;
  status: 'processing' | 'ready' | 'error';
  content: string;
  error?: string;
  showPreview: boolean;
}

const ACCEPTED_TYPES = ['.txt', '.pdf', '.docx', '.md', '.csv'];
const ACCEPT_STRING = ACCEPTED_TYPES.join(',');
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_FILES = 20;

const fileIcons: Record<string, React.ElementType> = {
  txt: FileText,
  pdf: File,
  docx: FileText,
  md: FileCode,
  csv: Table2,
};

export default function FileUploader({ onFilesProcessed }: FileUploaderProps) {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { addIngestedContent } = useBRDStore();

  const getExtension = (filename: string) =>
    filename.split('.').pop()?.toLowerCase() || '';

  const processFile = useCallback(
    async (file: File): Promise<FileItem> => {
      const id = generateId();
      const item: FileItem = {
        id,
        file,
        status: 'processing',
        content: '',
        showPreview: false,
      };

      try {
        if (file.size > MAX_FILE_SIZE) {
          return { ...item, status: 'error', error: 'File exceeds 10MB limit' };
        }

        const ext = getExtension(file.name);
        if (!ACCEPTED_TYPES.includes(`.${ext}`)) {
          return {
            ...item,
            status: 'error',
            error: `Unsupported file type: .${ext}`,
          };
        }

        const content = await parseFile(file);
        const ingested: IngestedContent = {
          id,
          type: 'file',
          name: file.name,
          content: content.text,
          source: file.name,
          timestamp: new Date().toISOString(),
        };
        addIngestedContent(ingested);

        return { ...item, status: 'ready', content: content.text };
      } catch {
        return {
          ...item,
          status: 'error',
          error: 'Failed to process file',
        };
      }
    },
    [addIngestedContent]
  );

  const handleFiles = useCallback(
    async (newFiles: FileList | File[]) => {
      const fileArray = Array.from(newFiles);
      const remaining = MAX_FILES - files.length;

      if (fileArray.length > remaining) {
        alert(`You can upload a maximum of ${MAX_FILES} files. ${remaining} slots remaining.`);
        return;
      }

      // Add processing placeholders
      const placeholders: FileItem[] = fileArray.map((f) => ({
        id: generateId(),
        file: f,
        status: 'processing' as const,
        content: '',
        showPreview: false,
      }));
      setFiles((prev) => [...prev, ...placeholders]);

      // Process all files
      const processed: IngestedContent[] = [];
      const results = await Promise.all(fileArray.map(processFile));

      setFiles((prev) => {
        const updated = [...prev];
        results.forEach((result, i) => {
          const idx = updated.findIndex(
            (f) => f.id === placeholders[i].id
          );
          if (idx !== -1) {
            updated[idx] = result;
          }
        });
        return updated;
      });

      results
        .filter((r) => r.status === 'ready')
        .forEach((r) => {
          processed.push({
            id: r.id,
            type: 'file',
            name: r.file.name,
            content: r.content,
            source: r.file.name,
            timestamp: new Date().toISOString(),
          });
        });

      onFilesProcessed?.(processed);
    },
    [files.length, processFile, onFilesProcessed]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files.length > 0) {
        handleFiles(e.dataTransfer.files);
      }
    },
    [handleFiles]
  );

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const togglePreview = (id: string) => {
    setFiles((prev) =>
      prev.map((f) =>
        f.id === id ? { ...f, showPreview: !f.showPreview } : f
      )
    );
  };

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          'relative flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200',
          isDragging
            ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 bg-gray-50 dark:bg-gray-800/50'
        )}
      >
        <Upload
          className={cn(
            'w-10 h-10 mb-3',
            isDragging
              ? 'text-indigo-500'
              : 'text-gray-400 dark:text-gray-500'
          )}
        />
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Drop files here or click to browse
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
          {ACCEPTED_TYPES.join(', ')} — Max {formatFileSize(MAX_FILE_SIZE)} per file
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT_STRING}
          multiple
          className="hidden"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
      </div>

      {/* File Cards */}
      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((item) => {
            const ext = getExtension(item.file.name);
            const Icon = fileIcons[ext] || File;

            return (
              <div
                key={item.id}
                className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
              >
                <div className="flex items-center gap-3 px-4 py-3">
                  <div className="w-9 h-9 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-4.5 h-4.5 text-gray-500 dark:text-gray-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {item.file.name}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      {formatFileSize(item.file.size)}
                    </p>
                  </div>

                  {/* Status */}
                  <div className="flex items-center gap-2">
                    {item.status === 'processing' && (
                      <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
                    )}
                    {item.status === 'ready' && (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    )}
                    {item.status === 'error' && (
                      <div className="flex items-center gap-1">
                        <XCircle className="w-4 h-4 text-red-500" />
                        <span className="text-xs text-red-500">{item.error}</span>
                      </div>
                    )}

                    {item.status === 'ready' && (
                      <button
                        onClick={() => togglePreview(item.id)}
                        className="p-1 rounded text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        {item.showPreview ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    )}

                    <button
                      onClick={() => removeFile(item.id)}
                      className="p-1 rounded text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Preview */}
                {item.showPreview && item.content && (
                  <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                    <p className="text-xs text-gray-600 dark:text-gray-400 whitespace-pre-wrap font-mono leading-relaxed">
                      {item.content.slice(0, 500)}
                      {item.content.length > 500 && (
                        <span className="text-gray-400 dark:text-gray-500">
                          ... ({item.content.length - 500} more characters)
                        </span>
                      )}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Eye,
  Edit,
  Download,
  Trash2,
  FileText,
  ChevronUp,
  ChevronDown,
  X,
  Plus,
} from 'lucide-react';
import { cn, formatRelativeTime } from '@/lib/utils';
import type { BRD } from '@/lib/types';
import { exportToPDF, exportToDOCX } from '@/lib/export-helpers';

interface BRDTableProps {
  brds: BRD[];
  onDelete: (id: string) => void;
}

type SortField = 'title' | 'createdAt' | 'status' | 'sources';
type SortDir = 'asc' | 'desc';

const statusStyles = {
  draft: 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50',
  review: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/50',
  finalized: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border border-green-200 dark:border-green-800/50',
};

const statusLabels = {
  draft: 'Draft',
  review: 'In Review',
  finalized: 'Finalized',
};

export default function BRDTable({ brds, onDelete }: BRDTableProps) {
  const router = useRouter();
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [downloadOpen, setDownloadOpen] = useState<string | null>(null);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const sortedBrds = [...brds].sort((a, b) => {
    const dir = sortDir === 'asc' ? 1 : -1;
    switch (sortField) {
      case 'title':
        return a.title.localeCompare(b.title) * dir;
      case 'createdAt':
        return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * dir;
      case 'status':
        return a.status.localeCompare(b.status) * dir;
      case 'sources':
        return (a.sources.length - b.sources.length) * dir;
      default:
        return 0;
    }
  });

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ChevronUp className="w-3.5 h-3.5 text-gray-300 dark:text-gray-600" />;
    return sortDir === 'asc' ? (
      <ChevronUp className="w-3.5 h-3.5 text-indigo-500" />
    ) : (
      <ChevronDown className="w-3.5 h-3.5 text-indigo-500" />
    );
  };

  if (brds.length === 0) {
    return (
      <div className="bg-white/60 dark:bg-gray-900/60 backdrop-blur-xl rounded-2xl border border-white/20 dark:border-gray-700/50 p-12 text-center shadow-sm">
        <FileText className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600" />
        <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
          No BRDs yet
        </h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Create your first Business Requirements Document
        </p>
        <button
          onClick={() => router.push('/workspace')}
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-medium hover:from-indigo-700 hover:to-violet-700 transition-all duration-200"
        >
          <Plus className="w-4 h-4" />
          Create your first BRD
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white/60 dark:bg-gray-900/60 backdrop-blur-xl rounded-2xl border border-white/20 dark:border-gray-700/50 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-gray-200/50 dark:border-gray-700/50 bg-gray-50/50 dark:bg-gray-800/30">
                {[
                  { label: 'Name', field: 'title' as SortField },
                  { label: 'Created', field: 'createdAt' as SortField },
                  { label: 'Status', field: 'status' as SortField },
                  { label: 'Sources', field: 'sources' as SortField },
                ].map((col) => (
                  <th
                    key={col.field}
                    className="px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-gray-300 select-none"
                    onClick={() => toggleSort(col.field)}
                  >
                    <div className="flex items-center gap-1">
                      {col.label}
                      <SortIcon field={col.field} />
                    </div>
                  </th>
                ))}
                <th className="px-5 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100/50 dark:divide-gray-700/30">
              {sortedBrds.map((brd) => (
                <tr
                  key={brd.id}
                  className="group hover:bg-white/80 dark:hover:bg-gray-800/80 transition-all duration-300 cursor-pointer relative z-0 hover:z-10 hover:shadow-md hover:scale-[1.002]"
                  onClick={() => router.push(`/brd/${brd.id}`)}
                >
                  <td className="px-5 py-4">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {brd.title}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {brd.projectName}
                      </p>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
                    {formatRelativeTime(brd.createdAt)}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={cn(
                        'inline-flex rounded-full px-3 py-1 text-xs font-medium',
                        statusStyles[brd.status]
                      )}
                    >
                      {statusLabels[brd.status]}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-500 dark:text-gray-400">
                    {brd.sources.length} source{brd.sources.length !== 1 ? 's' : ''}
                  </td>
                  <td className="px-5 py-4">
                    <div
                      className="flex items-center justify-end gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => router.push(`/brd/${brd.id}`)}
                        className="p-2 rounded-xl text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-all duration-200 transform hover:scale-110"
                        title="View"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => router.push(`/brd/${brd.id}?edit=true`)}
                        className="p-2 rounded-xl text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-all duration-200 transform hover:scale-110"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      {/* Download dropdown */}
                      <div className="relative">
                        <button
                          onClick={() =>
                            setDownloadOpen(downloadOpen === brd.id ? null : brd.id)
                          }
                          className="p-2 rounded-xl text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-all duration-200 transform hover:scale-110"
                          title="Download"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        {downloadOpen === brd.id && (
                          <div className="absolute right-0 mt-1 w-32 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-xl shadow-lg border border-gray-200/50 dark:border-gray-700/50 py-1 z-10 animate-in fade-in slide-in-from-top-2 duration-200">
                            <button
                              onClick={() => {
                                exportToPDF(brd);
                                setDownloadOpen(null);
                              }}
                              className="w-full px-3 py-1.5 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-750"
                            >
                              PDF
                            </button>
                            <button
                              onClick={() => {
                                exportToDOCX(brd);
                                setDownloadOpen(null);
                              }}
                              className="w-full px-3 py-1.5 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-750"
                            >
                              DOCX
                            </button>
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => setDeleteId(brd.id)}
                        className="p-2 rounded-xl text-gray-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 transition-all duration-200 transform hover:scale-110"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={() => setDeleteId(null)}
        >
          <div
            className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-2xl rounded-2xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 p-6 max-w-sm w-full mx-4 animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                Delete BRD
              </h3>
              <button
                onClick={() => setDeleteId(null)}
                className="p-2 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all hover:scale-110"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              Are you sure you want to delete this BRD? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onDelete(deleteId);
                  setDeleteId(null);
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

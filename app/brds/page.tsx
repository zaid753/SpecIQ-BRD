'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import AuthGuard from '@/components/auth/AuthGuard';
import Sidebar from '@/components/layout/Sidebar';
import Navbar from '@/components/layout/Navbar';
import { useAuthContext } from '@/lib/auth-context';
import { useBRDs } from '@/hooks/useBRDs';
import { deleteBRD } from '@/lib/firebase-helpers';
import { useToast } from '@/app/providers';
import { formatRelativeTime } from '@/lib/utils';
import {
  FileText,
  Plus,
  Trash2,
  Clock,
  Eye,
  Search,
  Filter,
  Loader2,
  MoreVertical,
  Calendar,
} from 'lucide-react';

/* ─── Status helpers ─── */
type BRDStatus = 'draft' | 'review' | 'finalized';
type FilterStatus = 'all' | BRDStatus;

const STATUS_CONFIG: Record<BRDStatus, { label: string; bg: string; text: string; dot: string }> = {
  draft: {
    label: 'Draft',
    bg: 'bg-amber-50 dark:bg-amber-900/20',
    text: 'text-amber-700 dark:text-amber-400',
    dot: 'bg-amber-500',
  },
  review: {
    label: 'In Review',
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    text: 'text-blue-700 dark:text-blue-400',
    dot: 'bg-blue-500',
  },
  finalized: {
    label: 'Finalized',
    bg: 'bg-emerald-50 dark:bg-emerald-900/20',
    text: 'text-emerald-700 dark:text-emerald-400',
    dot: 'bg-emerald-500',
  },
};

/* ─── Loading skeleton ─── */
function CardSkeleton() {
  return (
    <div className="group relative rounded-2xl border border-white/20 dark:border-white/10/60 bg-white/60 backdrop-blur-xl dark:bg-black/20 p-6 animate-pulse">
      <div className="flex items-start justify-between mb-4">
        <div className="h-5 w-3/5 rounded-lg bg-gray-200 dark:bg-gray-700" />
        <div className="h-6 w-20 rounded-full bg-gray-200 dark:bg-gray-700" />
      </div>
      <div className="space-y-2 mb-6">
        <div className="h-3 w-full rounded bg-gray-100 dark:bg-gray-700/50" />
        <div className="h-3 w-2/3 rounded bg-gray-100 dark:bg-gray-700/50" />
      </div>
      <div className="flex items-center gap-4">
        <div className="h-4 w-24 rounded bg-gray-100 dark:bg-gray-700/50" />
        <div className="h-4 w-28 rounded bg-gray-100 dark:bg-gray-700/50" />
      </div>
    </div>
  );
}

/* ─── Empty state ─── */
function EmptyState({ hasSearch }: { hasSearch: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 px-6 text-center animate-fade-in">
      <div className="relative mb-6">
        <div className="absolute -inset-4 rounded-full bg-indigo-100 dark:bg-indigo-900/20 blur-xl" />
        <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-100 to-violet-100 dark:from-indigo-900/40 dark:to-violet-900/40">
          <FileText className="h-10 w-10 text-indigo-500 dark:text-indigo-400" />
        </div>
      </div>
      {hasSearch ? (
        <>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
            No matching BRDs
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
            Try adjusting your search query or filters to find what you&apos;re looking for.
          </p>
        </>
      ) : (
        <>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
            No BRDs yet
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mb-6">
            Create your first Business Requirements Document and let AI help you structure it perfectly.
          </p>
          <Link
            href="/workspace"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition-all hover:shadow-xl hover:shadow-indigo-500/30 hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            Create your first BRD
          </Link>
        </>
      )}
    </div>
  );
}

/* ─── Delete confirmation modal ─── */
function DeleteDialog({
  brdTitle,
  isDeleting,
  onConfirm,
  onCancel,
}: {
  brdTitle: string;
  isDeleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative w-full max-w-md rounded-2xl bg-white/60 backdrop-blur-xl dark:bg-gray-800/60 p-6 shadow-2xl border border-white/20 dark:border-white/10 animate-scale-in">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
            <Trash2 className="h-5 w-5 text-red-600 dark:text-red-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Delete BRD</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">This action cannot be undone.</p>
          </div>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
          Are you sure you want to delete{' '}
          <span className="font-medium text-gray-900 dark:text-white">&ldquo;{brdTitle}&rdquo;</span>?
          All associated data will be permanently removed.
        </p>
        <div className="flex items-center gap-3 justify-end">
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="rounded-xl px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 transition-colors disabled:opacity-50"
          >
            {isDeleting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Deleting…
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4" />
                Delete
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Main content ─── */
function MyBRDsContent() {
  const { user } = useAuthContext();
  const { brds, isLoading } = useBRDs(user?.uid);
  const { toast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  /* Filtered list */
  const filteredBRDs = useMemo(() => {
    return brds.filter((brd) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        brd.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        brd.projectName?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || brd.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [brds, searchQuery, statusFilter]);

  /* Delete handler */
  const handleDelete = async () => {
    if (!user || !deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteBRD(user.uid, deleteTarget.id);
      toast({ description: 'BRD deleted successfully', variant: 'success' });
    } catch {
      toast({ description: 'Failed to delete BRD', variant: 'destructive' });
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  };

  /* Loading state */
  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-7xl px-6 py-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <div className="h-8 w-40 rounded-lg bg-gray-200 dark:bg-gray-700 animate-pulse" />
              <div className="mt-2 h-4 w-64 rounded bg-gray-100 dark:bg-gray-700/50 animate-pulse" />
            </div>
            <div className="h-10 w-28 rounded-xl bg-gray-200 dark:bg-gray-700 animate-pulse" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const hasActiveFilters = searchQuery.trim() !== '' || statusFilter !== 'all';

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="animate-fade-in">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My BRDs</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {brds.length} document{brds.length !== 1 ? 's' : ''} total
            </p>
          </div>
          <Link
            href="/workspace"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-medium text-white shadow-md shadow-indigo-500/20 transition-all hover:shadow-lg hover:shadow-indigo-500/30 hover:brightness-110 animate-fade-in"
          >
            <Plus className="h-4 w-4" />
            New BRD
          </Link>
        </div>

        {/* Search & Filter bar */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center animate-fade-in">
          {/* Search input */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search BRDs by title or project name…"
              className="w-full rounded-xl border border-white/20 dark:border-white/10 bg-white/60 backdrop-blur-xl dark:bg-black/20 py-2.5 pl-10 pr-4 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 outline-none ring-2 ring-transparent focus:border-indigo-400 focus:ring-indigo-500/20 transition-all"
            />
          </div>

          {/* Status filter */}
          <div className="relative">
            <Filter className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as FilterStatus)}
              className="appearance-none rounded-xl border border-white/20 dark:border-white/10 bg-white/60 backdrop-blur-xl dark:bg-black/20 py-2.5 pl-10 pr-10 text-sm text-gray-900 dark:text-gray-100 outline-none ring-2 ring-transparent focus:border-indigo-400 focus:ring-indigo-500/20 transition-all cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="draft">Draft</option>
              <option value="review">In Review</option>
              <option value="finalized">Finalized</option>
            </select>
            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
              <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        {/* Grid */}
        {filteredBRDs.length === 0 ? (
          <EmptyState hasSearch={hasActiveFilters} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredBRDs.map((brd, index) => {
              const status = STATUS_CONFIG[brd.status];

              return (
                <div
                  key={brd.id}
                  className="group relative rounded-2xl border border-white/20 dark:border-white/10/60 bg-white/60 backdrop-blur-xl dark:bg-black/20 transition-all duration-300 hover:shadow-xl hover:shadow-gray-200/50 dark:hover:shadow-black/20 hover:border-gray-300 dark:hover:border-gray-600 hover:-translate-y-0.5 opacity-0 animate-fade-in-up"
                  style={{ animationDelay: `${index * 60}ms`, animationFillMode: 'forwards' }}
                >
                  {/* Card link overlay */}
                  <Link
                    href={`/brd/${brd.id}`}
                    className="absolute inset-0 z-10 rounded-2xl"
                    aria-label={`View ${brd.title}`}
                  />

                  <div className="p-6">
                    {/* Card header */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/50 transition-colors">
                          <FileText className="h-4.5 w-4.5" />
                        </div>
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {brd.title}
                        </h3>
                      </div>

                      {/* Context menu */}
                      <div className="relative z-20 shrink-0">
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setOpenMenuId(openMenuId === brd.id ? null : brd.id);
                          }}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 opacity-0 group-hover:opacity-100 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-300 transition-all"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>

                        {openMenuId === brd.id && (
                          <>
                            <div
                              className="fixed inset-0 z-20"
                              onClick={() => setOpenMenuId(null)}
                            />
                            <div className="absolute right-0 top-full mt-1 z-30 w-44 rounded-xl border border-white/20 dark:border-white/10 bg-white/60 backdrop-blur-xl dark:bg-gray-800/60 py-1.5 shadow-xl animate-scale-in">
                              <Link
                                href={`/brd/${brd.id}`}
                                className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                                onClick={() => setOpenMenuId(null)}
                              >
                                <Eye className="h-4 w-4" />
                                View BRD
                              </Link>
                              <div className="my-1 border-t border-gray-100 dark:border-white/10" />
                              <button
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setOpenMenuId(null);
                                  setDeleteTarget({ id: brd.id, title: brd.title });
                                }}
                                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                              >
                                <Trash2 className="h-4 w-4" />
                                Delete
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Project name */}
                    {brd.projectName && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 truncate">
                        {brd.projectName}
                      </p>
                    )}

                    {/* Status badge */}
                    <div className="mb-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${status.bg} ${status.text}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                        {status.label}
                      </span>
                    </div>

                    {/* Meta row */}
                    <div className="flex items-center justify-between border-t border-gray-100 dark:border-white/10/50 pt-4">
                      <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5" />
                          {formatRelativeTime(brd.updatedAt)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5" />
                          {new Date(brd.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>

                      {/* Requirement count */}
                      {brd.metadata?.totalRequirements > 0 && (
                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 tabular-nums">
                          {brd.metadata.totalRequirements} req{brd.metadata.totalRequirements !== 1 ? 's' : ''}
                        </span>
                      )}
                    </div>

                    {/* Priority breakdown bar */}
                    {brd.metadata?.totalRequirements > 0 && (
                      <div className="mt-3 flex h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700/50">
                        {brd.metadata.mustHave > 0 && (
                          <div
                            className="bg-red-400 dark:bg-red-500 transition-all duration-500"
                            style={{ width: `${(brd.metadata.mustHave / brd.metadata.totalRequirements) * 100}%` }}
                            title={`${brd.metadata.mustHave} must-have`}
                          />
                        )}
                        {brd.metadata.shouldHave > 0 && (
                          <div
                            className="bg-amber-400 dark:bg-amber-500 transition-all duration-500"
                            style={{ width: `${(brd.metadata.shouldHave / brd.metadata.totalRequirements) * 100}%` }}
                            title={`${brd.metadata.shouldHave} should-have`}
                          />
                        )}
                        {brd.metadata.couldHave > 0 && (
                          <div
                            className="bg-emerald-400 dark:bg-emerald-500 transition-all duration-500"
                            style={{ width: `${(brd.metadata.couldHave / brd.metadata.totalRequirements) * 100}%` }}
                            title={`${brd.metadata.couldHave} could-have`}
                          />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete confirmation */}
      {deleteTarget && (
        <DeleteDialog
          brdTitle={deleteTarget.title}
          isDeleting={isDeleting}
          onConfirm={handleDelete}
          onCancel={() => {
            if (!isDeleting) setDeleteTarget(null);
          }}
        />
      )}
    </div>
  );
}

/* ─── Page ─── */
export default function MyBRDsPage() {
  return (
    <AuthGuard>
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex flex-1 flex-col">
          <Navbar
            showBreadcrumb
            breadcrumbs={[
              { label: 'Dashboard', href: '/dashboard' },
              { label: 'My BRDs', href: '/brds' },
            ]}
          />
          <MyBRDsContent />
        </div>
      </div>
    </AuthGuard>
  );
}

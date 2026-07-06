'use client';

import React, { useEffect, useState, useCallback, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AuthGuard from '@/components/auth/AuthGuard';
import DocumentViewer from '@/components/brd/DocumentViewer';
import AIEditBar from '@/components/brd/AIEditBar';
import CitationPanel from '@/components/brd/CitationPanel';
import ExportMenu from '@/components/brd/ExportMenu';
import ConflictDetector from '@/components/brd/ConflictDetector';
import { useAuthContext } from '@/lib/auth-context';
import { getBRD, updateBRDStatus, saveBRDVersion, createShareLink, saveBRD } from '@/lib/firebase-helpers';
import type { BRD } from '@/lib/types';
import { useToast } from '@/app/providers';
import {
  Loader2,
  ArrowLeft,
  ChevronDown,
  Share2,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileEdit,
  Copy,
  List,
  Sparkles,
} from 'lucide-react';

/* ─── Outline Sidebar ─── */
function OutlineSidebar({ sections, activeSection, onSectionClick }: {
  sections: { id: string; title: string }[];
  activeSection: string;
  onSectionClick: (id: string) => void;
}) {
  return (
    <aside className="sticky top-0 hidden h-screen w-52 flex-shrink-0 overflow-y-auto border-r border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950 lg:block">
      <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white">
        <List className="h-4 w-4" />
        Outline
      </div>
      <nav className="flex flex-col gap-1">
        {sections.map((section) => (
          <button
            key={section.id}
            onClick={() => onSectionClick(section.id)}
            className={`rounded-lg px-3 py-2 text-left text-sm transition-colors ${
              activeSection === section.id
                ? 'bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300'
                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
            }`}
          >
            {section.title}
          </button>
        ))}
      </nav>
    </aside>
  );
}

/* ─── Status Badge Dropdown ─── */
function StatusDropdown({ status, onStatusChange, disabled }: {
  status: string;
  onStatusChange: (status: string) => void;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);

  const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
    draft: {
      label: 'Draft',
      color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      icon: <FileEdit className="h-3.5 w-3.5" />,
    },
    review: {
      label: 'In Review',
      color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      icon: <Clock className="h-3.5 w-3.5" />,
    },
    finalized: {
      label: 'Finalized',
      color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
      icon: <CheckCircle className="h-3.5 w-3.5" />,
    },
  };

  const current = statusConfig[status] || statusConfig.draft;

  return (
    <div className="relative">
      <button
        onClick={() => !disabled && setOpen(!open)}
        disabled={disabled}
        className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${current.color} ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:opacity-80'}`}
      >
        {current.icon}
        {current.label}
        {!disabled && <ChevronDown className="h-3 w-3" />}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full z-50 mt-1 w-40 rounded-xl border border-gray-200 bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-800">
            {Object.entries(statusConfig).map(([key, config]) => (
              <button
                key={key}
                onClick={() => {
                  onStatusChange(key);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                {config.icon}
                {config.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ─── Main BRD Viewer ─── */
function BRDViewerContent({ id }: { id: string }) {
  const { user } = useAuthContext();
  const router = useRouter();
  const { toast } = useToast();

  const [brd, setBrd] = useState<BRD | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState('');
  const [editingWithAI, setEditingWithAI] = useState(false);

  // Load BRD
  useEffect(() => {
    if (!user) return;
    const loadBRD = async () => {
      try {
        setLoading(true);
        const data = await getBRD(user.uid, id);
        if (!data) {
          setError('BRD not found');
          return;
        }
        setBrd(data as BRD);
        // Set initial active section
        if (data.sections && data.sections.length > 0) {
          setActiveSection(data.sections[0].id);
        }
      } catch (err) {
        console.error('Error loading BRD:', err);
        setError('Failed to load BRD');
      } finally {
        setLoading(false);
      }
    };
    loadBRD();
  }, [user, id]);

  // Extract sections for outline
  const sections = brd?.sections?.map((s: { id: string; title: string }) => ({
    id: s.id,
    title: s.title,
  })) || [];

  // Scroll to section
  const handleSectionClick = (sectionId: string) => {
    setActiveSection(sectionId);
    const el = document.getElementById(`section-${sectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Status change
  const handleStatusChange = async (newStatus: string) => {
    if (!user || !brd) return;
    try {
      await updateBRDStatus(user.uid, id, newStatus as any);
      setBrd((prev) => prev ? { ...prev, status: newStatus as any } : prev);
      toast({ title: 'Success', description: `Status updated to ${newStatus}`, variant: 'success' });
    } catch (err) {
      console.error('Failed to update status:', err);
      toast({ description: 'Failed to update status', variant: 'destructive' });
    }
  };

  // AI Edit
  const handleAIEdit = async (instruction: string, sectionId?: string | null) => {
    if (!user || !brd) return;
    
    // Default to the first section if none provided or 'All Sections' is selected, 
    // or we could edit all sections iteratively, but let's edit the target one
    const targetId = sectionId || brd.sections[0].id;
    const sectionIndex = brd.sections.findIndex(s => s.id === targetId);
    if (sectionIndex === -1) return;
    const targetSection = brd.sections[sectionIndex];
    
    setEditingWithAI(true);
    
    // Save version before edit
    await saveBRDVersion(user.uid, id, brd);

    try {
      const fullBRDContext = brd.sections.map(s => `## ${s.title}\n${s.content}`).join('\n\n');
      
      const response = await fetch('/api/edit-brd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentSection: { title: targetSection.title, content: targetSection.content },
          editInstruction: instruction,
          fullBRDContext
        }),
      });

      if (!response.ok) throw new Error('AI edit failed');
      if (!response.body) throw new Error('No stream available');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let newContent = '';

      // Clear current content before streaming
      setBrd((prev) => {
        if (!prev) return prev;
        const newSections = [...prev.sections];
        newSections[sectionIndex] = { ...newSections[sectionIndex], content: '' };
        return { ...prev, sections: newSections };
      });

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const text = decoder.decode(value, { stream: true });
        newContent += text;
        
        // Update in real-time using functional state update
        setBrd((prev) => {
          if (!prev) return prev;
          const newSections = [...prev.sections];
          newSections[sectionIndex] = { ...newSections[sectionIndex], content: newContent };
          return { ...prev, sections: newSections };
        });
      }

      // Save finalized BRD to database
      setBrd((finalBrd) => {
        if (finalBrd) {
          saveBRD(user.uid, finalBrd as any).catch(err => console.error('Failed to save edited BRD', err));
        }
        return finalBrd;
      });

      toast({ description: 'BRD updated with AI edits', variant: 'success' });
    } catch (err) {
      console.error('AI edit error:', err);
      toast({ description: 'AI edit failed. Please try again.', variant: 'destructive' });
      // We might want to revert the BRD here if it failed mid-stream, but we'll leave it for now
    } finally {
      setEditingWithAI(false);
    }
  };

  // Finalize
  const handleFinalize = async () => {
    if (!user || !brd) return;
    try {
      await saveBRDVersion(user.uid, id, brd);
      await updateBRDStatus(user.uid, id, 'finalized');
      setBrd((prev) => prev ? { ...prev, status: 'finalized' } : prev);
      toast({ description: 'BRD finalized successfully!', variant: 'success' });
    } catch (err) {
      console.error('Failed to finalize:', err);
      toast({ description: 'Failed to finalize BRD', variant: 'destructive' });
    }
  };

  // Share
  const handleShare = async () => {
    if (!user || !brd) return;
    try {
      const shareId = await createShareLink(user.uid, id, brd);
      const shareUrl = `${window.location.origin}/share/${shareId}`;
      await navigator.clipboard.writeText(shareUrl);
      toast({ description: 'Share link copied to clipboard!', variant: 'success' });
    } catch (err) {
      console.error('Share error:', err);
      toast({ description: 'Failed to create share link', variant: 'destructive' });
    }
  };

  const isFinalized = brd?.status === 'finalized';

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
          <p className="text-sm text-gray-500 dark:text-gray-400">Loading document…</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !brd) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
            <AlertTriangle className="h-8 w-8 text-red-500" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            {error || 'BRD not found'}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            The document you&apos;re looking for doesn&apos;t exist or you don&apos;t have access.
          </p>
          <Link
            href="/dashboard"
            className="mt-2 flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col">
      {/* Finalized banner */}
      {isFinalized && (
        <div className="flex items-center justify-center gap-2 bg-emerald-50 px-4 py-2 text-sm text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400">
          <CheckCircle className="h-4 w-4" />
          This BRD has been finalized. Editing is disabled.
        </div>
      )}

      {/* Top toolbar */}
      <div className="flex items-center justify-between border-b border-gray-200 bg-white/80 px-6 py-3 backdrop-blur-xl dark:border-gray-800 dark:bg-gray-900/80">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Link>
          <div className="h-6 w-px bg-gray-200 dark:bg-gray-700" />
          <h1 className="max-w-xs truncate text-lg font-semibold text-gray-900 dark:text-white lg:max-w-md">
            {brd.title || 'Untitled BRD'}
          </h1>
          
          {brd.author && (
            <>
              <div className="h-4 w-px bg-gray-200 dark:bg-gray-700 mx-1" />
              <div className="flex items-center gap-2" title={brd.author.email}>
                {brd.author.photoURL ? (
                  <img src={brd.author.photoURL} alt={brd.author.name} className="w-6 h-6 rounded-full object-cover" />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-xs font-medium text-indigo-700 dark:text-indigo-300">
                    {brd.author.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400 hidden sm:block">
                  {brd.author.name}
                </span>
              </div>
            </>
          )}

          <StatusDropdown
            status={brd.status || 'draft'}
            onStatusChange={handleStatusChange}
            disabled={isFinalized}
          />
        </div>

        <div className="flex items-center gap-2">
          <ConflictDetector brd={brd} />
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-100 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
          >
            <Share2 className="h-4 w-4" />
            Share
          </button>
          {!isFinalized && (
            <button
              onClick={handleFinalize}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
            >
              <CheckCircle className="h-4 w-4" />
              Finalize
            </button>
          )}
          <ExportMenu brd={brd} />
        </div>
      </div>

      {/* Main content: 3-column layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Outline */}
        <OutlineSidebar
          sections={sections}
          activeSection={activeSection}
          onSectionClick={handleSectionClick}
        />

        {/* Center: Document */}
        <main className="flex-1 overflow-y-auto bg-transparent">
          <div className="mx-auto max-w-4xl px-8 py-8">
            <DocumentViewer brd={brd} />
          </div>
        </main>

        {/* Right: Citations */}
        <aside className="hidden w-64 flex-shrink-0 overflow-y-auto border-l border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950 xl:block">
          <CitationPanel sections={brd.sections} />
        </aside>
      </div>



      {/* Bottom: AI Edit Bar */}
      {!isFinalized && (
        <AIEditBar
          brd={brd}
          onEdit={handleAIEdit}
          onUndo={() => {}}
          isEditing={editingWithAI}
          editHistory={[]}
        />
      )}
    </div>
  );
}

export default function BRDPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  return (
    <AuthGuard>
      <BRDViewerContent id={id} />
    </AuthGuard>
  );
}

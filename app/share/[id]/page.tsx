'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import DocumentViewer from '@/components/brd/DocumentViewer';
import ExportMenu from '@/components/brd/ExportMenu';
import { getSharedBRD } from '@/lib/firebase-helpers';
import type { BRD } from '@/lib/types';
import { Loader2, Sparkles, Brain, AlertCircle } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';

export default function SharedBRDPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  
  const [brd, setBrd] = useState<BRD | null>(null);
  const [sharedBy, setSharedBy] = useState<string | null>(null);
  const [sharedAt, setSharedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadSharedBRD = async () => {
      try {
        setLoading(true);
        const data = await getSharedBRD(id);
        if (!data) {
          setError('This shared document does not exist or has been removed.');
          return;
        }
        setBrd(data.brd);
        setSharedBy(data.sharedBy);
        setSharedAt(data.sharedAt);
      } catch (err) {
        console.error('Error loading shared BRD:', err);
        setError('Failed to load the shared document.');
      } finally {
        setLoading(false);
      }
    };
    loadSharedBRD();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-transparent">
        <Navbar />
        <div className="flex flex-1 items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
            <p className="text-sm text-gray-500 dark:text-gray-400">Loading shared document…</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !brd) {
    return (
      <div className="flex min-h-screen flex-col bg-transparent">
        <Navbar />
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="flex flex-col items-center text-center max-w-md bg-white dark:bg-gray-900 p-8 rounded-3xl border shadow-sm">
            <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Link Invalid</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-8">{error}</p>
            <Link 
              href="/"
              className="px-6 py-3 bg-gray-900 text-white dark:bg-white dark:text-gray-900 rounded-xl font-medium hover:opacity-90 transition-opacity"
            >
              Go to SpecIQ Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-transparent">
      <Navbar />
      
      {/* Shared Header Banner */}
      <div className="bg-gradient-to-r from-indigo-600/10 to-violet-600/10 border-b border-indigo-100 dark:border-indigo-900/30 backdrop-blur-md">
        <div className="max-w-screen-2xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 mb-2">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-semibold uppercase tracking-wider">Shared Document</span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {brd.title || brd.projectName || 'Untitled BRD'}
              </h1>
              <p className="text-gray-600 dark:text-gray-300">
                Shared on {sharedAt ? new Date(sharedAt).toLocaleDateString() : 'Unknown Date'}
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <ExportMenu brd={brd} />
              <Link
                href="/"
                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl font-medium shadow-sm hover:opacity-90 transition-opacity"
              >
                <Brain className="w-4 h-4" />
                Create Your Own
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-screen-2xl mx-auto w-full px-4 md:px-6 py-8">
        <DocumentViewer brd={brd} />
      </main>
    </div>
  );
}

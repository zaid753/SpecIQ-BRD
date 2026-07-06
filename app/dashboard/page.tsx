'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AuthGuard from '@/components/auth/AuthGuard';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import StatsBar from '@/components/dashboard/StatsBar';
import BRDTable from '@/components/dashboard/BRDTable';
import ActivityFeed from '@/components/dashboard/ActivityFeed';
import QuickActions from '@/components/dashboard/QuickActions';
import { useBRDs } from '@/hooks/useBRDs';
import { deleteBRD, subscribeToPath } from '@/lib/firebase-helpers';
import { useAuthContext } from '@/lib/auth-context';
import { Loader2, FileText, Plus } from 'lucide-react';
import type { ActivityItem } from '@/lib/types';

function DashboardContent() {
  const { user } = useAuthContext();
  const { brds, isLoading: loading } = useBRDs(user?.uid);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loadingActivities, setLoadingActivities] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      setActivities([]);
      setLoadingActivities(false);
      return;
    }

    setLoadingActivities(true);
    const unsub = subscribeToPath<Record<string, ActivityItem>>(`users/${user.uid}/activity`, (data) => {
      if (data) {
        const sorted = Object.values(data).sort(
          (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
        setActivities(sorted);
      } else {
        setActivities([]);
      }
      setLoadingActivities(false);
    });

    return () => unsub();
  }, [user]);

  const stats = useMemo(() => {
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const total = brds.length;
    const thisWeek = brds.filter((brd) => {
      const created = new Date(brd.createdAt);
      return created >= sevenDaysAgo;
    }).length;
    const pendingReview = brds.filter((brd) => brd.status === 'review').length;
    const lastGenerated = brds.length > 0
      ? brds.reduce((latest, brd) => {
          const date = new Date(brd.createdAt);
          return date > latest ? date : latest;
        }, new Date(0))
      : null;

    return { total, thisWeek, pendingReview, lastGenerated };
  }, [brds]);

  const handleDelete = async (brdId: string) => {
    if (!user || deleting) return;
    setDeleting(brdId);
    try {
      await deleteBRD(user.uid, brdId);
    } catch (err) {
      console.error('Failed to delete BRD:', err);
    } finally {
      setDeleting(null);
    }
  };

  if (loading || loadingActivities) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
          <p className="text-sm text-gray-500 dark:text-gray-400">Loading your dashboard…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400">
              Dashboard
            </h1>
            <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
              Welcome back{user?.displayName ? `, ${user.displayName}` : ''}. Here&apos;s your BRD overview.
            </p>
          </div>
          <Link
            href="/workspace"
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition-all hover:shadow-xl hover:shadow-indigo-500/40 hover:-translate-y-0.5"
          >
            <Plus className="h-4 w-4" />
            New BRD
          </Link>
        </div>

        {/* Stats */}
        <StatsBar
          totalBRDs={stats.total}
          thisWeek={stats.thisWeek}
          pendingReview={stats.pendingReview}
          lastGenerated={stats.lastGenerated ? stats.lastGenerated.toISOString() : 'Never'}
        />

        {/* Quick Actions */}
        <div className="mt-8">
          <QuickActions onUploadClick={() => { router.push('/workspace'); }} />
        </div>

        {/* BRD Table */}
        <div className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
              <FileText className="h-5 w-5 text-indigo-500" />
              Your BRDs
            </h2>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {brds.length} document{brds.length !== 1 ? 's' : ''}
            </span>
          </div>
          <BRDTable brds={brds} onDelete={handleDelete} />
        </div>

        {/* Activity Feed */}
        <div className="mt-8">
          <ActivityFeed activities={activities} />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <AuthGuard>
      <div className="flex h-screen bg-transparent">
        <Sidebar />
        <div className="relative flex flex-1 flex-col overflow-hidden">
          {/* Ambient background glows */}
          <div className="absolute top-[-10%] left-[-5%] -z-10 h-[600px] w-[600px] rounded-full bg-indigo-500/20 blur-[120px] dark:bg-indigo-500/10 pointer-events-none animate-pulse-slow" />
          <div className="absolute bottom-[-10%] right-[-5%] -z-10 h-[500px] w-[500px] rounded-full bg-violet-500/20 blur-[100px] dark:bg-violet-500/10 pointer-events-none animate-pulse-slow" style={{ animationDelay: '2s' }} />
          
          <Navbar breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }]} />
          <DashboardContent />
        </div>
      </div>
    </AuthGuard>
  );
}

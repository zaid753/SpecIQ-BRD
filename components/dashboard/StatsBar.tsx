'use client';

import { FileText, TrendingUp, Clock, Calendar, BarChart3, AlertCircle } from 'lucide-react';
import { cn, formatRelativeTime } from '@/lib/utils';

interface StatsBarProps {
  totalBRDs: number;
  thisWeek: number;
  pendingReview: number;
  lastGenerated: string;
}

interface StatCard {
  label: string;
  value: string | number;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  trend?: string;
  trendUp?: boolean;
}

export default function StatsBar({
  totalBRDs,
  thisWeek,
  pendingReview,
  lastGenerated,
}: StatsBarProps) {
  const stats: StatCard[] = [
    {
      label: 'Total BRDs',
      value: totalBRDs,
      icon: FileText,
      iconBg: 'bg-indigo-100 dark:bg-indigo-900/40',
      iconColor: 'text-indigo-600 dark:text-indigo-400',
      trend: '+12%',
      trendUp: true,
    },
    {
      label: 'This Week',
      value: thisWeek,
      icon: BarChart3,
      iconBg: 'bg-violet-100 dark:bg-violet-900/40',
      iconColor: 'text-violet-600 dark:text-violet-400',
      trend: '+3',
      trendUp: true,
    },
    {
      label: 'Pending Review',
      value: pendingReview,
      icon: AlertCircle,
      iconBg: 'bg-amber-100 dark:bg-amber-900/40',
      iconColor: 'text-amber-600 dark:text-amber-400',
      trend: pendingReview > 0 ? 'Needs attention' : 'All clear',
      trendUp: pendingReview === 0,
    },
    {
      label: 'Last Generated',
      value: lastGenerated && lastGenerated !== 'Never' ? formatRelativeTime(lastGenerated) : 'Never',
      icon: Clock,
      iconBg: 'bg-emerald-100 dark:bg-emerald-900/40',
      iconColor: 'text-emerald-600 dark:text-emerald-400',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="group relative overflow-hidden bg-white/60 dark:bg-gray-900/60 backdrop-blur-xl rounded-2xl border border-white/20 dark:border-gray-700/50 p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-white/0 dark:from-white/5 dark:to-white/0 pointer-events-none" />
            <div className="relative flex items-start justify-between">
              <div
                className={cn(
                  'w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 shadow-sm',
                  stat.iconBg
                )}
              >
                <Icon className={cn('w-6 h-6', stat.iconColor)} />
              </div>
              {stat.trend && (
                <span
                  className={cn(
                    'inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full',
                    stat.trendUp
                      ? 'text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/30'
                      : 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30'
                  )}
                >
                  {stat.trendUp && <TrendingUp className="w-3 h-3" />}
                  {stat.trend}
                </span>
              )}
            </div>
            <div className="relative mt-4">
              <p className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                {stat.value}
              </p>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mt-1">
                {stat.label}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

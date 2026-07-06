'use client';

import {
  FileText,
  Edit,
  Download,
  Upload,
  Trash2,
  Plus,
  CheckCircle,
  AlertTriangle,
  Info,
  Zap,
} from 'lucide-react';
import { cn, formatRelativeTime } from '@/lib/utils';
import type { ActivityItem } from '@/lib/types';

interface ActivityFeedProps {
  activities: ActivityItem[];
}

const iconMap: Record<string, React.ElementType> = {
  create: Plus,
  edit: Edit,
  download: Download,
  upload: Upload,
  delete: Trash2,
  generate: Zap,
  finalize: CheckCircle,
  review: FileText,
  warning: AlertTriangle,
  info: Info,
};

const iconColorMap: Record<string, string> = {
  create: 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400',
  edit: 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400',
  download: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400',
  upload: 'bg-violet-100 dark:bg-violet-900/40 text-violet-600 dark:text-violet-400',
  delete: 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400',
  generate: 'bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400',
  finalize: 'bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400',
  review: 'bg-sky-100 dark:bg-sky-900/40 text-sky-600 dark:text-sky-400',
  warning: 'bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400',
  info: 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400',
};

export default function ActivityFeed({ activities }: ActivityFeedProps) {
  const displayActivities = activities.slice(0, 20);

  if (displayActivities.length === 0) {
    return (
      <div className="bg-white/60 dark:bg-black/40 backdrop-blur-xl rounded-2xl border border-white/20 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] p-12 text-center">
        <Info className="w-10 h-10 mx-auto text-gray-300 dark:text-gray-600" />
        <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
          No activity yet
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white/60 dark:bg-black/40 backdrop-blur-xl rounded-2xl border border-white/20 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)]">
      <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
          Recent Activity
        </h3>
      </div>
      <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
        {displayActivities.map((activity, index) => {
          const iconType = activity.icon || activity.type || 'info';
          const Icon = iconMap[iconType] || Info;
          const colorClasses = iconColorMap[iconType] || iconColorMap.info;

          return (
            <div
              key={activity.id}
              className="flex items-start gap-3 px-5 py-3.5 animate-in slide-in-from-left-3 duration-300"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5',
                  colorClasses
                )}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  {activity.description}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                  {formatRelativeTime(activity.timestamp)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

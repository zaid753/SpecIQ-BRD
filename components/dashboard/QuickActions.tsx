'use client';

import { useRouter } from 'next/navigation';
import { Plus, Upload, Plug } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuickActionsProps {
  onUploadClick: () => void;
}

interface ActionCard {
  title: string;
  subtitle: string;
  icon: React.ElementType;
  className: string;
  iconClassName: string;
  onClick: () => void;
}

export default function QuickActions({ onUploadClick }: QuickActionsProps) {
  const router = useRouter();

  const actions: ActionCard[] = [
    {
      title: 'New BRD',
      subtitle: 'Start a new document from scratch',
      icon: Plus,
      className:
        'bg-gradient-to-br from-indigo-600 to-violet-600 text-white hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-500/30 border border-indigo-400/30',
      iconClassName: 'bg-white/20',
      onClick: () => router.push('/workspace'),
    },
    {
      title: 'Upload Files',
      subtitle: 'Import documents and data',
      icon: Upload,
      className:
        'bg-white/60 dark:bg-gray-900/60 backdrop-blur-xl border border-white/20 dark:border-gray-700/50 hover:bg-white/80 dark:hover:bg-gray-800/80 hover:border-blue-300 dark:hover:border-blue-700',
      iconClassName: 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400',
      onClick: onUploadClick,
    },
    {
      title: 'Connect Source',
      subtitle: 'Link Gmail, Slack, or tools',
      icon: Plug,
      className:
        'bg-white/60 dark:bg-gray-900/60 backdrop-blur-xl border border-white/20 dark:border-gray-700/50 hover:bg-white/80 dark:hover:bg-gray-800/80 hover:border-emerald-300 dark:hover:border-emerald-700',
      iconClassName:
        'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400',
      onClick: () => router.push('/integrations'),
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {actions.map((action) => {
        const Icon = action.icon;
        return (
          <button
            key={action.title}
            onClick={action.onClick}
            className={cn(
              'group relative flex items-start gap-4 p-5 rounded-2xl cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-xl text-left overflow-hidden',
              action.className
            )}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-white/0 dark:from-white/5 dark:to-white/0 pointer-events-none" />
            <div
              className={cn(
                'w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 relative z-10 shadow-sm',
                action.iconClassName
              )}
            >
              <Icon className="w-6 h-6" />
            </div>
            <div className="relative z-10 pt-1">
              <h3 className="text-base font-bold">{action.title}</h3>
              <p className="text-sm mt-0.5 opacity-80">{action.subtitle}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

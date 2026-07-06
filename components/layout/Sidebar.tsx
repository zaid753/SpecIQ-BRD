'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Plus,
  Files,
  Plug,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut
} from 'lucide-react';
import { useAuthContext } from '@/lib/auth-context';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  isPrimary?: boolean;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'New BRD', href: '/workspace', icon: Plus, isPrimary: true },
  { label: 'My BRDs', href: '/brds', icon: Files },
  { label: 'Integrations', href: '/integrations', icon: Plug },
  { label: 'Settings', href: '/settings', icon: Settings },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [imgError, setImgError] = useState(false);
  const pathname = usePathname();
  const { user, signOut } = useAuthContext();

  return (
    <aside
      className={cn(
        'group/sidebar flex flex-col h-screen bg-white/70 dark:bg-gray-950/40 backdrop-blur-2xl border-r border-gray-200/50 dark:border-white/[0.05] transition-all duration-500 ease-in-out relative shadow-2xl z-20',
        collapsed ? 'w-20' : 'w-72'
      )}
    >
      {/* Decorative gradients */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-5%] left-[-10%] w-[150%] h-[20%] bg-indigo-500/10 blur-[100px] rounded-full dark:bg-indigo-500/5" />
        <div className="absolute bottom-[-5%] right-[-10%] w-[150%] h-[20%] bg-violet-500/10 blur-[100px] rounded-full dark:bg-violet-500/5" />
      </div>

      {/* Logo area */}
      <div className="flex items-center h-20 px-6 border-b border-gray-200/50 dark:border-white/[0.05]">
        <Link href="/" className="flex items-center gap-4 min-w-0 transition-transform duration-300 hover:scale-[1.02]">
          <img 
            src="/logo.png" 
            alt="SpecIQ Logo" 
            className="w-10 h-10 flex-shrink-0 object-contain drop-shadow-md"
          />
          {!collapsed && (
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 whitespace-nowrap tracking-tight">
              SpecIQ
            </span>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto scrollbar-hide">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          const Icon = item.icon;

          if (item.isPrimary) {
            return (
              <div key={item.href} className={cn("pb-4", collapsed ? "px-1" : "")}>
                <Link
                  href={item.href}
                  className={cn(
                    'group relative flex items-center gap-3 rounded-2xl transition-all duration-500 ease-out overflow-hidden',
                    collapsed ? 'justify-center p-3' : 'px-4 py-3.5',
                    'bg-gradient-to-r from-indigo-500 via-purple-500 to-violet-600 text-white hover:shadow-[0_0_2rem_-0.5rem_#6366f1] hover:scale-[1.02]'
                  )}
                  title={collapsed ? item.label : undefined}
                >
                  <div className="absolute inset-0 bg-white/20 dark:bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <Icon className="w-5 h-5 flex-shrink-0 relative z-10" />
                  {!collapsed && (
                    <span className="text-sm font-semibold tracking-wide relative z-10">{item.label}</span>
                  )}
                </Link>
              </div>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'group relative flex items-center gap-4 rounded-xl transition-all duration-300 ease-out',
                collapsed ? 'justify-center p-3' : 'px-4 py-3',
                isActive
                  ? 'text-indigo-600 dark:text-indigo-300 font-medium'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              )}
              title={collapsed ? item.label : undefined}
            >
              {/* Active Indicator Background */}
              {isActive && (
                <div className="absolute inset-0 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl -z-10" />
              )}
              {/* Active Left Border Glow */}
              {isActive && !collapsed && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-1/2 bg-indigo-500 rounded-r-full shadow-[0_0_10px_rgba(99,102,241,0.8)]" />
              )}

              <Icon className={cn(
                'w-5 h-5 flex-shrink-0 transition-transform duration-300',
                isActive ? 'scale-110' : 'group-hover:scale-110',
                isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300'
              )} />
              {!collapsed && (
                <span className="text-sm transition-colors">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User Section */}
      {user && (
        <div className="mt-auto p-4 border-t border-gray-200/50 dark:border-white/[0.05] bg-gradient-to-b from-transparent to-gray-50/50 dark:to-black/20">
          <Link
            href="/profile"
            className={cn(
              'group/user relative flex w-full items-center gap-3 rounded-2xl p-2 transition-all duration-300 hover:bg-gray-100/80 dark:hover:bg-white/5 cursor-pointer',
              collapsed && 'justify-center'
            )}
          >
            {user.photoURL && !imgError ? (
              <img
                src={user.photoURL}
                alt={user.displayName}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-10 h-10 rounded-xl object-cover shadow-sm flex-shrink-0 ring-2 ring-transparent group-hover/user:ring-indigo-500/50 transition-all"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 dark:from-gray-700 dark:to-gray-800 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0 shadow-inner ring-2 ring-transparent group-hover/user:ring-indigo-500/50 transition-all">
                {user.displayName?.charAt(0)?.toUpperCase() || 'U'}
              </div>
            )}
            
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                  {user.displayName}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                  {user.email}
                </p>
              </div>
            )}

            {/* Logout Button (Hidden until hover) */}
            {!collapsed && (
              <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); signOut(); }}
                className="opacity-0 group-hover/user:opacity-100 -translate-x-2 group-hover/user:translate-x-0 transition-all duration-300 p-2 text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}

            {/* Collapsed Logout */}
            {collapsed && (
               <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); signOut(); }}
                className="absolute inset-0 flex items-center justify-center bg-gray-900/90 text-rose-400 opacity-0 group-hover/user:opacity-100 transition-opacity rounded-xl"
                title="Sign Out"
               >
                 <LogOut className="w-5 h-5" />
               </button>
            )}
          </Link>
        </div>
      )}

      {/* Collapse Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-4 top-10 w-8 h-8 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 shadow-[0_0_15px_rgba(0,0,0,0.1)] dark:shadow-[0_0_15px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(99,102,241,0.2)] transition-all hover:scale-110 duration-300 z-10"
      >
        {collapsed ? (
          <ChevronRight className="w-4 h-4" />
        ) : (
          <ChevronLeft className="w-4 h-4" />
        )}
      </button>
    </aside>
  );
}

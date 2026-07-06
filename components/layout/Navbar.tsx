'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import Link from 'next/link';
import {
  ArrowLeft,
  Home,
  Bell,
  ChevronRight,
  LogOut,
  Settings,
  User,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuthContext } from '@/lib/auth-context';
import { cn } from '@/lib/utils';

interface NavbarProps {
  showBack?: boolean;
  showBreadcrumb?: boolean;
  breadcrumbs?: { label: string; href: string }[];
}

export default function Navbar({
  showBack = false,
  showBreadcrumb = false,
  breadcrumbs = [],
}: NavbarProps) {
  const { user, signOut } = useAuthContext();
  const router = useRouter();
  const [showDropdown, setShowDropdown] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [notificationCount] = useState(3);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    setShowDropdown(false);
    await signOut();
    router.push('/');
  };

  return (
    <nav className="sticky top-0 z-50 px-4 pt-4 pb-2">
      <div className="mx-auto max-w-screen-2xl rounded-2xl border border-white/20 dark:border-white/10 bg-white/60 dark:bg-black/40 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] transition-all">
        <div className="flex items-center justify-between h-16 px-4 md:px-6">
          {/* Left Side */}
        <div className="flex items-center gap-2">
          {showBack && (
            <button
              onClick={() => router.back()}
              className="p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50/80 dark:hover:bg-indigo-500/10 transition-all duration-300 transform hover:scale-110"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}

          <Link
            href="/"
            className="p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50/80 dark:hover:bg-indigo-500/10 transition-all duration-300 transform hover:scale-110"
          >
            <Home className="w-5 h-5" />
          </Link>

          {showBreadcrumb && breadcrumbs.length > 0 && (
            <div className="hidden sm:flex items-center gap-1 ml-2 text-sm">
              {breadcrumbs.map((crumb, i) => (
                <div key={crumb.href} className="flex items-center gap-1">
                  {i > 0 && (
                    <ChevronRight className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                  )}
                  {i === breadcrumbs.length - 1 ? (
                    <span className="font-medium text-gray-900 dark:text-white">
                      {crumb.label}
                    </span>
                  ) : (
                    <Link
                      href={crumb.href}
                      className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
                    >
                      {crumb.label}
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-3">
          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:text-amber-500 dark:hover:text-amber-400 hover:bg-amber-50/80 dark:hover:bg-amber-500/10 transition-all duration-300 transform hover:scale-110"
          >
            {mounted && theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>



          {/* User Dropdown */}
          {user && (
            <div ref={dropdownRef} className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-2 p-1 sm:pr-3 rounded-xl hover:bg-gray-100/80 dark:hover:bg-gray-800/80 transition-all duration-300 group"
              >
                {user.photoURL && !imgError ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'User Avatar'}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-transparent group-hover:ring-indigo-500/30 transition-all duration-300"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white text-sm font-medium shadow-sm group-hover:shadow-md transition-all duration-300">
                    {user.displayName?.charAt(0)?.toUpperCase() || (user.email ? user.email.charAt(0).toUpperCase() : 'U')}
                  </div>
                )}
                <span className="hidden sm:block text-sm font-medium text-gray-700 dark:text-gray-300">
                  {user.displayName || user.email?.split('@')[0] || 'User'}
                </span>
              </button>

              {showDropdown && (
                <div className="absolute right-0 mt-2 w-64 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-200/50 dark:border-gray-700/50 py-2 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-5 py-3 border-b border-gray-100/50 dark:border-gray-800/50">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {user.displayName}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {user.email}
                    </p>
                  </div>

                  <Link
                    href="/profile"
                    onClick={() => setShowDropdown(false)}
                    className={cn(
                      'flex items-center gap-3 px-5 py-2.5 text-sm text-gray-700 dark:text-gray-300',
                      'hover:bg-indigo-50/80 dark:hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all duration-200'
                    )}
                  >
                    <User className="w-4 h-4" />
                    Profile
                  </Link>
                  <div className="border-t border-gray-100/50 dark:border-gray-800/50 mt-1 pt-1">
                    <button
                      onClick={handleSignOut}
                      className="flex items-center gap-3 w-full px-5 py-2.5 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50/80 dark:hover:bg-rose-500/10 transition-all duration-200"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        </div>
      </div>
    </nav>
  );
}

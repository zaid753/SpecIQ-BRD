'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { AuthProvider } from '@/lib/auth-context';
import LoginModal from '@/components/auth/LoginModal';
import { ThemeProvider } from 'next-themes';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

/* ─── Toast System ─── */
interface ToastOptions {
  title?: string;
  description?: string;
  variant?: 'default' | 'destructive' | 'success';
}

interface Toast {
  id: string;
  title?: string;
  description?: string;
  variant: 'default' | 'destructive' | 'success';
}

interface ToastContextType {
  toast: (options: ToastOptions) => void;
}

const ToastContext = createContext<ToastContextType>({ toast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

function ToastIcon({ variant }: { variant: Toast['variant'] }) {
  switch (variant) {
    case 'success':
      return <CheckCircle className="h-5 w-5 text-emerald-400" />;
    case 'destructive':
      return <AlertCircle className="h-5 w-5 text-red-400" />;
    default:
      return <Info className="h-5 w-5 text-blue-400" />;
  }
}

function Toaster({ toasts, removeToast }: { toasts: Toast[]; removeToast: (id: string) => void }) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="animate-fade-in-up flex items-start gap-3 rounded-xl border border-gray-200 bg-white/95 px-4 py-3 shadow-lg backdrop-blur-xl dark:border-gray-700 dark:bg-gray-800/95 min-w-[300px]"
        >
          <div className="mt-0.5">
            <ToastIcon variant={toast.variant} />
          </div>
          <div className="flex-1">
            {toast.title && <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{toast.title}</p>}
            {toast.description && <p className="text-sm text-gray-500 dark:text-gray-400">{toast.description}</p>}
          </div>
          <button
            onClick={() => removeToast(toast.id)}
            className="text-gray-400 transition-colors hover:text-gray-600 dark:hover:text-gray-300 ml-4"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

/* ─── Providers ─── */
export default function Providers({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((options: ToastOptions) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { 
      id, 
      title: options.title, 
      description: options.description, 
      variant: options.variant || 'default' 
    }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <ToastContext.Provider value={{ toast }}>
        <AuthProvider>
          {children}
          <LoginModal />
          <Toaster toasts={toasts} removeToast={removeToast} />
        </AuthProvider>
      </ToastContext.Provider>
    </ThemeProvider>
  );
}

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthContext } from '@/lib/auth-context';
import { Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { setShowLoginModal } = useAuthContext();

  useEffect(() => {
    setShowLoginModal(true);
    router.push('/');
  }, [setShowLoginModal, router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
        <p className="text-sm text-gray-500 dark:text-gray-400">Redirecting to login…</p>
      </div>
    </div>
  );
}

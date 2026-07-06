'use client';

import { useState, useEffect } from 'react';
import { subscribeToPath } from '@/lib/firebase-helpers';

interface UseRealtimeReturn<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
}

export function useRealtime<T>(path: string): UseRealtimeReturn<T> {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!path) {
      setData(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    const unsubscribe = subscribeToPath<T>(path, (val) => {
      setData(val);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [path]);

  return { data, isLoading, error };
}

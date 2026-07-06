'use client';

import { useState, useEffect } from 'react';
import { subscribeToBRDs } from '@/lib/firebase-helpers';
import type { BRD } from '@/lib/types';

interface UseBRDsReturn {
  brds: BRD[];
  isLoading: boolean;
}

export function useBRDs(uid: string | undefined): UseBRDsReturn {
  const [brds, setBRDs] = useState<BRD[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setBRDs([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const unsubscribe = subscribeToBRDs(uid, (brdList) => {
      setBRDs(brdList);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [uid]);

  return { brds, isLoading };
}

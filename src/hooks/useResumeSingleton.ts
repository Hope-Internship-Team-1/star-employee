import { useCallback, useEffect, useState } from 'react';
import type { SingletonResource } from '../services/resume';

/** Read-only counterpart of useResumeResource for one-record modules (self_evaluation, career_plan). */
export function useResumeSingleton<T>(resource: SingletonResource<T>) {
  const [item, setItem] = useState<T | undefined>(undefined);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    let active = true;
    resource
      .get()
      .then((next) => {
        if (!active) return;
        setItem(next);
        setError(false);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [resource]);

  useEffect(() => load(), [load]);

  return {
    item,
    loading: item === undefined && !error,
    error,
    reload: load,
  };
}

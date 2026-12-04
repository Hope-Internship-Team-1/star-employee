import { useEffect, useState } from 'react';
import { RESUME_MODULE_KEYS, getResumeStatus, peekResumeStatus } from '../services/resume';
import type { ResumeStatus } from '../services/resume';
import { useSession } from './useSession';

const EMPTY_STATUS: ResumeStatus = {
  completeness: 0,
  modules: RESUME_MODULE_KEYS.map((key) => ({ key, status: 'empty' })),
};

export function useResumeStatus() {
  const session = useSession();
  const [data, setData] = useState<ResumeStatus | null>(() => peekResumeStatus() ?? null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!session) return;
    let active = true;

    getResumeStatus({ force: attempt > 0 })
      .then((next) => {
        if (!active) return;
        setData(next);
        setError(false);
      })
      .catch(() => {
        if (active) setError(true);
      });

    return () => {
      active = false;
    };
  }, [session, attempt]);

  const status = session ? data : null;

  return {
    status: status ?? EMPTY_STATUS,
    loading: session === undefined || (Boolean(session) && status === null),
    error,
    reload: () => setAttempt((n) => n + 1),
  };
}

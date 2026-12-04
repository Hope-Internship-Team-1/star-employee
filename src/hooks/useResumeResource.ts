import { useCallback, useEffect, useState } from 'react';
import type { ResumeBody, ResumeResource } from '../services/resume';

type ResumeEntry = { id: string; created_at?: string };

export function useResumeResource<T extends ResumeEntry>(resource: ResumeResource<T>) {
  const [items, setItems] = useState<T[] | null>(null);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    let active = true;
    resource
      .list()
      .then((next) => {
        if (!active) return;
        setItems(next);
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
    items,
    loading: items === null && !error,
    error,
    reload: load,
    create: (body: ResumeBody<T>) => resource.create(body).then(load),
    update: (id: string, body: ResumeBody<T>) => resource.update(id, body).then(load),
    remove: (id: string) => resource.remove(id).then(load),
  };
}

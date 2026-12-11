import { useMemo, useSyncExternalStore } from 'react';
import { getCourseStoreSnapshot, parseStoredList, subscribeCourseStore } from '../services/courses';

export interface CourseProgress {
  purchased: boolean;
  purchasedSlugs: string[];
  completed: string[];
}

export function useCourseProgress(slug?: string): CourseProgress {
  const snapshot = useSyncExternalStore(
    subscribeCourseStore,
    getCourseStoreSnapshot,
    getCourseStoreSnapshot,
  );

  return useMemo(() => {
    const separator = snapshot.indexOf('\n');
    const purchaseRaw = separator === -1 ? snapshot : snapshot.slice(0, separator);
    const completionRaw = separator === -1 ? '' : snapshot.slice(separator + 1);
    const purchasedSlugs = parseStoredList(purchaseRaw);

    return {
      purchased: Boolean(slug && purchasedSlugs.includes(slug)),
      purchasedSlugs,
      completed: parseStoredList(completionRaw),
    };
  }, [snapshot, slug]);
}

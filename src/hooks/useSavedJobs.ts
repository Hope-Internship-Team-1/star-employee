import { useEffect, useSyncExternalStore } from 'react';
import { listSavedJobs, removeSavedJob, saveJob } from '../services/savedJobs';
import type { SavedJob } from '../services/savedJobs';
import { useSession } from './useSession';

interface SavedJobsSnapshot {
  items: SavedJob[] | null;
  savedIds: ReadonlySet<string>;
  error: boolean;
}

const EMPTY_IDS: ReadonlySet<string> = new Set();

let snapshot: SavedJobsSnapshot = {
  items: null,
  savedIds: EMPTY_IDS,
  error: false,
};

let inflight: Promise<SavedJob[]> | null = null;
let loadedForUser: string | null = null;
const listeners = new Set<() => void>();

function emit(next: SavedJobsSnapshot) {
  snapshot = next;
  listeners.forEach((listener) => listener());
}

function setItems(items: SavedJob[]) {
  emit({
    items,
    savedIds: new Set(items.map((job) => job.id)),
    error: false,
  });
}

function resetStore() {
  inflight = null;
  loadedForUser = null;
  if (snapshot.items !== null || snapshot.error || snapshot.savedIds.size > 0) {
    emit({ items: null, savedIds: EMPTY_IDS, error: false });
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): SavedJobsSnapshot {
  return snapshot;
}

function load(userKey: string, force = false): Promise<SavedJob[]> {
  if (!force && loadedForUser === userKey && snapshot.items !== null) {
    return Promise.resolve(snapshot.items);
  }
  if (!force && inflight && loadedForUser === userKey) {
    return inflight;
  }

  loadedForUser = userKey;
  const request = listSavedJobs().then(
    (items) => {
      if (loadedForUser === userKey) {
        setItems(items);
      }
      inflight = null;
      return items;
    },
    (error: unknown) => {
      if (loadedForUser === userKey) {
        emit({ items: snapshot.items, savedIds: snapshot.savedIds, error: true });
      }
      inflight = null;
      throw error;
    },
  );

  inflight = request;
  return request;
}

export function clearSavedJobsStore(): void {
  resetStore();
}

export function useSavedJobs() {
  const session = useSession();
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const userKey = session ? String(session.id ?? session.email ?? 'user') : null;

  useEffect(() => {
    if (session === undefined) return;
    if (!userKey) {
      resetStore();
      return;
    }

    load(userKey).catch(() => {
      // Error state is stored in the snapshot for pages that render it.
    });
  }, [session, userKey]);

  async function save(jobId: string): Promise<void> {
    if (!userKey) return;
    const nextIds = new Set(snapshot.savedIds);
    nextIds.add(jobId);
    emit({ items: snapshot.items, savedIds: nextIds, error: false });

    try {
      await saveJob(jobId);
      await load(userKey, true);
    } catch (error) {
      await load(userKey, true).catch(() => undefined);
      throw error;
    }
  }

  async function remove(jobId: string): Promise<void> {
    if (!userKey) return;
    const prevItems = snapshot.items;
    const nextIds = new Set(snapshot.savedIds);
    nextIds.delete(jobId);
    emit({
      items: prevItems ? prevItems.filter((item) => item.id !== jobId) : null,
      savedIds: nextIds,
      error: false,
    });

    try {
      await removeSavedJob(jobId);
    } catch (error) {
      await load(userKey, true).catch(() => undefined);
      throw error;
    }
  }

  async function toggle(jobId: string): Promise<void> {
    if (snapshot.savedIds.has(jobId)) {
      await remove(jobId);
    } else {
      await save(jobId);
    }
  }

  function reload(): void {
    if (!userKey) return;
    emit({ items: null, savedIds: snapshot.savedIds, error: false });
    load(userKey, true).catch(() => undefined);
  }

  return {
    items: userKey ? state.items : [],
    savedIds: userKey ? state.savedIds : EMPTY_IDS,
    loading: session === undefined || (Boolean(userKey) && state.items === null && !state.error),
    error: Boolean(userKey) && state.error,
    isSaved: (jobId: string) => Boolean(userKey) && state.savedIds.has(jobId),
    save,
    remove,
    toggle,
    reload,
  };
}

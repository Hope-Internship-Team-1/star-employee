const STORAGE_PREFIX = 'star.reviewedInterviews.';

function storageKey(userKey: string): string {
  return `${STORAGE_PREFIX}${userKey}`;
}

export function reviewKeyFor(company: string, position: string): string {
  return `${company.trim().toLowerCase()}::${position.trim().toLowerCase()}`;
}

function getStorage(): Storage | null {
  try {
    return typeof globalThis !== 'undefined' && 'localStorage' in globalThis
      ? globalThis.localStorage
      : null;
  } catch {
    return null;
  }
}

export function readReviewedKeys(userKey: string | null): Set<string> {
  if (!userKey) return new Set();
  const storage = getStorage();
  if (!storage) return new Set();
  try {
    const raw = storage.getItem(storageKey(userKey));
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((item): item is string => typeof item === 'string'));
  } catch {
    return new Set();
  }
}

export function markReviewedKey(userKey: string | null, key: string): Set<string> {
  const next = readReviewedKeys(userKey);
  if (!userKey || !key) return next;
  next.add(key);
  const storage = getStorage();
  if (!storage) return next;
  try {
    storage.setItem(storageKey(userKey), JSON.stringify([...next]));
  } catch {
    // Ignore storage quota / private mode failures; in-memory state still guards this session.
  }
  return next;
}

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { markReviewedKey, readReviewedKeys, reviewKeyFor } from '../lib/reviewedInterviews';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return [...store.keys()][index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

beforeEach(() => {
  vi.stubGlobal('localStorage', createMemoryStorage());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('reviewedInterviews helper', () => {
  it('normalizes company and position keys case-insensitively', () => {
    expect(reviewKeyFor('  PT Telkom Indonesia ', ' Frontend Engineer ')).toBe(
      'pt telkom indonesia::frontend engineer',
    );
  });

  it('persists and reads reviewed keys scoped per user', () => {
    const key = reviewKeyFor('Nusantara Pay', 'Frontend Engineer');
    expect(readReviewedKeys('user-1').has(key)).toBe(false);

    const updated = markReviewedKey('user-1', key);
    expect(updated.has(key)).toBe(true);
    expect(readReviewedKeys('user-1').has(key)).toBe(true);
    expect(readReviewedKeys('user-2').has(key)).toBe(false);
    expect(readReviewedKeys(null).size).toBe(0);
  });
});

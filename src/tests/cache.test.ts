import { afterEach, describe, expect, test, vi } from 'vitest';
import { cachedFetch, getCached, invalidateCache, setCached } from '../services/cache';

afterEach(() => {
  invalidateCache();
});

describe('cache', () => {
  test('returns cached value without re-invoking fetcher', async () => {
    const fetcher = vi.fn().mockResolvedValue({ count: 3 });

    const first = await cachedFetch('public:jobs', fetcher);
    const second = await cachedFetch('public:jobs', fetcher);

    expect(first).toEqual({ count: 3 });
    expect(second).toBe(first);
    expect(getCached('public:jobs')).toBe(first);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  test('deduplicates concurrent in-flight requests for the same key', async () => {
    let resolve!: (value: string) => void;
    const fetcher = vi.fn(
      () =>
        new Promise<string>((r) => {
          resolve = r;
        }),
    );

    const p1 = cachedFetch('user:resume:status', fetcher);
    const p2 = cachedFetch('user:resume:status', fetcher);
    resolve('ok');

    expect(await Promise.all([p1, p2])).toEqual(['ok', 'ok']);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  test('bypasses cache when force is true and updates stored value', async () => {
    setCached('user:resume:status', { completeness: 50 });
    const fetcher = vi.fn().mockResolvedValue({ completeness: 80 });

    const next = await cachedFetch('user:resume:status', fetcher, { force: true });

    expect(next).toEqual({ completeness: 80 });
    expect(getCached('user:resume:status')).toEqual({ completeness: 80 });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  test('does not cache rejected promises so retries run again', async () => {
    const fetcher = vi
      .fn()
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce('recovered');

    await expect(cachedFetch('public:companies', fetcher)).rejects.toThrow('network');
    expect(getCached('public:companies')).toBeUndefined();

    expect(await cachedFetch('public:companies', fetcher)).toBe('recovered');
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  test('invalidates only matching prefixes or clears everything', () => {
    setCached('user:resume:status', 1);
    setCached('user:jobs:recommendations:3', 2);
    setCached('public:jobs:', 3);

    invalidateCache('user:');

    expect(getCached('user:resume:status')).toBeUndefined();
    expect(getCached('user:jobs:recommendations:3')).toBeUndefined();
    expect(getCached('public:jobs:')).toBe(3);

    invalidateCache();
    expect(getCached('public:jobs:')).toBeUndefined();
  });
});

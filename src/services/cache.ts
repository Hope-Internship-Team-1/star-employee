const store = new Map<string, unknown>();
const inflight = new Map<string, Promise<unknown>>();

export function getCached<T>(key: string): T | undefined {
  return store.has(key) ? (store.get(key) as T) : undefined;
}

export function setCached<T>(key: string, value: T): T {
  store.set(key, value);
  return value;
}

export function cachedFetch<T>(
  key: string,
  fetcher: () => Promise<T>,
  options?: { force?: boolean },
): Promise<T> {
  if (!options?.force && store.has(key)) {
    return Promise.resolve(store.get(key) as T);
  }

  if (!options?.force) {
    const existing = inflight.get(key) as Promise<T> | undefined;
    if (existing) return existing;
  }

  const request = fetcher().then(
    (value) => {
      store.set(key, value);
      inflight.delete(key);
      return value;
    },
    (error: unknown) => {
      inflight.delete(key);
      throw error;
    },
  );

  inflight.set(key, request);
  return request;
}

export function invalidateCache(prefix?: string): void {
  if (!prefix) {
    store.clear();
    inflight.clear();
    return;
  }

  for (const key of store.keys()) {
    if (key.startsWith(prefix)) store.delete(key);
  }
  for (const key of inflight.keys()) {
    if (key.startsWith(prefix)) inflight.delete(key);
  }
}

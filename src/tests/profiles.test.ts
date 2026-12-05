import { afterEach, describe, expect, test, vi } from 'vitest';
import {
  checkHandleAvailability,
  getPublicProfile,
  isHandleFormatValid,
  normalizeHandle,
  updateProfileSettings,
} from '../services/profiles';
import { clearSession, getSessionSnapshot } from '../services/session';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  clearSession();
});

function mockFetch(payload: unknown, status = 200) {
  const fetch = vi
    .fn()
    .mockImplementation(() => Promise.resolve(Response.json(payload, { status })));
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

describe('handle helpers', () => {
  test('normalizeHandle trims, lowercases, and strips whitespace', () => {
    expect(normalizeHandle('  Xeyla Vithra  ')).toBe('xeylavithra');
    expect(normalizeHandle('Xeyla-Dev')).toBe('xeyla-dev');
  });

  test('isHandleFormatValid enforces length, characters, and edges', () => {
    expect(isHandleFormatValid('xeyla-vithra')).toBe(true);
    expect(isHandleFormatValid('dev_01')).toBe(true);
    expect(isHandleFormatValid('ab')).toBe(false);
    expect(isHandleFormatValid('-leading')).toBe(false);
    expect(isHandleFormatValid('trailing-')).toBe(false);
    expect(isHandleFormatValid('double--dash')).toBe(false);
    expect(isHandleFormatValid('a'.repeat(31))).toBe(false);
  });
});

describe('public profile API', () => {
  test('getPublicProfile requests normalized handle path', async () => {
    const fetch = mockFetch({ is_owner: false, is_public: true, profile: {}, modules: {} });

    await getPublicProfile('  Xeyla-Dev ');

    expect(fetch).toHaveBeenCalledTimes(1);
    expect(String(fetch.mock.calls[0][0])).toContain('/profiles/xeyla-dev');
  });

  test('checkHandleAvailability encodes the normalized handle query', async () => {
    const fetch = mockFetch({ available: false, reason: 'reserved' });

    const result = await checkHandleAvailability('Jobs');

    expect(result).toEqual({ available: false, reason: 'reserved' });
    expect(String(fetch.mock.calls[0][0])).toContain('/users/handle-availability?handle=jobs');
  });

  test('updateProfileSettings sends only provided fields and updates session', async () => {
    const updatedUser = {
      id: 'u1',
      email: 'a@b.c',
      handle: 'new-handle',
      is_public: true,
    };
    const fetch = mockFetch({ handle: 'new-handle', is_public: true, user: updatedUser });

    const res = await updateProfileSettings({ handle: ' New-Handle ', is_public: true });

    expect(res.handle).toBe('new-handle');
    expect(JSON.parse((fetch.mock.calls[0][1] as RequestInit).body as string)).toEqual({
      handle: 'new-handle',
      is_public: true,
    });
    expect(getSessionSnapshot()).toEqual(updatedUser);
  });
});

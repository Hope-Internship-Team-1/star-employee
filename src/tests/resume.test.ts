import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { invalidateCache } from '../services/cache';
import {
  careerPlan,
  educations,
  getResumeStatus,
  getResumeVersions,
  restoreResumeVersion,
  selfEvaluation,
  workHistories,
} from '../services/resume';

beforeEach(() => vi.stubEnv('VITE_API_BASE_URL', 'https://api.test'));

afterEach(() => {
  invalidateCache();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

function mockFetch(makeResponse: () => Response) {
  const fetch = vi.fn().mockImplementation(() => Promise.resolve(makeResponse()));
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

describe('getResumeStatus', () => {
  test('reads the completeness endpoint', async () => {
    const fetch = mockFetch(() => Response.json({ completeness: 8, modules: [] }));

    await getResumeStatus();

    expect(fetch.mock.calls[0][0]).toBe('https://api.test/users/me/resume/status');
  });
});

describe('list resources', () => {
  test('lists from the module path', async () => {
    const fetch = mockFetch(() => Response.json([]));

    await educations.list();

    expect(fetch.mock.calls[0][0]).toBe('https://api.test/users/me/educations');
  });

  test('creates with POST and a JSON body', async () => {
    const fetch = mockFetch(() => Response.json({ id: 'edu_1' }));

    await workHistories.create({ company_name: 'Acme' });

    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe('https://api.test/users/me/work-histories');
    expect((init as RequestInit).method).toBe('POST');
    expect((init as RequestInit).body).toBe(JSON.stringify({ company_name: 'Acme' }));
  });

  test('updates with PATCH and encodes the id', async () => {
    const fetch = mockFetch(() => Response.json({ id: 'a b' }));

    await educations.update('a b', { school: 'UI' });

    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe('https://api.test/users/me/educations/a%20b');
    expect((init as RequestInit).method).toBe('PATCH');
  });

  test('deletes and tolerates a 204 response', async () => {
    const fetch = mockFetch(() => new Response(null, { status: 204 }));

    await expect(educations.remove('edu_1')).resolves.toBeUndefined();
    expect(fetch.mock.calls[0][0]).toBe('https://api.test/users/me/educations/edu_1');
    expect((fetch.mock.calls[0][1] as RequestInit).method).toBe('DELETE');
  });
});

describe('singletons', () => {
  test('gets self evaluation', async () => {
    const fetch = mockFetch(() => Response.json({ summary: '' }));

    await selfEvaluation.get();

    expect(fetch.mock.calls[0][0]).toBe('https://api.test/users/me/self-evaluation');
  });

  test('saves self evaluation with PUT', async () => {
    const fetch = mockFetch(() => Response.json({}));

    await selfEvaluation.save({ strengths: 'Focus' });

    expect(fetch.mock.calls[0][0]).toBe('https://api.test/users/me/self-evaluation');
    expect((fetch.mock.calls[0][1] as RequestInit).method).toBe('PUT');
  });

  test('saves career plan with PUT', async () => {
    const fetch = mockFetch(() => Response.json({}));

    await careerPlan.save({ target_role: 'Backend' });

    expect(fetch.mock.calls[0][0]).toBe('https://api.test/users/me/career-plan');
    expect((fetch.mock.calls[0][1] as RequestInit).method).toBe('PUT');
  });
});

describe('versions', () => {
  test('reads the version history', async () => {
    const fetch = mockFetch(() => Response.json([]));

    await getResumeVersions();

    expect(fetch.mock.calls[0][0]).toBe('https://api.test/users/me/resume/versions');
  });

  test('restores a version with POST, encodes id, and invalidates resume caches', async () => {
    const restored = {
      id: 'ver_2',
      version: 2,
      change: 'Restored to v1',
      restorable: true,
      updated_at: '2026-01-02T00:00:00Z',
    };
    const fetch = mockFetch(() => Response.json(restored));

    await getResumeVersions();
    const result = await restoreResumeVersion('ver 1');
    await getResumeVersions();

    expect(result).toEqual(restored);
    const [url, init] = fetch.mock.calls[1];
    expect(url).toBe('https://api.test/users/me/resume/versions/ver%201/restore');
    expect((init as RequestInit).method).toBe('POST');
    expect(fetch).toHaveBeenCalledTimes(3);
  });
});

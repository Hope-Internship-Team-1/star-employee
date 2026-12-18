import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { applyToJob, getAppliedApplication } from '../services/applications';
import { invalidateCache } from '../services/cache';
import { ApiError } from '../services/client';

beforeEach(() => {
  invalidateCache('');
  vi.stubEnv('VITE_API_BASE_URL', 'https://api.test');
});

afterEach(() => {
  invalidateCache('');
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

function mockFetch(makeResponse: () => Response) {
  const fetch = vi.fn().mockImplementation(() => Promise.resolve(makeResponse()));
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

test('posts optional fields and omits empty ones', async () => {
  const fetch = mockFetch(() => Response.json({ id: 'app_1', status: 'delivered' }));

  await applyToJob('job_001', {
    attachment_url: 'https://cdn.example.com/portfolio.pdf',
    message: '  I have two years of Go experience.  ',
    resume_version_id: '8049f6a7-9fc1-43bb-b285-c3e5c144c6de',
  });

  expect(fetch).toHaveBeenCalledWith(
    'https://api.test/jobs/job_001/applications',
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({
        attachment_url: 'https://cdn.example.com/portfolio.pdf',
        message: 'I have two years of Go experience.',
        resume_version_id: '8049f6a7-9fc1-43bb-b285-c3e5c144c6de',
      }),
    }),
  );

  fetch.mockClear();
  await applyToJob('job_001', { message: '   ' });
  expect(fetch).toHaveBeenCalledWith(
    'https://api.test/jobs/job_001/applications',
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({}),
    }),
  );
});

test('propagates 422 resume_incomplete and 409 already_applied codes', async () => {
  mockFetch(() =>
    Response.json({ code: 'resume_incomplete', error: 'Completeness below 70' }, { status: 422 }),
  );
  await expect(applyToJob('job_001', {})).rejects.toMatchObject({
    status: 422,
    code: 'resume_incomplete',
  });

  mockFetch(() =>
    Response.json({ code: 'already_applied', error: 'Already applied' }, { status: 409 }),
  );
  await expect(applyToJob('job_001', {})).rejects.toBeInstanceOf(ApiError);
});

test('getAppliedApplication finds applied job from progress messages and invalidates after apply', async () => {
  let count = 0;
  mockFetch(() => {
    count += 1;
    if (count === 1) {
      return Response.json({
        tab: 'progress',
        items: [{ id: 'app_1', job_id: 'job_001', applied_at: '2026-11-24T00:00:00Z' }],
        counts: { progress: 1, interviews: 0, system: 0 },
      });
    }
    if (count === 2) {
      return Response.json({ id: 'app_2', job_id: 'job_002', status: 'delivered' });
    }
    return Response.json({
      tab: 'progress',
      items: [
        { id: 'app_1', job_id: 'job_001', applied_at: '2026-11-24T00:00:00Z' },
        { id: 'app_2', job_id: 'job_002', applied_at: '2026-12-10T00:00:00Z' },
      ],
      counts: { progress: 2, interviews: 0, system: 0 },
    });
  });

  expect(await getAppliedApplication('job_001')).toMatchObject({ job_id: 'job_001' });
  expect(await getAppliedApplication('job_002')).toBeUndefined();
  await applyToJob('job_002', {});
  expect(await getAppliedApplication('job_002')).toMatchObject({ job_id: 'job_002' });
});

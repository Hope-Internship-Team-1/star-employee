import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { applyToJob } from '../services/applications';
import { ApiError } from '../services/client';

beforeEach(() => vi.stubEnv('VITE_API_BASE_URL', 'https://api.test'));

afterEach(() => {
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

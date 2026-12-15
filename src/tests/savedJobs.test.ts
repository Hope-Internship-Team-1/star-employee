import { afterEach, describe, expect, it, vi } from 'vitest';
import { listSavedJobs, paginateSavedJobs, removeSavedJob, saveJob } from '../services/savedJobs';
import type { SavedJob } from '../services/savedJobs';

afterEach(() => {
  vi.restoreAllMocks();
});

function makeSavedJob(index: number): SavedJob {
  return {
    id: `job-${index}`,
    title: { en: `Role ${index}`, id: `Posisi ${index}` },
    type: 'full-time',
    site: 'hybrid',
    position: 'entry',
    city: 'Jakarta',
    salaryMin: 8_000_000,
    salaryMax: 12_000_000,
    postedAt: '2026-12-10T00:00:00Z',
    savedAt: '2026-12-15T00:00:00Z',
    company: { id: `c-${index}`, name: `Company ${index}`, initials: 'CO', logoUrl: null },
  };
}

describe('savedJobs service', () => {
  it('lists, saves, and removes saved jobs via the /saved-jobs endpoints', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify([makeSavedJob(1)]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ job_id: 'job-2', saved: true, saved_at: '2026-12-15T01:00:00Z' }),
          { status: 201, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(new Response(null, { status: 204 }));

    const listed = await listSavedJobs();
    expect(listed).toHaveLength(1);
    expect(String(fetchMock.mock.calls[0][0])).toContain('/saved-jobs');

    const saved = await saveJob('job-2');
    expect(saved.saved).toBe(true);
    expect(fetchMock.mock.calls[1][1]?.method).toBe('POST');
    expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toEqual({ job_id: 'job-2' });

    await removeSavedJob('job-2');
    expect(String(fetchMock.mock.calls[2][0])).toContain('/saved-jobs/job-2');
    expect(fetchMock.mock.calls[2][1]?.method).toBe('DELETE');
  });

  it('paginates saved jobs 5 per page and clamps out-of-range pages', () => {
    const seven = Array.from({ length: 7 }, (_, i) => makeSavedJob(i + 1));

    const page1 = paginateSavedJobs(seven, 1);
    expect(page1.items.map((j) => j.id)).toEqual(['job-1', 'job-2', 'job-3', 'job-4', 'job-5']);
    expect(page1.totalPages).toBe(2);
    expect(page1.from).toBe(1);
    expect(page1.to).toBe(5);

    const page2 = paginateSavedJobs(seven, 2);
    expect(page2.items.map((j) => j.id)).toEqual(['job-6', 'job-7']);
    expect(page2.from).toBe(6);
    expect(page2.to).toBe(7);

    const clamped = paginateSavedJobs(seven, 5);
    expect(clamped.page).toBe(2);

    const empty = paginateSavedJobs([], 2);
    expect(empty.page).toBe(1);
    expect(empty.totalPages).toBe(1);
    expect(empty.from).toBe(0);
    expect(empty.to).toBe(0);
  });
});

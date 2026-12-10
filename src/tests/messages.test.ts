import { afterEach, describe, expect, it, vi } from 'vitest';
import { invalidateCache } from '../services/cache';
import {
  filterInterviewItems,
  filterProgressItems,
  filterSystemItems,
  getMessages,
} from '../services/messages';
import type {
  InterviewMessageItem,
  ProgressMessageItem,
  SystemMessageItem,
} from '../services/messages';

afterEach(() => {
  vi.restoreAllMocks();
  invalidateCache();
});

const progressItems: ProgressMessageItem[] = [
  {
    id: '1',
    job_id: 'job-1',
    job_title: { en: 'Frontend Engineer', id: 'Insinyur Frontend' },
    company_name: 'Nusantara Pay',
    applied_at: '2026-11-29T10:00:00Z',
    state: 'interview_invited',
  },
  {
    id: '2',
    job_id: 'job-2',
    job_title: { en: 'Backend Intern', id: 'Magang Backend' },
    company_name: 'KopiCloud',
    applied_at: '2026-11-21T08:00:00Z',
    state: 'delivered',
  },
];

const interviewItems: InterviewMessageItem[] = [
  {
    id: 'i-1',
    job_id: 'job-1',
    company_name: 'Nusantara Pay',
    position: { en: 'Frontend Engineer', id: 'Insinyur Frontend' },
    scheduled_at: '2026-12-04T07:00:00Z',
    format: 'online',
    state: 'interview_invited',
  },
  {
    id: 'i-2',
    job_id: 'job-3',
    company_name: 'Bumi Satu Data',
    position: { en: 'Data Analyst', id: 'Analis Data' },
    scheduled_at: '2026-12-08T03:00:00Z',
    format: 'onsite',
    state: 'interview_invited',
  },
];

const systemItems: SystemMessageItem[] = [
  {
    id: 's-1',
    title: 'Resume updated',
    body: 'Education module saved.',
    created_at: '2026-11-29T09:00:00Z',
  },
  {
    id: 's-2',
    title: 'Account verified',
    body: 'Email verified successfully.',
    created_at: '2026-11-20T09:00:00Z',
  },
];

describe('messages service', () => {
  it('fetches the requested tab and caches by tab key', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          tab: 'progress',
          items: progressItems,
          counts: { progress: 2, interviews: 2, system: 2 },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const first = await getMessages('progress');
    const second = await getMessages('progress');

    expect(first.tab).toBe('progress');
    expect(second.counts.progress).toBe(2);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toContain('/messages?tab=progress');
  });

  it('filters and sorts progress items by state, search, and date', () => {
    const byState = filterProgressItems(progressItems, {
      search: '',
      state: 'delivered',
      sort: 'newest',
      locale: 'en',
    });
    expect(byState.map((item) => item.id)).toEqual(['2']);

    const bySearchOldest = filterProgressItems(progressItems, {
      search: 'nusantara',
      state: 'all',
      sort: 'oldest',
      locale: 'id',
    });
    expect(bySearchOldest.map((item) => item.id)).toEqual(['1']);

    const oldestFirst = filterProgressItems(progressItems, {
      search: '',
      state: 'all',
      sort: 'oldest',
      locale: 'en',
    });
    expect(oldestFirst.map((item) => item.id)).toEqual(['2', '1']);
  });

  it('filters and sorts interview items by format and search', () => {
    const onlineOnly = filterInterviewItems(interviewItems, {
      search: '',
      format: 'online',
      sort: 'newest',
      locale: 'en',
    });
    expect(onlineOnly.map((item) => item.id)).toEqual(['i-1']);

    const bySearch = filterInterviewItems(interviewItems, {
      search: 'analis',
      format: 'all',
      sort: 'newest',
      locale: 'id',
    });
    expect(bySearch.map((item) => item.id)).toEqual(['i-2']);
  });

  it('filters and sorts system items by query and date', () => {
    const matched = filterSystemItems(systemItems, { search: 'education', sort: 'newest' });
    expect(matched.map((item) => item.id)).toEqual(['s-1']);

    const oldest = filterSystemItems(systemItems, { search: '', sort: 'oldest' });
    expect(oldest.map((item) => item.id)).toEqual(['s-2', 's-1']);
  });
});

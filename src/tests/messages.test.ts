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
  {
    id: '3',
    job_id: 'job-3',
    job_title: { en: 'QA Engineer', id: 'Insinyur QA' },
    company_name: 'Garuda Logistics',
    applied_at: '2026-11-25T08:00:00Z',
    state: 'not_suitable',
  },
  {
    id: '4',
    job_id: 'job-4',
    job_title: { en: 'Data Analyst', id: 'Analis Data' },
    company_name: 'Bumi Satu Data',
    applied_at: '2026-11-28T08:00:00Z',
    state: 'not_suitable',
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
    job_id: 'job-5',
    company_name: 'KopiCloud',
    position: { en: 'React Developer', id: 'Pengembang React' },
    scheduled_at: '',
    format: 'onsite',
    state: 'pending_confirmation',
  },
  {
    id: 'i-3',
    job_id: 'job-4',
    company_name: 'Bumi Satu Data',
    position: { en: 'Data Analyst', id: 'Analis Data' },
    scheduled_at: '2026-12-08T03:00:00Z',
    format: 'onsite',
    state: 'not_suitable',
  },
  {
    id: 'i-4',
    job_id: 'job-3',
    company_name: 'Garuda Logistics',
    position: { en: 'QA Engineer', id: 'Insinyur QA' },
    scheduled_at: '',
    format: 'onsite',
    state: 'not_suitable',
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
          counts: { progress: 2, interviews: 3, system: 2 },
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

  it('keeps delivered and pre-interview not_suitable in progress items', () => {
    const interviewedJobIds = new Set(['job-4']);
    const allProgress = filterProgressItems(progressItems, {
      search: '',
      state: 'all',
      sort: 'newest',
      locale: 'en',
      interviewedJobIds,
    });
    expect(allProgress.map((item) => item.id)).toEqual(['3', '2']);

    const byState = filterProgressItems(progressItems, {
      search: '',
      state: 'delivered',
      sort: 'newest',
      locale: 'en',
      interviewedJobIds,
    });
    expect(byState.map((item) => item.id)).toEqual(['2']);

    const oldestFirst = filterProgressItems(progressItems, {
      search: '',
      state: 'all',
      sort: 'oldest',
      locale: 'en',
      interviewedJobIds,
    });
    expect(oldestFirst.map((item) => item.id)).toEqual(['2', '3']);
  });

  it('keeps pending_confirmation, interview_invited, and post-interview not_suitable in interviews', () => {
    const allInterviews = filterInterviewItems(interviewItems, {
      search: '',
      state: 'all',
      format: 'all',
      sort: 'newest',
      locale: 'en',
    });
    expect(allInterviews.map((item) => item.id)).toEqual(['i-3', 'i-1', 'i-2']);

    const pendingOnly = filterInterviewItems(interviewItems, {
      search: '',
      state: 'pending_confirmation',
      format: 'all',
      sort: 'newest',
      locale: 'en',
    });
    expect(pendingOnly.map((item) => item.id)).toEqual(['i-2']);

    const onlineOnly = filterInterviewItems(interviewItems, {
      search: '',
      state: 'all',
      format: 'online',
      sort: 'newest',
      locale: 'en',
    });
    expect(onlineOnly.map((item) => item.id)).toEqual(['i-1']);

    const bySearch = filterInterviewItems(interviewItems, {
      search: 'analis',
      state: 'not_suitable',
      format: 'all',
      sort: 'newest',
      locale: 'id',
    });
    expect(bySearch.map((item) => item.id)).toEqual(['i-3']);
  });

  it('filters and sorts system items by query and date', () => {
    const matched = filterSystemItems(systemItems, { search: 'education', sort: 'newest' });
    expect(matched.map((item) => item.id)).toEqual(['s-1']);

    const oldest = filterSystemItems(systemItems, { search: '', sort: 'oldest' });
    expect(oldest.map((item) => item.id)).toEqual(['s-2', 's-1']);
  });
});

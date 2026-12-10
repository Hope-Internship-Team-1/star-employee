import { cachedFetch } from './cache';
import { apiFetch } from './client';
import type { LocalizedText } from './types';

export type MessageTab = 'progress' | 'interviews' | 'system';

export type ApplicationState =
  'delivered' | 'pending_confirmation' | 'interview_invited' | 'not_suitable';

export type InterviewFormat = 'online' | 'onsite';

export type MessageSortOrder = 'newest' | 'oldest';

export interface ProgressMessageItem {
  id: string;
  job_id: string;
  job_title: LocalizedText;
  company_name: string;
  applied_at: string;
  state: ApplicationState;
}

export interface InterviewMessageItem {
  id: string;
  job_id: string;
  company_name: string;
  position: LocalizedText;
  scheduled_at: string;
  format: InterviewFormat;
  state: ApplicationState;
}

export interface SystemMessageItem {
  id: string;
  title: string;
  body: string;
  created_at: string;
}

export interface MessageCounts {
  progress: number;
  interviews: number;
  system: number;
}

export type MessagesFeed =
  | { tab: 'progress'; items: ProgressMessageItem[]; counts: MessageCounts }
  | { tab: 'interviews'; items: InterviewMessageItem[]; counts: MessageCounts }
  | { tab: 'system'; items: SystemMessageItem[]; counts: MessageCounts };

export function getMessages(
  tab: MessageTab = 'progress',
  options?: { force?: boolean },
): Promise<MessagesFeed> {
  return cachedFetch(
    `user:messages:${tab}`,
    () => apiFetch<MessagesFeed>(`/messages?tab=${encodeURIComponent(tab)}`),
    options,
  );
}

function toTimestamp(value: string): number {
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function sortByDate<T>(
  items: T[],
  getDate: (item: T) => string,
  order: MessageSortOrder,
): T[] {
  return [...items].sort((a, b) => {
    const diff = toTimestamp(getDate(b)) - toTimestamp(getDate(a));
    return order === 'newest' ? diff : -diff;
  });
}

export function filterProgressItems(
  items: ProgressMessageItem[],
  options: {
    search: string;
    state: ApplicationState | 'all';
    sort: MessageSortOrder;
    locale: 'en' | 'id';
  },
): ProgressMessageItem[] {
  const query = options.search.trim().toLowerCase();
  const filtered = items.filter((item) => {
    if (options.state !== 'all' && item.state !== options.state) return false;
    if (!query) return true;
    const haystack = [
      item.job_title[options.locale],
      item.job_title.en,
      item.job_title.id,
      item.company_name,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });
  return sortByDate(filtered, (item) => item.applied_at, options.sort);
}

export function filterInterviewItems(
  items: InterviewMessageItem[],
  options: {
    search: string;
    format: InterviewFormat | 'all';
    sort: MessageSortOrder;
    locale: 'en' | 'id';
  },
): InterviewMessageItem[] {
  const query = options.search.trim().toLowerCase();
  const filtered = items.filter((item) => {
    if (options.format !== 'all' && item.format !== options.format) return false;
    if (!query) return true;
    const haystack = [
      item.position[options.locale],
      item.position.en,
      item.position.id,
      item.company_name,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });
  return sortByDate(filtered, (item) => item.scheduled_at, options.sort);
}

export function filterSystemItems(
  items: SystemMessageItem[],
  options: {
    search: string;
    sort: MessageSortOrder;
  },
): SystemMessageItem[] {
  const query = options.search.trim().toLowerCase();
  const filtered = items.filter((item) => {
    if (!query) return true;
    const haystack = `${item.title} ${item.body}`.toLowerCase();
    return haystack.includes(query);
  });
  return sortByDate(filtered, (item) => item.created_at, options.sort);
}

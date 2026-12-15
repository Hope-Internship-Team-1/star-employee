import { initialsOf } from '../lib/initials';
import { cachedFetch, getCached } from './cache';
import { ApiError, apiFetch } from './client';
import { toQueryString } from './jobs';
import type { Page } from './jobs';

export const INSTITUTION_TYPES = [
  'universitas',
  'institut',
  'sekolah_tinggi',
  'politeknik',
  'akademi',
  'akademi_komunitas',
] as const;

export type InstitutionType = (typeof INSTITUTION_TYPES)[number];

export interface Institution {
  id: string;
  name: string;
  short_name?: string;
  logo_url?: string;
  type: InstitutionType;
  status: 'negeri' | 'swasta';
  city?: string;
  province?: string;
  website?: string;
}

export interface InstitutionName {
  id: string;
  name: string;
  short_name?: string;
  logo_url?: string;
}

export interface InstitutionQuery {
  q?: string;
  type?: InstitutionType | '';
  page?: number;
  pageSize?: number;
}

export function institutionInitials(item: { name: string; short_name?: string }): string {
  const short = item.short_name?.trim();
  if (short && short.length === 2) return short.toUpperCase();
  return initialsOf(item.name);
}

export function matchesInstitution(item: InstitutionName, input: string): boolean {
  const needle = input.trim().toLowerCase();
  return (
    item.name.toLowerCase().includes(needle) ||
    (item.short_name ?? '').toLowerCase().includes(needle)
  );
}

export function peekInstitutions(query: InstitutionQuery): Page<Institution> | undefined {
  return getCached<Page<Institution>>(`public:institutions:${toQueryString({ ...query })}`);
}

export function listInstitutions(query: InstitutionQuery): Promise<Page<Institution>> {
  const search = toQueryString({ ...query });
  return cachedFetch(`public:institutions:${search}`, () =>
    apiFetch<Page<Institution>>(`/institutions/list${search}`),
  );
}

export function listInstitutionNames(): Promise<InstitutionName[]> {
  return cachedFetch('public:institutions:names', () =>
    apiFetch<InstitutionName[]>('/institutions/name-list'),
  );
}

export function peekInstitution(id: string): Institution | undefined {
  return getCached<Institution | undefined>(`user:institution:${id}`);
}

export function getInstitution(id: string): Promise<Institution | undefined> {
  return cachedFetch(`user:institution:${id}`, async () => {
    try {
      return await apiFetch<Institution>(`/institutions/${encodeURIComponent(id)}/detail`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return undefined;
      throw error;
    }
  });
}

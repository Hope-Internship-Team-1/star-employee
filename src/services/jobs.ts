import { cachedFetch, getCached } from './cache';
import { ApiError, apiFetch } from './client';
import type {
  Company,
  EmploymentType,
  Industry,
  Job,
  JobDetail,
  JobStatus,
  JobSummary,
  RecommendedJob,
  WorkingLanguage,
} from './types';

export interface JobQuery {
  keyword?: string;
  industry?: Industry | '';
  province?: string;
  city?: string;
  type?: EmploymentType | '';
  language?: WorkingLanguage | '';
  minSalary?: number;
  status?: JobStatus;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type JobSort = 'default' | 'newest' | 'salary';

export function toQueryString(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : '';
}

async function orUndefinedIfMissing<T>(request: Promise<T>): Promise<T | undefined> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return undefined;
    throw error;
  }
}

export interface ListJobsParams {
  query: JobQuery;
  sort?: JobSort;
  page?: number;
  pageSize?: number;
}

function jobsSearch(params: ListJobsParams): string {
  const { query, sort = 'default', page, pageSize } = params;
  return toQueryString({
    ...query,
    sort: sort === 'default' ? undefined : sort,
    page,
    pageSize,
  });
}

export function peekJobs(params: ListJobsParams): Page<JobSummary> | undefined {
  return getCached<Page<JobSummary>>(`public:jobs:${jobsSearch(params)}`);
}

export function listJobs(params: ListJobsParams): Promise<Page<JobSummary>> {
  const search = jobsSearch(params);
  return cachedFetch(`public:jobs:${search}`, () => apiFetch<Page<JobSummary>>(`/jobs${search}`));
}

export function peekRecommendedJobs(limit = 5): RecommendedJob[] | undefined {
  return getCached<RecommendedJob[]>(`user:jobs:recommendations:${limit}`);
}

export function listRecommendedJobs(limit = 5): Promise<RecommendedJob[]> {
  return cachedFetch(`user:jobs:recommendations:${limit}`, () =>
    apiFetch<RecommendedJob[]>(`/jobs/recommendations${toQueryString({ limit })}`),
  );
}

export function peekRandomJobs(limit = 5): JobSummary[] | undefined {
  return getCached<JobSummary[]>(`public:jobs:random:${limit}`);
}

export function listRandomJobs(limit = 5): Promise<JobSummary[]> {
  return cachedFetch(`public:jobs:random:${limit}`, () =>
    apiFetch<JobSummary[]>(`/jobs/recommendations/random${toQueryString({ limit })}`),
  );
}

export function peekJob(id: string): JobDetail | undefined {
  return getCached<JobDetail | undefined>(`public:job:${id}`);
}

export function getJob(id: string): Promise<JobDetail | undefined> {
  return cachedFetch(`public:job:${id}`, () =>
    orUndefinedIfMissing(apiFetch<JobDetail>(`/jobs/${encodeURIComponent(id)}`)),
  );
}

// Unlike /jobs and the recommendation endpoints, /similar wraps each item as { job, company }.
type SimilarItem = JobSummary | JobDetail;

export function toJobSummary(item: SimilarItem): JobSummary {
  if (!('job' in item)) return item;
  const { id, name, initials, logoUrl } = item.company;
  return { ...item.job, company: { id, name, initials, logoUrl } };
}

export function peekSimilarJobs(id: string, limit = 5): JobSummary[] | undefined {
  return getCached<JobSummary[]>(`public:job:${id}:similar:${limit}`);
}

export function listSimilarJobs(id: string, limit = 5): Promise<JobSummary[]> {
  return cachedFetch(`public:job:${id}:similar:${limit}`, async () => {
    const items = await apiFetch<SimilarItem[]>(
      `/jobs/${encodeURIComponent(id)}/similar${toQueryString({ limit })}`,
    );
    return items.map(toJobSummary);
  });
}

export function peekJobsOfCompany(companyId: string): Job[] | undefined {
  return getCached<Job[]>(`public:company:${companyId}:jobs`);
}

export function listJobsOfCompany(companyId: string): Promise<Job[]> {
  return cachedFetch(`public:company:${companyId}:jobs`, () =>
    apiFetch<Job[]>(`/companies/${encodeURIComponent(companyId)}/jobs?status=open`),
  );
}

export function peekCompanies(params: { industry?: Industry | '' } = {}): Company[] | undefined {
  return getCached<Company[]>(`public:companies:${toQueryString(params)}`);
}

export function listCompanies(params: { industry?: Industry | '' } = {}): Promise<Company[]> {
  const search = toQueryString(params);
  return cachedFetch(`public:companies:${search}`, () =>
    apiFetch<Company[]>(`/companies${search}`),
  );
}

export function peekCompany(id: string): Company | undefined {
  return getCached<Company | undefined>(`public:company:${id}`);
}

export function getCompany(id: string): Promise<Company | undefined> {
  return cachedFetch(`public:company:${id}`, () =>
    orUndefinedIfMissing(apiFetch<Company>(`/companies/${encodeURIComponent(id)}`)),
  );
}

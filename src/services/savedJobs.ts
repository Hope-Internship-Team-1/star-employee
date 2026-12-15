import { apiFetch } from './client';
import type { JobSummary } from './types';

export interface SavedJob extends JobSummary {
  savedAt: string;
}

export interface SaveJobResponse {
  job_id: string;
  saved: boolean;
  saved_at: string;
}

export const SAVED_JOBS_PAGE_SIZE = 5;

export function listSavedJobs(): Promise<SavedJob[]> {
  return apiFetch<SavedJob[]>('/saved-jobs');
}

export function saveJob(jobId: string): Promise<SaveJobResponse> {
  return apiFetch<SaveJobResponse>('/saved-jobs', {
    method: 'POST',
    body: JSON.stringify({ job_id: jobId }),
  });
}

export function removeSavedJob(jobId: string): Promise<void> {
  return apiFetch<void>(`/saved-jobs/${encodeURIComponent(jobId)}`, {
    method: 'DELETE',
  });
}

export interface SavedJobsPageSlice {
  items: SavedJob[];
  page: number;
  totalPages: number;
  from: number;
  to: number;
  total: number;
}

export function paginateSavedJobs(
  items: SavedJob[],
  requestedPage: number,
  pageSize = SAVED_JOBS_PAGE_SIZE,
): SavedJobsPageSlice {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, requestedPage), totalPages);
  const start = (page - 1) * pageSize;
  const slice = items.slice(start, start + pageSize);

  return {
    items: slice,
    page,
    totalPages,
    from: total === 0 ? 0 : start + 1,
    to: start + slice.length,
    total,
  };
}

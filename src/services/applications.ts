import { getCached, invalidateCache } from './cache';
import { ApiError, apiFetch } from './client';
import { getMessages } from './messages';
import type { MessagesFeed, ProgressMessageItem } from './messages';

export interface ApplyJobInput {
  attachment_url?: string;
  message?: string;
  resume_version_id?: string;
}

export interface JobApplication {
  id?: string;
  job_id?: string;
  status?: string;
  attachment_url?: string;
  message?: string;
  resume_version_id?: string;
  created_at?: string;
}

function invalidateApplicationCaches() {
  invalidateCache('user:messages:');
  invalidateCache('user:jobs:recommendations:');
}

export async function applyToJob(jobId: string, input: ApplyJobInput): Promise<JobApplication> {
  const body: ApplyJobInput = {};
  if (input.attachment_url) body.attachment_url = input.attachment_url;
  const trimmed = input.message?.trim();
  if (trimmed) body.message = trimmed;
  if (input.resume_version_id) body.resume_version_id = input.resume_version_id;

  try {
    const created = await apiFetch<JobApplication>(
      `/jobs/${encodeURIComponent(jobId)}/applications`,
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
    );
    invalidateApplicationCaches();
    return created;
  } catch (err) {
    if (err instanceof ApiError && (err.status === 409 || err.code === 'already_applied')) {
      invalidateApplicationCaches();
    }
    throw err;
  }
}

export function peekAppliedApplication(jobId: string): ProgressMessageItem | undefined {
  const feed = getCached<MessagesFeed>('user:messages:progress');
  if (!feed || feed.tab !== 'progress') return undefined;
  return feed.items.find((item) => item.job_id === jobId);
}

export async function getAppliedApplication(
  jobId: string,
  options?: { force?: boolean },
): Promise<ProgressMessageItem | undefined> {
  const feed = await getMessages('progress', options);
  if (feed.tab !== 'progress') return undefined;
  return feed.items.find((item) => item.job_id === jobId);
}

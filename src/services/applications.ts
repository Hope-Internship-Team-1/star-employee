import { apiFetch } from './client';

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

export function applyToJob(jobId: string, input: ApplyJobInput): Promise<JobApplication> {
  const body: ApplyJobInput = {};
  if (input.attachment_url) body.attachment_url = input.attachment_url;
  const trimmed = input.message?.trim();
  if (trimmed) body.message = trimmed;
  if (input.resume_version_id) body.resume_version_id = input.resume_version_id;

  return apiFetch<JobApplication>(`/jobs/${encodeURIComponent(jobId)}/applications`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

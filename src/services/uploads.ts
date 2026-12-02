import { apiFetch } from './client';

export interface UploadResult {
  key: string;
  url: string;
}

export function uploadAttachment(file: File): Promise<UploadResult> {
  const form = new FormData();
  form.append('file', file);
  return apiFetch<UploadResult>('/uploads/attachment', { method: 'POST', body: form });
}

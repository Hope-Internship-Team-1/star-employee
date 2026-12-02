import { apiFetch } from './client';

export type ResumeModuleStatus = 'empty' | 'filled';

export interface ResumeModule {
  key: string;
  status: ResumeModuleStatus;
}

export interface ResumeStatus {
  completeness: number;
  modules: ResumeModule[];
}

export function getResumeStatus(): Promise<ResumeStatus> {
  return apiFetch<ResumeStatus>('/users/me/resume/status');
}

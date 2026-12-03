import { apiFetch } from './client';
import type {
  CareerPlan,
  Certificate,
  EducationEntry,
  Honour, 
  Internship,
  LanguageProficiency,
  ProfessionalSkill,
  ProjectExperience,
  ResumeVersion,
  SelfEvaluation,
  WorkHistory,
} from './types';

export const RESUME_MODULE_KEYS = [
  'personal_information',
  'education',
  'work_history',
  'project_experience',
  'professional_skills',
  'honours',
  'language_proficiency',
  'certificates',
  'self_evaluation',
  'internship_experience',
  'career_plan',
  'version_history',
] as const;

export type ResumeModuleKey = (typeof RESUME_MODULE_KEYS)[number];

export type ResumeModuleStatus = 'empty' | 'filled';

export interface ResumeModule {
  key: ResumeModuleKey;
  status: ResumeModuleStatus;
}

export interface ResumeStatus {
  completeness: number;
  modules: ResumeModule[];
}

export function getResumeStatus(): Promise<ResumeStatus> {
  return apiFetch<ResumeStatus>('/users/me/resume/status');
}

type ResumeEntry = { id: string; created_at?: string };
export type ResumeBody<T extends ResumeEntry> = Partial<Omit<T, 'id' | 'created_at'>>;

export interface ResumeResource<T extends ResumeEntry> {
  list(): Promise<T[]>;
  create(body: ResumeBody<T>): Promise<T>;
  update(id: string, body: ResumeBody<T>): Promise<T>;
  remove(id: string): Promise<void>;
}

/** 
export function insertResumeEntry<T extends ResumeEntry>() {
  return apiFetch<T>(`/users/me/${Resume}`, { method: 'POST', body: JSON.stringify(body) });
}
*/

export function createResumeResource<T extends ResumeEntry>(path: string): ResumeResource<T> {
  const base = `/users/me/${path}`;

  return {
    list: () => apiFetch<T[]>(base),
    create: (body) => apiFetch<T>(base, { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) =>
      apiFetch<T>(`${base}/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    remove: (id) => apiFetch<void>(`${base}/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  };
}

export const educations = createResumeResource<EducationEntry>('educations');
export const workHistories = createResumeResource<WorkHistory>('work-histories');
export const projectExperiences = createResumeResource<ProjectExperience>('project-experiences');
export const professionalSkills = createResumeResource<ProfessionalSkill>('professional-skills');
export const honours = createResumeResource<Honour>('honours');
export const languages = createResumeResource<LanguageProficiency>('languages');
export const certificates = createResumeResource<Certificate>('certificates');
export const internships = createResumeResource<Internship>('internships');

export type SingletonResource<T> = {
  get(): Promise<T>;
  save(body: Partial<T>): Promise<T>;
};

function createSingleton<T>(path: string): SingletonResource<T> {
  const base = `/users/me/${path}`;
  return {
    get: () => apiFetch<T>(base),
    save: (body) => apiFetch<T>(base, { method: 'PUT', body: JSON.stringify(body) }),
  };
}

export const selfEvaluation = createSingleton<SelfEvaluation>('self-evaluation');
export const careerPlan = createSingleton<CareerPlan>('career-plan');

export function getResumeVersions(): Promise<ResumeVersion[]> {
  return apiFetch<ResumeVersion[]>('/users/me/resume/versions');
}


const LIST_RESOURCES: Partial<
  Record<ResumeModuleKey, Pick<ResumeResource<ResumeEntry>, 'list' | 'remove'>>
> = {
  education: educations,
  work_history: workHistories,
  project_experience: projectExperiences,
  professional_skills: professionalSkills,
  honours,
  language_proficiency: languages,
  certificates,
  internship_experience: internships,
};

export function isClearable(key: ResumeModuleKey): boolean {
  return key in LIST_RESOURCES;
}

export async function clearModule(key: ResumeModuleKey): Promise<void> {
  const resource = LIST_RESOURCES[key];
  if (!resource) throw new Error(`Module "${key}" cannot be cleared`);

  const entries = await resource.list();
  await Promise.all(entries.map((entry) => resource.remove(entry.id)));
}
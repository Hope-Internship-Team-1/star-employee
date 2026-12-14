export type Gender = 'male' | 'female';
export type Education = 'SMA' | 'SMK' | 'D3' | 'D4' | 'S1' | 'S2';
export type JobIntentStatus = 'actively_looking' | 'open_to_offers' | 'not_looking';

export const JOB_INTENT_STATUSES: JobIntentStatus[] = [
  'actively_looking',
  'open_to_offers',
  'not_looking',
];

export interface User {
  id?: number | string;
  email?: string;
  name?: string;
  phone?: string;
  city?: string;
  address?: string;
  birth_date?: string;
  gender?: Gender;
  highest_education?: Education;
  positions?: string[];
  expected_salary?: number;
  job_status?: JobIntentStatus;
  image?: string;
  handle?: string;
  is_public?: boolean;
  role?: string;
  verified?: boolean;
}

export interface RegisterInput {
  email: string;
  name?: string;
  phone?: string;
  positions?: string[];
}

export interface UpdateUserInput {
  name?: string;
  phone?: string;
  city?: string;
  address?: string;
  birth_date?: string;
  gender?: Gender;
  highest_education?: Education;
  positions?: string[];
  expected_salary?: number;
  job_status?: JobIntentStatus;
  image?: string;
}

export const INDUSTRIES = [
  'telecom',
  'finance',
  'manufacturing',
  'travel',
  'electronics',
  'healthcare',
  'energy',
  'media',
  'logistics',
  'property',
  'retail',
  'conglomerate',
  'technology',
  'education',
  'services',
] as const;
export type Industry = (typeof INDUSTRIES)[number];

export const EMPLOYMENT_TYPES = ['full-time', 'part-time', 'contract', 'internship'] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

export type WorkingLanguage = 'en' | 'id';
export type WorkSite = 'onsite' | 'hybrid' | 'remote';
export type JobStatus = 'open' | 'closed';
export type JobPosition = 'intern' | 'entry' | 'staff' | 'senior' | 'supervisor' | 'manager';

export const SALARY_BANDS = [10_000_000, 15_000_000, 20_000_000] as const;
export const PAGE_SIZE = 10;

export interface LocalizedText {
  en: string;
  id: string;
}

export interface CompanySummary {
  id: string;
  name: string;
  initials: string;
  logoUrl: string | null;
}

export interface Company extends CompanySummary {
  city: string;
  provinceId: string;
  industry: Industry;
  scale: string;
  since: string;
  about: LocalizedText | null;
  latitude?: number | null;
  longitude?: number | null;
  openRoles: number;
}

export interface JobSummary {
  id: string;
  title: LocalizedText;
  type: EmploymentType;
  site: WorkSite;
  position: JobPosition;
  city: string;
  salaryMin: number | null;
  salaryMax: number | null;
  postedAt: string;
  company: CompanySummary;
}

export interface RecommendedJob extends JobSummary {
  index: number;
}

export interface Job {
  id: string;
  companyId: string;
  title: LocalizedText;
  city: string;
  provinceId: string;
  type: EmploymentType;
  site: WorkSite;
  position: JobPosition;
  language: WorkingLanguage;
  salaryMin: number | null;
  salaryMax: number | null;
  experience: LocalizedText | null;
  education: LocalizedText | null;
  postedAt: string;
  status: JobStatus;
  highlights: string[] | null;
  responsibilities: LocalizedText[] | null;
  requirements: LocalizedText[] | null;
}

export interface JobDetail {
  job: Job;
  company: Company;
}

export type EducationLevel = 'SMA' | 'SMK' | 'D3' | 'D4' | 'S1' | 'S2';
export type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

interface ResumeEntry {
  id: string;
  created_at?: string;
}

export interface EducationEntry extends ResumeEntry {
  level?: EducationLevel;
  school?: string;
  major?: string;
  gpa?: number;
  start_year?: number;
  end_year?: number;
}

export interface WorkHistory extends ResumeEntry {
  company_name?: string;
  position?: string;
  start_date?: string;
  end_date?: string;
  description?: string;
}

export interface ProjectExperience extends ResumeEntry {
  name?: string;
  role?: string;
  start_date?: string;
  end_date?: string;
  link?: string;
  description?: string;
}

export interface ProfessionalSkill extends ResumeEntry {
  name?: string;
  level?: SkillLevel;
  years?: number;
}

export interface Honour extends ResumeEntry {
  title?: string;
  issuer?: string;
  date?: string;
}

export interface LanguageProficiency extends ResumeEntry {
  language?: string;
  certificate?: string;
  score?: string;
  expiry?: string;
}

export interface Certificate extends ResumeEntry {
  name?: string;
  issuer?: string;
  date?: string;
  file?: string;
}

export interface Internship extends ResumeEntry {
  organisation?: string;
  position?: string;
  start_date?: string;
  end_date?: string;
}

export interface SelfEvaluation {
  summary?: string;
  strengths?: string;
  development_area?: string;
}

export interface CareerPlan {
  target_role?: string;
  target_city?: string;
  plan?: string;
  timeline?: string;
}

export interface ResumeVersion {
  id?: string;
  version: number | string;
  change: string;
  updated_at: string;
  restorable?: boolean;
}

export interface PublicProfileInfo {
  handle: string;
  name?: string;
  image?: string;
  city?: string;
  positions?: string[];
  job_status?: JobIntentStatus | '';
  highest_education?: Education | '';
  expected_salary?: number;
  email?: string;
  phone?: string;
  completeness: number;
  updated_at?: string;
}

export interface PublicProfileModules {
  educations: EducationEntry[];
  work_histories: WorkHistory[];
  project_experiences: ProjectExperience[];
  professional_skills: ProfessionalSkill[];
  honours: Honour[];
  languages: LanguageProficiency[];
  certificates: Certificate[];
  internships: Internship[];
  self_evaluation: SelfEvaluation | null;
  career_plan: CareerPlan | null;
}

export interface PublicProfileResponse {
  is_owner: boolean;
  is_public: boolean;
  profile: PublicProfileInfo;
  modules: PublicProfileModules;
}

export interface ProfileSettingsInput {
  handle?: string;
  is_public?: boolean;
}

export interface ProfileSettingsResponse {
  handle: string;
  is_public: boolean;
  user?: User;
}

export type HandleUnavailableReason = 'taken' | 'reserved' | 'invalid_format';

export interface HandleAvailabilityResponse {
  available: boolean;
  reason?: HandleUnavailableReason;
}

import {
  certificates,
  educations,
  honours,
  internships,
  languages,
  professionalSkills,
  projectExperiences,
  workHistories,
} from '../services/resume';
import type { ResumeModuleKey, ResumeResource } from '../services/resume';
import { RESUME_MODULE_KEYS } from '../services/resume';
import { JOB_INTENT_STATUSES } from '../services/types';
import type { FieldDef } from './resumePayload';

export const RESUME_MODULE_ORDER = RESUME_MODULE_KEYS;

/**
 * The 11 résumé modules. `version_history` is an automatic log and
 * `upload_resume` is an import action, so neither is content the user fills —
 * counting them would disagree with the completeness percentage.
 */
export const RESUME_CONTENT_MODULES = RESUME_MODULE_ORDER.filter(
  (key) => key !== 'version_history' && key !== 'upload_resume',
);

export interface ModuleProgress {
  modules: ResumeModuleKey[];
  filled: number;
  total: number;
  missing: ResumeModuleKey[];
}

/**
 * Progress over the 11 content modules, derived from the API's own module list
 * so the "x of n filled" counter always agrees with the completeness figure.
 * `version_history` and `upload_resume` are never counted.
 */
export function contentModuleProgress(
  reported: { key: string; status: string }[],
): ModuleProgress {
  const modules = RESUME_CONTENT_MODULES;

  const isFilled = (key: ResumeModuleKey) =>
    reported.some((module) => module.key === key && module.status === 'filled');

  const missing = modules.filter((key) => !isFilled(key));

  return { modules, filled: modules.length - missing.length, total: modules.length, missing };
}

export const WELCOME_MODULE_KEYS: ResumeModuleKey[] = [
  'personal_information',
  'education',
  'work_history',
  'professional_skills',
];

export const EDUCATION_LEVELS = ['SMA', 'SMK', 'D3', 'D4', 'S1', 'S2'] as const;
export const SKILL_LEVELS = ['beginner', 'intermediate', 'advanced', 'expert'] as const;
export const GENDERS = ['male', 'female'] as const;
export const DESIRED_POSITIONS = [
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Mobile Developer',
  'Software Engineer',
  'QA Engineer',
  'Data Analyst',
  'Data Scientist',
  'UI/UX Designer',
  'DevOps Engineer',
  'Cloud Engineer',
  'Cybersecurity Analyst',
  'IT Support',
  'System Analyst',
  'Database Administrator',
  'Product Manager',
  'Business Analyst',
  'Project Manager',
  'Management Trainee',
  'Digital Marketing',
  'Operations',
  'Finance & Accounting',
  'Human Resources',
  'Internship',
] as const;

type ResumeEntry = { id: string; created_at?: string };

export interface ListModuleConfig {
  key: ResumeModuleKey;
  titleKey: string;
  resource: ResumeResource<ResumeEntry>;
  fields: FieldDef[];
  primaryField: string;
  secondaryFields: string[];
}

export const LIST_MODULES: ListModuleConfig[] = [
  {
    key: 'education',
    titleKey: 'education',
    resource: educations,
    primaryField: 'school',
    secondaryFields: ['level', 'major', 'start_year', 'end_year'],
    fields: [
      { name: 'level', labelKey: 'level', type: 'select', options: EDUCATION_LEVELS },
      { name: 'school', labelKey: 'school', type: 'text', required: true },
      { name: 'major', labelKey: 'major', type: 'text' },
      { name: 'gpa', labelKey: 'gpa', type: 'number', min: 0, max: 4 },
      { name: 'start_year', labelKey: 'startYear', type: 'number' },
      { name: 'end_year', labelKey: 'endYear', type: 'number' },
    ],
  },
  {
    key: 'work_history',
    titleKey: 'workHistory',
    resource: workHistories,
    primaryField: 'company_name',
    secondaryFields: ['position', 'start_date', 'end_date'],
    fields: [
      { name: 'company_name', labelKey: 'companyName', type: 'text', required: true },
      { name: 'position', labelKey: 'position', type: 'text' },
      { name: 'start_date', labelKey: 'startDate', type: 'date' },
      { name: 'end_date', labelKey: 'endDate', type: 'date' },
      { name: 'description', labelKey: 'description', type: 'textarea' },
    ],
  },
  {
    key: 'project_experience',
    titleKey: 'projectExperience',
    resource: projectExperiences,
    primaryField: 'name',
    secondaryFields: ['role', 'start_date', 'end_date'],
    fields: [
      { name: 'name', labelKey: 'projectName', type: 'text', required: true },
      { name: 'role', labelKey: 'role', type: 'text' },
      { name: 'start_date', labelKey: 'startDate', type: 'date' },
      { name: 'end_date', labelKey: 'endDate', type: 'date' },
      { name: 'link', labelKey: 'link', type: 'url' },
      { name: 'description', labelKey: 'description', type: 'textarea' },
    ],
  },
  {
    key: 'professional_skills',
    titleKey: 'professionalSkills',
    resource: professionalSkills,
    primaryField: 'name',
    secondaryFields: ['level', 'years'],
    fields: [
      { name: 'name', labelKey: 'skillName', type: 'text', required: true },
      { name: 'level', labelKey: 'level', type: 'select', options: SKILL_LEVELS },
      { name: 'years', labelKey: 'years', type: 'number', min: 0, max: 60 },
    ],
  },
  {
    key: 'honours',
    titleKey: 'honours',
    resource: honours,
    primaryField: 'title',
    secondaryFields: ['issuer', 'date'],
    fields: [
      { name: 'title', labelKey: 'title', type: 'text', required: true },
      { name: 'issuer', labelKey: 'issuer', type: 'text' },
      { name: 'date', labelKey: 'date', type: 'date' },
    ],
  },
  {
    key: 'language_proficiency',
    titleKey: 'languageProficiency',
    resource: languages,
    primaryField: 'language',
    secondaryFields: ['certificate', 'score', 'expiry'],
    fields: [
      { name: 'language', labelKey: 'language', type: 'text', required: true },
      { name: 'certificate', labelKey: 'certificate', type: 'text' },
      { name: 'score', labelKey: 'score', type: 'text' },
      { name: 'expiry', labelKey: 'expiry', type: 'date' },
    ],
  },
  {
    key: 'certificates',
    titleKey: 'certificates',
    resource: certificates,
    primaryField: 'name',
    secondaryFields: ['issuer', 'date'],
    fields: [
      { name: 'name', labelKey: 'certificateName', type: 'text', required: true },
      { name: 'issuer', labelKey: 'issuer', type: 'text' },
      { name: 'date', labelKey: 'date', type: 'date' },
      { name: 'file', labelKey: 'file', type: 'upload' },
    ],
  },
  {
    key: 'internship_experience',
    titleKey: 'internshipExperience',
    resource: internships,
    primaryField: 'organisation',
    secondaryFields: ['position', 'start_date', 'end_date'],
    fields: [
      { name: 'organisation', labelKey: 'organisation', type: 'text', required: true },
      { name: 'position', labelKey: 'position', type: 'text' },
      { name: 'start_date', labelKey: 'startDate', type: 'date' },
      { name: 'end_date', labelKey: 'endDate', type: 'date' },
    ],
  },
];

export const JOB_INTENTION_FIELDS: FieldDef[] = [
  { name: 'positions', labelKey: 'positions', type: 'tags', options: DESIRED_POSITIONS },
  { name: 'expected_salary', labelKey: 'expectedSalary', type: 'number', min: 0, max: 1_000_000_000 },
  { name: 'city', labelKey: 'city', type: 'text' },
  { name: 'job_status', labelKey: 'jobStatus', type: 'select', options: JOB_INTENT_STATUSES },
];

export const PERSONAL_FIELDS: FieldDef[] = [
  { name: 'name', labelKey: 'name', type: 'text', required: true },
  { name: 'phone', labelKey: 'phone', type: 'text' },
  { name: 'city', labelKey: 'city', type: 'text' },
  { name: 'birth_date', labelKey: 'birthDate', type: 'date' },
  { name: 'gender', labelKey: 'gender', type: 'select', options: GENDERS },
  { name: 'address', labelKey: 'address', type: 'textarea' },
  {
    name: 'highest_education',
    labelKey: 'highestEducation',
    type: 'select',
    options: EDUCATION_LEVELS,
  },
  { name: 'positions', labelKey: 'positions', type: 'tags', options: DESIRED_POSITIONS },
  { name: 'image', labelKey: 'image', type: 'upload' },
];

export const SELF_EVALUATION_FIELDS: FieldDef[] = [
  { name: 'summary', labelKey: 'summary', type: 'textarea' },
  { name: 'strengths', labelKey: 'strengths', type: 'textarea' },
  { name: 'development_area', labelKey: 'developmentArea', type: 'textarea' },
];

export const CAREER_PLAN_FIELDS: FieldDef[] = [
  { name: 'target_role', labelKey: 'targetRole', type: 'text' },
  { name: 'target_city', labelKey: 'targetCity', type: 'text' },
  { name: 'plan', labelKey: 'plan', type: 'textarea' },
  { name: 'timeline', labelKey: 'timeline', type: 'text' },
];

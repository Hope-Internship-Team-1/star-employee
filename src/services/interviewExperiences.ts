import { apiFetch } from './client';

export const INTERVIEW_EXPERIENCE_TAGS = [
  'structured',
  'fast',
  'friendly',
  'tough_technical',
  'remote',
  'clear_feedback',
] as const;

export type InterviewExperienceTag = (typeof INTERVIEW_EXPERIENCE_TAGS)[number];

export const INTERVIEW_TEXT_MAX_LENGTH = 5000;

export interface InterviewExperienceInput {
  company: string;
  position: string;
  interviewed_at: string;
  rating: number;
  tags: string[];
  text?: string;
  anonymous: boolean;
}

export interface InterviewExperience extends InterviewExperienceInput {
  id: string;
  created_at: string;
}

export type InterviewExperienceValidationError =
  | 'companyRequired'
  | 'positionRequired'
  | 'dateRequired'
  | 'ratingInvalid'
  | 'tagsRequired'
  | 'textTooLong';

export function validateInterviewExperience(
  input: InterviewExperienceInput,
): InterviewExperienceValidationError | null {
  if (!input.company.trim()) return 'companyRequired';
  if (!input.position.trim()) return 'positionRequired';
  if (!input.interviewed_at.trim()) return 'dateRequired';
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    return 'ratingInvalid';
  }
  if (input.tags.length === 0 || input.tags.length > 10) return 'tagsRequired';
  if (input.text && input.text.trim().length > INTERVIEW_TEXT_MAX_LENGTH) return 'textTooLong';
  return null;
}

export function createInterviewExperience(
  input: InterviewExperienceInput,
): Promise<InterviewExperience> {
  const trimmedText = input.text?.trim();
  const body: InterviewExperienceInput = {
    company: input.company.trim(),
    position: input.position.trim(),
    interviewed_at: input.interviewed_at.trim(),
    rating: input.rating,
    tags: input.tags.slice(0, 10),
    anonymous: input.anonymous,
  };
  if (trimmedText) body.text = trimmedText;

  return apiFetch<InterviewExperience>('/interview-experiences', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

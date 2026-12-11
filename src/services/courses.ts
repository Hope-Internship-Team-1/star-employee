import { courseList } from '../data/classes';

export const FREE_CHAPTER_COUNT = 2;
const PURCHASE_KEY = 'es.course.purchases';
const COMPLETION_KEY = 'es.course.completed';

export type CourseLevel = 'beginner' | 'intermediate' | 'advanced';

export type CourseTrack =
  | 'frontend'
  | 'backend'
  | 'mobile'
  | 'data'
  | 'qa'
  | 'devops'
  | 'design'
  | 'security'
  | 'foundations'
  | 'interview'
  | 'career'
  | 'careerEnglish'
  | 'product'
  | 'ai'
  | 'resume';

export interface CourseText {
  en: string;
  id: string;
}

export interface TranscriptCue {
  t: number;
  text: string;
}

export interface CourseChapter {
  id: string;
  number: number;
  title: CourseText;
  durationSeconds: number;
  youtubeId: string;
  channel: string;
  summary: string;
  transcript: TranscriptCue[];
}

export interface Course {
  slug: string;
  title: CourseText;
  track: CourseTrack;
  level: CourseLevel;
  priceIdr: number;
  author: string;
  summary: CourseText;
  highlights: string[];
  chapters: CourseChapter[];
}

export interface CourseFilters {
  track?: CourseTrack;
  access?: 'all' | 'free' | 'paid';
  level?: CourseLevel | 'all';
  interview?: boolean;
}

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function parseStoredList(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
}

function readList(key: string): string[] {
  if (!isBrowser()) return [];
  return parseStoredList(window.localStorage.getItem(key));
}

function writeList(key: string, values: string[]): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(key, JSON.stringify(Array.from(new Set(values))));
}

export function readPurchasedSlugs(): string[] {
  return readList(PURCHASE_KEY);
}

export function readCompletedChapterIds(): string[] {
  return readList(COMPLETION_KEY);
}

const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeCourseStore(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getCourseStoreSnapshot(): string {
  if (!isBrowser()) return '\n';
  return `${window.localStorage.getItem(PURCHASE_KEY) ?? ''}\n${
    window.localStorage.getItem(COMPLETION_KEY) ?? ''
  }`;
}

export function markCoursePurchased(slug: string): string[] {
  const next = Array.from(new Set([...readPurchasedSlugs(), slug]));
  writeList(PURCHASE_KEY, next);
  emit();
  return next;
}

export function markChapterCompleted(chapterId: string, completed: boolean): string[] {
  const current = readCompletedChapterIds();
  const next = completed ? [...current, chapterId] : current.filter((id) => id !== chapterId);
  writeList(COMPLETION_KEY, next);
  emit();
  return next;
}

export function isCoursePurchased(slug: string): boolean {
  return readPurchasedSlugs().includes(slug);
}

export function isChapterFree(chapter: CourseChapter): boolean {
  return chapter.number <= FREE_CHAPTER_COUNT;
}

export function isChapterUnlocked(
  chapter: CourseChapter,
  purchased: boolean,
  priceIdr: number,
): boolean {
  if (priceIdr === 0) return true;
  if (purchased) return true;
  return isChapterFree(chapter);
}

export function courseDurationSeconds(course: Course): number {
  return course.chapters.reduce((total, chapter) => total + chapter.durationSeconds, 0);
}

export function formatDuration(totalSeconds: number, locale: 'en' | 'id' = 'en'): string {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return locale === 'id' ? `${hours}j ${minutes}m` : `${hours}h ${minutes}m`;
}

export function formatClock(totalSeconds: number): string {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;
  const pad = (value: number) => String(value).padStart(2, '0');
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(rest)}` : `${pad(minutes)}:${pad(rest)}`;
}

export function formatIdr(amount: number): string {
  return `Rp ${new Intl.NumberFormat('id-ID').format(amount)}`;
}

export function isFreeCourse(course: Course): boolean {
  return course.priceIdr === 0;
}

export function filterCourses(courses: Course[], filters: CourseFilters): Course[] {
  return courses.filter((course) => {
    if (filters.track && course.track !== filters.track) return false;
    if (filters.level && filters.level !== 'all' && course.level !== filters.level) return false;
    if (filters.interview && course.track !== 'interview') return false;
    if (filters.access === 'free' && !isFreeCourse(course)) return false;
    if (filters.access === 'paid' && isFreeCourse(course)) return false;
    return true;
  });
}

export function completedCount(course: Course, completed: string[]): number {
  const ids = new Set(completed);
  return course.chapters.filter((chapter) => ids.has(chapter.id)).length;
}

export async function listCourses(): Promise<Course[]> {
  return courseList;
}

export async function getCourse(slug: string): Promise<Course | null> {
  return courseList.find((course) => course.slug === slug) ?? null;
}

export function findChapter(course: Course, number: number): CourseChapter | null {
  return course.chapters.find((chapter) => chapter.number === number) ?? null;
}

// Proof of concept: there is no purchase endpoint yet. When the API lands, replace this
// body with a POST to the enrollment service and keep the local write as the offline mirror.
export async function purchaseCourse(slug: string, delayMs = 1800): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, delayMs));
  markCoursePurchased(slug);
}

import { courseList } from '../data/classes';
import { apiFetch } from './client';

export const FREE_CHAPTER_COUNT = 2;
const PURCHASE_KEY = 'es.course.purchases';
const COMPLETION_KEY = 'es.course.completed';

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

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
  coverUrl?: string;
  chapterCount?: number;
  durationSeconds?: number;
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

export function chapterCountOf(course: Course): number {
  return course.chapterCount ?? course.chapters.length;
}

export function courseDurationSeconds(course: Course): number {
  if (typeof course.durationSeconds === 'number') return course.durationSeconds;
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

export interface CompletedCourse {
  slug: string;
  title: CourseText;
}

export function completedCoursesFromStore(
  completedChapterIds: string[] = readCompletedChapterIds(),
  courses: Course[] = courseList,
): CompletedCourse[] {
  const done = new Set(completedChapterIds);
  return courses
    .filter(
      (course) =>
        course.chapters.length > 0 && course.chapters.every((chapter) => done.has(chapter.id)),
    )
    .map((course) => ({ slug: course.slug, title: course.title }));
}

export interface ApiChapter {
  order: number;
  title: CourseText;
  duration_seconds: number;
  free_preview: boolean;
  youtube_id: string;
  channel?: string;
  summary?: string;
  transcript?: { t_seconds: number; text: string }[];
}

export interface ApiCourse {
  id: string;
  title: CourseText;
  description: CourseText;
  category: string;
  level: string;
  price: number;
  chapter_count: number;
  cover_url?: string;
  instructor: string;
  total_duration_seconds?: number;
  duration_seconds?: number;
  highlights?: string[];
  chapters?: ApiChapter[];
}

const TRACK_BY_LABEL: Record<string, CourseTrack> = {
  frontend: 'frontend',
  backend: 'backend',
  mobile: 'mobile',
  data: 'data',
  qa: 'qa',
  devops: 'devops',
  design: 'design',
  security: 'security',
  foundations: 'foundations',
  interview: 'interview',
  career: 'career',
  'career english': 'careerEnglish',
  product: 'product',
  ai: 'ai',
  resume: 'resume',
};

function normalizeTrack(label: string): CourseTrack {
  return TRACK_BY_LABEL[label.trim().toLowerCase()] ?? 'foundations';
}

function normalizeLevel(label: string): CourseLevel {
  const key = label.trim().toLowerCase();
  return key === 'intermediate' || key === 'advanced' ? key : 'beginner';
}

export interface CourseAccess {
  purchased: boolean;
  unlockedOrders: number[];
  completedOrders: number[];
  lastOrder: number | null;
}

export function chapterIdFor(slug: string, order: number): string {
  return `${slug}-${String(order).padStart(2, '0')}`;
}

export function usesRemoteApi(): boolean {
  return API_BASE.length > 0;
}

export function mapApiCourse(raw: ApiCourse): Course {
  const chapters: CourseChapter[] = (raw.chapters ?? []).map((chapter) => ({
    id: chapterIdFor(raw.id, chapter.order),
    number: chapter.order,
    title: chapter.title,
    durationSeconds: chapter.duration_seconds,
    youtubeId: chapter.youtube_id,
    channel: chapter.channel ?? '',
    summary: chapter.summary ?? '',
    transcript: (chapter.transcript ?? []).map((cue) => ({ t: cue.t_seconds, text: cue.text })),
  }));

  const local = courseList.find((course) => course.slug === raw.id);

  return {
    slug: raw.id,
    title: raw.title,
    track: normalizeTrack(raw.category),
    level: normalizeLevel(raw.level),
    priceIdr: raw.price,
    author: raw.instructor,
    summary: raw.description,
    highlights: raw.highlights?.length ? raw.highlights : (local?.highlights ?? []),
    chapters,
    coverUrl: raw.cover_url,
    chapterCount: raw.chapter_count,
    durationSeconds: raw.total_duration_seconds ?? raw.duration_seconds,
  };
}

export function localAccess(course: Course): CourseAccess {
  const purchased = isCoursePurchased(course.slug) || course.priceIdr === 0;
  const completedIds = readCompletedChapterIds();

  return {
    purchased,
    unlockedOrders: course.chapters
      .filter((chapter) => purchased || isChapterFree(chapter))
      .map((chapter) => chapter.number),
    completedOrders: course.chapters
      .filter((chapter) => completedIds.includes(chapter.id))
      .map((chapter) => chapter.number),
    lastOrder: null,
  };
}

export async function getCourseAccess(course: Course): Promise<CourseAccess> {
  if (!API_BASE) return localAccess(course);

  try {
    const raw = await apiFetch<{
      purchased: boolean;
      unlocked_orders: number[];
      completed_orders: number[];
      last_order: number | null;
    }>(`/courses/${encodeURIComponent(course.slug)}/access`);

    return {
      purchased: raw.purchased,
      unlockedOrders: raw.unlocked_orders,
      completedOrders: raw.completed_orders,
      lastOrder: raw.last_order,
    };
  } catch {
    return localAccess(course);
  }
}

export async function listCourses(): Promise<Course[]> {
  if (!API_BASE) return courseList;

  try {
    const data = await apiFetch<ApiCourse[] | { items: ApiCourse[] }>('/courses');
    const items = Array.isArray(data) ? data : data.items;
    return items.map(mapApiCourse);
  } catch {
    return courseList;
  }
}

export async function getCourse(slug: string): Promise<Course | null> {
  if (API_BASE) {
    try {
      return mapApiCourse(await apiFetch<ApiCourse>(`/courses/${encodeURIComponent(slug)}`));
    } catch {
      return courseList.find((course) => course.slug === slug) ?? null;
    }
  }

  return courseList.find((course) => course.slug === slug) ?? null;
}

export function findChapter(course: Course, number: number): CourseChapter | null {
  return course.chapters.find((chapter) => chapter.number === number) ?? null;
}

export async function purchaseCourse(slug: string, delayMs = 1800): Promise<void> {
  if (API_BASE) {
    await apiFetch(`/courses/${encodeURIComponent(slug)}/purchase`, {
      method: 'POST',
      body: JSON.stringify({ provider: 'midtrans' }),
    });
    markCoursePurchased(slug);
    return;
  }

  await new Promise((resolve) => setTimeout(resolve, delayMs));
  markCoursePurchased(slug);
}

export async function completeChapter(
  course: Course,
  order: number,
  completed: boolean,
): Promise<void> {
  markChapterCompleted(chapterIdFor(course.slug, order), completed);
  if (!API_BASE) return;

  try {
    await apiFetch(`/courses/${encodeURIComponent(course.slug)}/chapters/${order}/complete`, {
      method: 'POST',
      body: JSON.stringify({ completed }),
    });
  } catch {
    // The local mirror already reflects the click; the next access fetch reconciles with the API.
  }
}

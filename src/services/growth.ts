import { cachedFetch } from './cache';
import { ApiError, apiFetch } from './client';
import { completedCoursesFromStore } from './courses';
import type { CompletedCourse } from './courses';
import { getMessages } from './messages';
import type { ApplicationState, InterviewMessageItem, ProgressMessageItem } from './messages';
import { getResumeStatus } from './resume';
import type { LocalizedText } from './types';

export const GROWTH_WEEK_COUNT = 4;
export const RESUME_GATE = 70;

export type GrowthEventKind = 'application' | 'interview' | 'milestone';

export type GrowthMilestoneKey = 'resume_gate' | 'three_interviews_in_month' | 'course_completed';

export type GrowthBadgeKey =
  | 'first_application'
  | 'resume_gate'
  | 'first_interview'
  | 'three_interviews_in_month'
  | 'course_completed';

export interface AchievementEntry {
  key: GrowthBadgeKey;
  achieved_at: string | null;
  course_id?: string;
  title?: LocalizedText;
}

export interface GrowthCounts {
  applications: number;
  interviews: number;
  invitations: number;
  courses: number;
}

export interface GrowthWeek {
  start: string;
  end: string;
  applications: number;
  interviews: number;
}

export type GrowthEvent =
  | {
      id: string;
      kind: 'application' | 'interview';
      jobId: string;
      company: string;
      title: LocalizedText;
      date: string;
      state: ApplicationState;
    }
  | {
      id: string;
      kind: 'milestone';
      date: string;
      milestoneKey: GrowthMilestoneKey;
      courseTitle?: LocalizedText;
    };

export interface GrowthBadge {
  key: GrowthBadgeKey;
  achieved: boolean;
  date?: string;
  courseSlug?: string;
  courseTitle?: LocalizedText;
}

export interface GrowthSummary {
  counts: GrowthCounts;
  weeks: GrowthWeek[];
  events: GrowthEvent[];
  badges: GrowthBadge[];
  completeness: number;
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const BASE_BADGE_KEYS: GrowthBadgeKey[] = [
  'first_application',
  'resume_gate',
  'first_interview',
  'three_interviews_in_month',
];

function toTimestamp(value: string | null | undefined): number {
  if (!value) return NaN;
  return Date.parse(value);
}

function earliest(values: (string | null | undefined)[]): string | undefined {
  const valid = values.filter((value): value is string => {
    if (!value) return false;
    return !Number.isNaN(toTimestamp(value));
  });
  if (valid.length === 0) return undefined;
  return valid.reduce((best, value) => (toTimestamp(value) < toTimestamp(best) ? value : best));
}

export function buildWeeks(
  progress: ProgressMessageItem[],
  interviews: InterviewMessageItem[],
  now: Date,
  count = GROWTH_WEEK_COUNT,
): GrowthWeek[] {
  const nowMs = now.getTime();
  const weeks: GrowthWeek[] = [];

  for (let index = count - 1; index >= 0; index -= 1) {
    const end = nowMs - index * WEEK_MS;
    weeks.push({
      start: new Date(end - WEEK_MS).toISOString(),
      end: new Date(end).toISOString(),
      applications: 0,
      interviews: 0,
    });
  }

  function bucket(value: string | null | undefined, field: 'applications' | 'interviews') {
    const ts = toTimestamp(value);
    if (Number.isNaN(ts)) return;
    const age = nowMs - ts;
    if (age < 0 || age >= count * WEEK_MS) return;
    const offset = Math.floor(age / WEEK_MS);
    weeks[count - 1 - offset][field] += 1;
  }

  progress.forEach((item) => bucket(item.applied_at, 'applications'));
  interviews.forEach((item) => bucket(item.scheduled_at, 'interviews'));

  return weeks;
}

function monthKey(value: string | null | undefined): string | null {
  const ts = toTimestamp(value);
  if (Number.isNaN(ts)) return null;
  const date = new Date(ts);
  return `${date.getUTCFullYear()}-${date.getUTCMonth()}`;
}

export function hasThreeInterviewsInMonth(interviews: InterviewMessageItem[]): boolean {
  const perMonth = new Map<string, number>();
  interviews.forEach((item) => {
    const key = monthKey(item.scheduled_at);
    if (!key) return;
    perMonth.set(key, (perMonth.get(key) ?? 0) + 1);
  });
  return Array.from(perMonth.values()).some((total) => total >= 3);
}

function milestoneEvent(entry: AchievementEntry): GrowthEvent[] {
  if (!entry.achieved_at) return [];
  if (
    entry.key !== 'resume_gate' &&
    entry.key !== 'three_interviews_in_month' &&
    entry.key !== 'course_completed'
  ) {
    return [];
  }

  const id =
    entry.key === 'course_completed'
      ? `milestone:course:${entry.course_id ?? entry.achieved_at}`
      : `milestone:${entry.key}`;

  return [
    {
      id,
      kind: 'milestone',
      date: entry.achieved_at,
      milestoneKey: entry.key,
      courseTitle: entry.title,
    },
  ];
}

export function buildEvents(
  progress: ProgressMessageItem[],
  interviews: InterviewMessageItem[],
  achievements: AchievementEntry[] = [],
): GrowthEvent[] {
  const events: GrowthEvent[] = [
    ...progress.map<GrowthEvent>((item) => ({
      id: `application:${item.id}`,
      kind: 'application',
      jobId: item.job_id,
      company: item.company_name,
      title: item.job_title,
      date: item.applied_at,
      state: item.state,
    })),
    ...interviews.flatMap<GrowthEvent>((item) =>
      item.scheduled_at
        ? [
            {
              id: `interview:${item.id}`,
              kind: 'interview',
              jobId: item.job_id,
              company: item.company_name,
              title: item.position,
              date: item.scheduled_at,
              state: item.state,
            },
          ]
        : [],
    ),
    ...achievements.flatMap<GrowthEvent>(milestoneEvent),
  ];

  return events.sort((a, b) => toTimestamp(b.date) - toTimestamp(a.date));
}

export function buildBadges(
  progress: ProgressMessageItem[],
  interviews: InterviewMessageItem[],
  completeness: number,
  completedCourses: CompletedCourse[] = [],
): GrowthBadge[] {
  const firstApplication = earliest(progress.map((item) => item.applied_at));
  const firstInterview = earliest(interviews.map((item) => item.scheduled_at));

  const courseBadges: GrowthBadge[] = completedCourses.map((course) => ({
    key: 'course_completed',
    achieved: true,
    date: undefined,
    courseSlug: course.slug,
    courseTitle: course.title,
  }));

  return [
    { key: 'first_application', achieved: Boolean(firstApplication), date: firstApplication },
    {
      key: 'resume_gate',
      achieved: completeness >= RESUME_GATE,
      date: undefined,
    },
    { key: 'first_interview', achieved: Boolean(firstInterview), date: firstInterview },
    {
      key: 'three_interviews_in_month',
      achieved: hasThreeInterviewsInMonth(interviews),
      date: undefined,
    },
    ...courseBadges,
  ];
}

export function buildAchievementBadges(achievements: AchievementEntry[]): GrowthBadge[] {
  const byKey = new Map<GrowthBadgeKey, AchievementEntry>();
  const courseBadges: GrowthBadge[] = [];

  achievements.forEach((entry) => {
    if (entry.key === 'course_completed') {
      courseBadges.push({
        key: 'course_completed',
        achieved: true,
        date: entry.achieved_at ?? undefined,
        courseSlug: entry.course_id,
        courseTitle: entry.title,
      });
      return;
    }
    if (BASE_BADGE_KEYS.includes(entry.key)) byKey.set(entry.key, entry);
  });

  return [
    ...BASE_BADGE_KEYS.map<GrowthBadge>((key) => {
      const entry = byKey.get(key);
      return {
        key,
        achieved: Boolean(entry),
        date: entry?.achieved_at ?? undefined,
      };
    }),
    ...courseBadges,
  ];
}

export function buildGrowthSummary(input: {
  progress: ProgressMessageItem[];
  interviews: InterviewMessageItem[];
  completeness: number;
  now: Date;
  completedCourses?: CompletedCourse[];
  achievements?: AchievementEntry[] | null;
}): GrowthSummary {
  const {
    progress,
    interviews,
    completeness,
    now,
    completedCourses = [],
    achievements = null,
  } = input;

  const courses =
    achievements !== null
      ? achievements.filter((entry) => entry.key === 'course_completed').length
      : completedCourses.length;

  return {
    counts: {
      applications: progress.length,
      interviews: interviews.length,
      invitations: progress.filter((item) => item.state === 'interview_invited').length,
      courses,
    },
    weeks: buildWeeks(progress, interviews, now),
    events: buildEvents(progress, interviews, achievements ?? []),
    badges:
      achievements !== null
        ? buildAchievementBadges(achievements)
        : buildBadges(progress, interviews, completeness, completedCourses),
    completeness,
  };
}

export function getAchievements(options?: { force?: boolean }): Promise<AchievementEntry[] | null> {
  return cachedFetch(
    'user:achievements',
    async () => {
      try {
        return await apiFetch<AchievementEntry[]>('/users/me/achievements');
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    },
    options,
  );
}

export async function getGrowthSummary(options?: { force?: boolean }): Promise<GrowthSummary> {
  const [progressFeed, interviewFeed, resume, achievements] = await Promise.all([
    getMessages('progress', options),
    getMessages('interviews', options),
    getResumeStatus(options),
    getAchievements(options),
  ]);

  return buildGrowthSummary({
    progress: progressFeed.tab === 'progress' ? progressFeed.items : [],
    interviews: interviewFeed.tab === 'interviews' ? interviewFeed.items : [],
    completeness: resume.completeness,
    completedCourses: completedCoursesFromStore(),
    achievements,
    now: new Date(),
  });
}

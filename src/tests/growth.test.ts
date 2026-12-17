import { afterEach, expect, test, vi } from 'vitest';
import { invalidateCache } from '../services/cache';
import {
  buildBadges,
  buildEvents,
  buildGrowthSummary,
  buildWeeks,
  getAchievements,
  hasThreeInterviewsInMonth,
} from '../services/growth';
import type { AchievementEntry } from '../services/growth';
import type { InterviewMessageItem, ProgressMessageItem } from '../services/messages';

afterEach(() => {
  vi.restoreAllMocks();
  invalidateCache();
});

const NOW = new Date('2026-11-30T00:00:00Z');

function application(
  overrides: Partial<ProgressMessageItem> & { applied_at: string },
): ProgressMessageItem {
  return {
    id: overrides.id ?? overrides.applied_at,
    job_id: overrides.job_id ?? 'job_1',
    job_title: overrides.job_title ?? { en: 'Junior Frontend Engineer', id: 'Frontend Engineer' },
    company_name: overrides.company_name ?? 'KopiCloud',
    state: overrides.state ?? 'delivered',
    ...overrides,
  };
}

function interview(
  overrides: Partial<InterviewMessageItem> & { scheduled_at: string | null },
): InterviewMessageItem {
  return {
    id: overrides.id ?? overrides.scheduled_at ?? 'interview_1',
    job_id: overrides.job_id ?? 'job_1',
    company_name: overrides.company_name ?? 'Nusantara Pay',
    position: overrides.position ?? { en: 'Junior Frontend Engineer', id: 'Frontend Engineer' },
    format: overrides.format ?? 'online',
    state: overrides.state ?? 'interview_invited',
    ...overrides,
  };
}

test('counts applications, interviews and interview invitations', () => {
  const summary = buildGrowthSummary({
    progress: [
      application({ applied_at: '2026-11-20T00:00:00Z' }),
      application({ applied_at: '2026-11-21T00:00:00Z', state: 'interview_invited' }),
      application({ applied_at: '2026-11-22T00:00:00Z', state: 'not_suitable' }),
    ],
    interviews: [interview({ scheduled_at: '2026-11-25T09:00:00Z' })],
    completeness: 80,
    now: NOW,
  });

  expect(summary.counts).toEqual({
    applications: 3,
    interviews: 1,
    invitations: 1,
    courses: 0,
  });
});

test('buckets applications and interviews into four weekly columns newest last', () => {
  const weeks = buildWeeks(
    [
      application({ applied_at: '2026-11-29T00:00:00Z' }),
      application({ applied_at: '2026-11-20T00:00:00Z' }),
      application({ applied_at: '2026-11-20T00:00:00Z' }),
      application({ applied_at: '2026-10-01T00:00:00Z' }),
    ],
    [interview({ scheduled_at: '2026-11-28T00:00:00Z' })],
    NOW,
  );

  expect(weeks).toHaveLength(4);
  expect(weeks.map((week) => week.applications)).toEqual([0, 0, 2, 1]);
  expect(weeks.map((week) => week.interviews)).toEqual([0, 0, 0, 1]);
  expect(new Date(weeks[3].end).getTime()).toBe(NOW.getTime());
});

test('ignores entries outside the four week window', () => {
  const weeks = buildWeeks(
    [application({ applied_at: '2026-09-01T00:00:00Z' })],
    [interview({ scheduled_at: '2027-02-01T00:00:00Z' })],
    NOW,
  );

  expect(weeks.every((week) => week.applications === 0 && week.interviews === 0)).toBe(true);
});

test('sorts timeline events newest first and keeps both kinds', () => {
  const events = buildEvents(
    [application({ applied_at: '2026-11-20T00:00:00Z' })],
    [interview({ scheduled_at: '2026-11-27T00:00:00Z' })],
  );

  expect(events.map((event) => event.kind)).toEqual(['interview', 'application']);
  expect(events[0].date).toBe('2026-11-27T00:00:00Z');
});

test('dates badges from real records and leaves undatable ones undated', () => {
  const badges = buildBadges(
    [
      application({ applied_at: '2026-11-22T00:00:00Z' }),
      application({ applied_at: '2026-11-20T00:00:00Z' }),
    ],
    [interview({ scheduled_at: '2026-11-25T00:00:00Z' })],
    72,
  );

  expect(badges[0]).toEqual({
    key: 'first_application',
    achieved: true,
    date: '2026-11-20T00:00:00Z',
  });
  expect(badges[1]).toEqual({ key: 'resume_gate', achieved: true, date: undefined });
  expect(badges[2].date).toBe('2026-11-25T00:00:00Z');
});

test('resume gate badge follows the 70 percent threshold', () => {
  const below = buildBadges([], [], 69);
  const at = buildBadges([], [], 70);

  expect(below[1].achieved).toBe(false);
  expect(at[1].achieved).toBe(true);
});

test('three interviews in one month needs three in the same calendar month', () => {
  expect(
    hasThreeInterviewsInMonth([
      interview({ scheduled_at: '2026-11-05T00:00:00Z' }),
      interview({ scheduled_at: '2026-11-19T00:00:00Z' }),
      interview({ scheduled_at: '2026-11-28T00:00:00Z' }),
    ]),
  ).toBe(true);

  expect(
    hasThreeInterviewsInMonth([
      interview({ scheduled_at: '2026-11-28T00:00:00Z' }),
      interview({ scheduled_at: '2026-12-02T00:00:00Z' }),
      interview({ scheduled_at: '2026-12-09T00:00:00Z' }),
    ]),
  ).toBe(false);
});

test('an empty record produces zeroed counts and no events', () => {
  const summary = buildGrowthSummary({
    progress: [],
    interviews: [],
    completeness: 0,
    now: NOW,
  });

  expect(summary.counts.applications).toBe(0);
  expect(summary.events).toHaveLength(0);
  expect(summary.badges.every((badge) => !badge.achieved)).toBe(true);
});

test('completed courses earn a verified skill badge and increment the course count', () => {
  const completedCourses = [
    {
      slug: 'behavioral-interview-star',
      title: { en: 'Behavioral Interviews', id: 'Wawancara Perilaku' },
    },
  ];

  const summary = buildGrowthSummary({
    progress: [],
    interviews: [],
    completeness: 0,
    completedCourses,
    now: NOW,
  });

  expect(summary.counts.courses).toBe(1);
  expect(summary.badges[summary.badges.length - 1]).toEqual({
    key: 'course_completed',
    achieved: true,
    date: undefined,
    courseSlug: 'behavioral-interview-star',
    courseTitle: { en: 'Behavioral Interviews', id: 'Wawancara Perilaku' },
  });
});

test('buildBadges adds only achieved badges for completed courses', () => {
  const badges = buildBadges([], [], 0, [
    { slug: 'git-team-collaboration', title: { en: 'Git', id: 'Git' } },
  ]);

  expect(badges.filter((badge) => badge.key === 'course_completed')).toEqual([
    {
      key: 'course_completed',
      achieved: true,
      date: undefined,
      courseSlug: 'git-team-collaboration',
      courseTitle: { en: 'Git', id: 'Git' },
    },
  ]);
});

test('undated interviews are left out of the timeline and weekly charts', () => {
  const events = buildEvents(
    [application({ applied_at: '2026-11-20T00:00:00Z' })],
    [
      interview({ scheduled_at: null }),
      interview({ id: 'dated', scheduled_at: '2026-11-27T00:00:00Z' }),
    ],
  );

  expect(events.map((event) => event.id)).toEqual([
    'interview:dated',
    'application:2026-11-20T00:00:00Z',
  ]);

  const weeks = buildWeeks([], [interview({ scheduled_at: null })], NOW);
  expect(weeks.every((week) => week.interviews === 0)).toBe(true);
});

test('an interview without a date never unlocks an interview badge', () => {
  const badges = buildBadges([], [interview({ scheduled_at: null })], 0);

  expect(badges[2].achieved).toBe(false);
  expect(badges[2].date).toBeUndefined();
  expect(badges[3].achieved).toBe(false);
  expect(
    hasThreeInterviewsInMonth([
      interview({ scheduled_at: null }),
      interview({ scheduled_at: null }),
      interview({ scheduled_at: null }),
    ]),
  ).toBe(false);
});

const achievements: AchievementEntry[] = [
  { key: 'first_application', achieved_at: '2026-11-20T00:00:00Z' },
  { key: 'resume_gate', achieved_at: '2026-11-21T00:00:00Z' },
  { key: 'first_interview', achieved_at: '2026-11-25T00:00:00Z' },
  { key: 'three_interviews_in_month', achieved_at: null },
  {
    key: 'course_completed',
    achieved_at: '2026-11-28T00:00:00Z',
    course_id: 'behavioral-interview-star',
    title: { en: 'Behavioral Interviews', id: 'Wawancara Perilaku' },
  },
];

test('server achievements override derived badges and carry their dates', () => {
  const summary = buildGrowthSummary({
    progress: [application({ applied_at: '2026-11-20T00:00:00Z' })],
    interviews: [],
    completeness: 80,
    now: NOW,
    achievements,
  });

  expect(summary.badges).toEqual([
    { key: 'first_application', achieved: true, date: '2026-11-20T00:00:00Z' },
    { key: 'resume_gate', achieved: true, date: '2026-11-21T00:00:00Z' },
    { key: 'first_interview', achieved: true, date: '2026-11-25T00:00:00Z' },
    { key: 'three_interviews_in_month', achieved: true, date: undefined },
    {
      key: 'course_completed',
      achieved: true,
      date: '2026-11-28T00:00:00Z',
      courseSlug: 'behavioral-interview-star',
      courseTitle: { en: 'Behavioral Interviews', id: 'Wawancara Perilaku' },
    },
  ]);
  expect(summary.counts.courses).toBe(1);
});

test('dated achievements also appear on the milestone log', () => {
  const events = buildEvents([], [], achievements);

  expect(events.map((event) => event.id)).toEqual([
    'milestone:course:behavioral-interview-star',
    'milestone:resume_gate',
  ]);

  const course = events[0];
  expect(course.kind).toBe('milestone');
  if (course.kind === 'milestone') {
    expect(course.courseTitle).toEqual({
      en: 'Behavioral Interviews',
      id: 'Wawancara Perilaku',
    });
  }
});

test('getAchievements falls back to null while the endpoint is not shipped', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
    new Response(JSON.stringify({ error: 'not found' }), { status: 404 }),
  );

  await expect(getAchievements({ force: true })).resolves.toBeNull();
});

test('getAchievements returns the list once the endpoint exists', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
    new Response(JSON.stringify(achievements), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }),
  );

  await expect(getAchievements({ force: true })).resolves.toEqual(achievements);
});

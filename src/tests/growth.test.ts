import { expect, test } from 'vitest';
import {
  buildBadges,
  buildEvents,
  buildGrowthSummary,
  buildWeeks,
  hasThreeInterviewsInMonth,
} from '../services/growth';
import type { InterviewMessageItem, ProgressMessageItem } from '../services/messages';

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
  overrides: Partial<InterviewMessageItem> & { scheduled_at: string },
): InterviewMessageItem {
  return {
    id: overrides.id ?? overrides.scheduled_at,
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

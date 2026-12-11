import { describe, expect, it } from 'vitest';
import {
  completedCount,
  courseDurationSeconds,
  filterCourses,
  formatClock,
  formatDuration,
  formatIdr,
  isChapterFree,
  isChapterUnlocked,
  parseStoredList,
} from '../services/courses';
import { courseList } from '../data/classes';
import type { Course, CourseChapter } from '../services/courses';

function chapter(number: number, durationSeconds = 600): CourseChapter {
  return {
    id: `demo-0${number}`,
    number,
    title: { en: `Chapter ${number}`, id: `Bab ${number}` },
    durationSeconds,
    youtubeId: 'abcdefghijk',
    channel: 'Demo Channel',
    summary: 'Demo summary',
    transcript: [{ t: 0, text: 'Intro' }],
  };
}

const paidCourse: Course = {
  slug: 'demo-paid',
  title: { en: 'Demo', id: 'Demo' },
  track: 'frontend',
  level: 'beginner',
  priceIdr: 149000,
  author: 'Demo Author',
  summary: { en: 'Summary', id: 'Ringkasan' },
  highlights: ['One'],
  chapters: [chapter(1), chapter(2), chapter(3)],
};

const freeCourse: Course = {
  ...paidCourse,
  slug: 'demo-free',
  track: 'interview',
  level: 'intermediate',
  priceIdr: 0,
};

describe('parseStoredList', () => {
  it('returns the string members of a stored array', () => {
    expect(parseStoredList('["a","b"]')).toEqual(['a', 'b']);
  });

  it('drops non string members', () => {
    expect(parseStoredList('["a",1,null,{"b":2}]')).toEqual(['a']);
  });

  it('falls back to an empty list for junk', () => {
    expect(parseStoredList('not json')).toEqual([]);
    expect(parseStoredList(null)).toEqual([]);
    expect(parseStoredList('{"a":1}')).toEqual([]);
  });
});

describe('chapter access', () => {
  it('treats the first two chapters as free', () => {
    expect(isChapterFree(chapter(1))).toBe(true);
    expect(isChapterFree(chapter(2))).toBe(true);
    expect(isChapterFree(chapter(3))).toBe(false);
  });

  it('unlocks early chapters and locks the rest until purchase', () => {
    expect(isChapterUnlocked(chapter(1), false, 149000)).toBe(true);
    expect(isChapterUnlocked(chapter(3), false, 149000)).toBe(false);
    expect(isChapterUnlocked(chapter(3), true, 149000)).toBe(true);
  });

  it('unlocks every chapter of a free course', () => {
    expect(isChapterUnlocked(chapter(3), false, 0)).toBe(true);
  });
});

describe('course maths', () => {
  it('sums chapter durations', () => {
    expect(courseDurationSeconds(paidCourse)).toBe(1800);
  });

  it('counts only completed chapters of this course', () => {
    expect(completedCount(paidCourse, ['demo-01', 'demo-09'])).toBe(1);
  });
});

describe('formatting', () => {
  it('formats total durations in hours and minutes', () => {
    expect(formatDuration(0)).toBe('0m');
    expect(formatDuration(3599)).toBe('59m');
    expect(formatDuration(3600)).toBe('1h');
    expect(formatDuration(24000)).toBe('6h 40m');
    expect(formatDuration(24000, 'id')).toBe('6j 40m');
  });

  it('formats chapter clocks', () => {
    expect(formatClock(0)).toBe('00:00');
    expect(formatClock(90)).toBe('01:30');
    expect(formatClock(3700)).toBe('1:01:40');
  });

  it('formats rupiah prices', () => {
    expect(formatIdr(149000)).toBe('Rp 149.000');
    expect(formatIdr(0)).toBe('Rp 0');
  });
});

describe('filterCourses', () => {
  const catalog = [paidCourse, freeCourse];

  it('returns everything without filters', () => {
    expect(filterCourses(catalog, {})).toHaveLength(2);
  });

  it('splits free and paid courses', () => {
    expect(filterCourses(catalog, { access: 'free' })).toEqual([freeCourse]);
    expect(filterCourses(catalog, { access: 'paid' })).toEqual([paidCourse]);
  });

  it('filters by level, track and interview intent', () => {
    expect(filterCourses(catalog, { level: 'beginner' })).toEqual([paidCourse]);
    expect(filterCourses(catalog, { track: 'interview' })).toEqual([freeCourse]);
    expect(filterCourses(catalog, { interview: true })).toEqual([freeCourse]);
  });
});

describe('course catalog data', () => {
  it('ships a non empty catalogue', () => {
    expect(courseList.length).toBeGreaterThan(0);
  });

  it('uses unique slugs and video ids', () => {
    const slugs = courseList.map((course) => course.slug);
    const videos = courseList.flatMap((course) => course.chapters.map((item) => item.youtubeId));
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(new Set(videos).size).toBe(videos.length);
  });

  it('gives every chapter a transcript and a numbered id', () => {
    courseList.forEach((course) => {
      course.chapters.forEach((item, index) => {
        expect(item.number).toBe(index + 1);
        expect(item.id).toBe(`${course.slug}-${String(index + 1).padStart(2, '0')}`);
        expect(item.transcript.length).toBeGreaterThan(0);
      });
    });
  });
});

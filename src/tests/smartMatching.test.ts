import { describe, expect, it } from 'vitest';
import {
  EMPTY_MATCH_FILTERS,
  filterRecommendedJobs,
  matchReasonsFor,
  uniqueCities,
} from '../lib/smartMatching';
import type { RecommendedJob, User } from '../services/types';

const jobs: RecommendedJob[] = [
  {
    id: 'job-2',
    index: 2,
    title: { en: 'Data Analyst Intern', id: 'Magang Analis Data' },
    type: 'internship',
    site: 'onsite',
    position: 'intern',
    city: 'Jakarta Selatan',
    salaryMin: 5_000_000,
    salaryMax: 7_000_000,
    postedAt: '2026-12-10T00:00:00Z',
    company: { id: 'c-2', name: 'Nusantara Pay', initials: 'NP', logoUrl: null },
  },
  {
    id: 'job-1',
    index: 1,
    title: { en: 'Junior Frontend Engineer', id: 'Insinyur Frontend Junior' },
    type: 'full-time',
    site: 'remote',
    position: 'entry',
    city: 'Bandung',
    salaryMin: 10_000_000,
    salaryMax: 15_000_000,
    postedAt: '2026-12-11T00:00:00Z',
    company: { id: 'c-1', name: 'KopiCloud', initials: 'KC', logoUrl: null },
  },
];

const user: User = {
  name: 'Andi Pratama',
  city: 'Bandung',
  positions: ['Frontend Developer'],
  expected_salary: 12_000_000,
};

describe('smartMatching helpers', () => {
  it('computes honest match reasons from user profile and job fields', () => {
    expect(matchReasonsFor(jobs[1], user)).toEqual(['role', 'city', 'salary']);
    expect(matchReasonsFor(jobs[0], user)).toEqual([]);
    expect(matchReasonsFor(jobs[1], null)).toEqual([]);
  });

  it('sorts recommendations by backend index and filters by city, type, site, and salary', () => {
    const sorted = filterRecommendedJobs(jobs, EMPTY_MATCH_FILTERS);
    expect(sorted.map((job) => job.id)).toEqual(['job-1', 'job-2']);

    expect(
      filterRecommendedJobs(jobs, { ...EMPTY_MATCH_FILTERS, city: 'Bandung' }).map((j) => j.id),
    ).toEqual(['job-1']);

    expect(
      filterRecommendedJobs(jobs, { ...EMPTY_MATCH_FILTERS, type: 'internship' }).map((j) => j.id),
    ).toEqual(['job-2']);

    expect(
      filterRecommendedJobs(jobs, { ...EMPTY_MATCH_FILTERS, site: 'remote' }).map((j) => j.id),
    ).toEqual(['job-1']);

    expect(
      filterRecommendedJobs(jobs, { ...EMPTY_MATCH_FILTERS, minSalary: 10_000_000 }).map(
        (j) => j.id,
      ),
    ).toEqual(['job-1']);
  });

  it('returns sorted unique cities from recommendations', () => {
    expect(uniqueCities(jobs)).toEqual(['Bandung', 'Jakarta Selatan']);
  });
});

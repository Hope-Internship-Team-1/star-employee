import type { EmploymentType, RecommendedJob, User, WorkSite } from '../services/types';

export type MatchReasonKey = 'role' | 'city' | 'salary';

export interface SmartMatchingFilters {
  city: string;
  minSalary: number;
  type: EmploymentType | '';
  site: WorkSite | '';
}

export const EMPTY_MATCH_FILTERS: SmartMatchingFilters = {
  city: '',
  minSalary: 0,
  type: '',
  site: '',
};

function tokenize(value: string): string[] {
  return value
    .toLowerCase()
    .split(/[^a-z0-9]+/i)
    .filter((word) => word.length >= 2);
}

export function matchReasonsFor(
  job: RecommendedJob,
  user: User | null | undefined,
): MatchReasonKey[] {
  if (!user) return [];
  const reasons: MatchReasonKey[] = [];

  if (user.positions && user.positions.length > 0) {
    const titleWords = new Set([...tokenize(job.title.en), ...tokenize(job.title.id)]);
    const roleMatch = user.positions.some((position) =>
      tokenize(position).some((word) => titleWords.has(word)),
    );
    if (roleMatch) reasons.push('role');
  }

  if (user.city && job.city) {
    const userCity = user.city.trim().toLowerCase();
    const jobCity = job.city.trim().toLowerCase();
    if (userCity && (jobCity.includes(userCity) || userCity.includes(jobCity))) {
      reasons.push('city');
    }
  }

  if (user.expected_salary && user.expected_salary > 0) {
    const ceiling = job.salaryMax ?? job.salaryMin;
    if (ceiling != null && ceiling >= user.expected_salary) {
      reasons.push('salary');
    }
  }

  return reasons;
}

export function uniqueCities(jobs: RecommendedJob[]): string[] {
  return [...new Set(jobs.map((job) => job.city).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b),
  );
}

export function filterRecommendedJobs(
  jobs: RecommendedJob[],
  filters: SmartMatchingFilters,
): RecommendedJob[] {
  return [...jobs]
    .filter((job) => {
      if (filters.city && job.city !== filters.city) return false;
      if (filters.type && job.type !== filters.type) return false;
      if (filters.site && job.site !== filters.site) return false;
      if (filters.minSalary > 0) {
        const ceiling = job.salaryMax ?? job.salaryMin;
        if (ceiling == null || ceiling < filters.minSalary) return false;
      }
      return true;
    })
    .sort((a, b) => a.index - b.index);
}

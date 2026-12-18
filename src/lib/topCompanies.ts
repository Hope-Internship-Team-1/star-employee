import type { Company } from '../services/types';

export function topCompaniesByRoles(companies: Company[], count: number): Company[] {
  return [...companies].sort((a, b) => b.openRoles - a.openRoles).slice(0, Math.max(0, count));
}

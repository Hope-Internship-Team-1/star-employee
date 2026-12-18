import { describe, expect, it } from 'vitest';
import { filterCompanies } from '../lib/companyFilters';
import type { Company } from '../services/types';

const base = {
  initials: 'AC',
  logoUrl: null,
  industry: 'technology',
  since: '2010',
  about: null,
  openRoles: 1,
} satisfies Partial<Company>;

const companies: Company[] = [
  { ...base, id: '1', name: 'Alpha', city: 'Bandung', provinceId: 'jawa-barat', scale: '50-200' },
  {
    ...base,
    id: '2',
    name: 'Beta',
    city: 'Jakarta Selatan',
    provinceId: 'dki-jakarta',
    scale: '200-1000',
  },
  { ...base, id: '3', name: 'Gamma', city: 'Bandung', provinceId: 'jawa-barat', scale: '200-1000' },
];

describe('filterCompanies', () => {
  it('returns all companies when no filters are set', () => {
    expect(filterCompanies(companies, {})).toHaveLength(3);
  });

  it('filters by province and city', () => {
    const result = filterCompanies(companies, { province: 'jawa-barat', city: 'Bandung' });
    expect(result.map((company) => company.id)).toEqual(['1', '3']);
  });

  it('filters by scale and combines filters', () => {
    const result = filterCompanies(companies, {
      province: 'jawa-barat',
      city: 'Bandung',
      scale: '200-1000',
    });
    expect(result.map((company) => company.id)).toEqual(['3']);
  });
});

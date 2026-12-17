import { describe, expect, it } from 'vitest';
import { topCompaniesByRoles } from '../lib/topCompanies';
import type { Company } from '../services/types';

function company(id: string, openRoles: number): Company {
  return {
    id,
    name: id,
    initials: id.slice(0, 2).toUpperCase(),
    logoUrl: null,
    city: 'Jakarta',
    provinceId: 'dki-jakarta',
    industry: 'technology',
    scale: '1-10',
    since: '2020',
    about: null,
    openRoles,
  };
}

describe('topCompaniesByRoles', () => {
  const list = [company('low', 1), company('high', 9), company('mid', 4)];

  it('orders companies by most open roles first', () => {
    expect(topCompaniesByRoles(list, 3).map((item) => item.id)).toEqual(['high', 'mid', 'low']);
  });

  it('returns at most the requested count', () => {
    expect(topCompaniesByRoles(list, 2).map((item) => item.id)).toEqual(['high', 'mid']);
  });

  it('does not mutate the original list', () => {
    topCompaniesByRoles(list, 2);
    expect(list.map((item) => item.id)).toEqual(['low', 'high', 'mid']);
  });
});

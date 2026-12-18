import type { Company } from '../services/types';

export interface CompanyFilter {
  province?: string;
  city?: string;
  scale?: string;
}

export function filterCompanies(companies: Company[], filter: CompanyFilter): Company[] {
  return companies.filter(
    (company) =>
      (!filter.province || company.provinceId === filter.province) &&
      (!filter.city || company.city === filter.city) &&
      (!filter.scale || company.scale === filter.scale),
  );
}

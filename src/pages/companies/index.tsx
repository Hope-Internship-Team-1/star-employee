import { useEffect, useState } from 'react';
import Container from '../../components/Container';
import CompanyCard from '../../components/CompanyCard';
import { format, useMessages } from '../../i18n';
import { filterCompanies } from '../../lib/companyFilters';
import { PROVINCES, citiesOf } from '../../lib/geo';
import { INDUSTRIES, PAGE_SIZE } from '../../services/types';
import type { Company, Industry } from '../../services/types';
import { listCompanies, peekCompanies } from '../../services/jobs';

const SKELETON_ROWS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const SCALE_OPTIONS = ['0-20', '20-50', '50-200', '200-1000', '1000+'] as const;
const selectClassName =
  'w-full cursor-pointer rounded-control border border-outline bg-surface-raised px-grid-3 py-grid-2 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-50';

function pageWindow(current: number, total: number, size = 5): number[] {
  const end = Math.min(total, Math.max(current + Math.floor(size / 2), size));
  const start = Math.max(1, end - size + 1);
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

export default function CompaniesPage() {
  const t = useMessages();
  const [industry, setIndustry] = useState<Industry | ''>('');
  const [province, setProvince] = useState('');
  const [city, setCity] = useState('');
  const [scale, setScale] = useState('');
  const [page, setPage] = useState(1);
  const cachedRows = peekCompanies({ industry });
  const [fetched, setFetched] = useState<{ industry: Industry | ''; rows: Company[] } | null>(null);

  const rows = cachedRows ?? fetched?.rows ?? null;
  const fetching = !cachedRows && fetched?.industry !== industry;

  useEffect(() => {
    if (cachedRows) return;
    let active = true;

    listCompanies({ industry })
      .catch(() => [])
      .then((companies) => {
        if (active) setFetched({ industry, rows: companies });
      });

    return () => {
      active = false;
    };
  }, [industry, cachedRows]);

  const filteredRows = rows ? filterCompanies(rows, { province, city, scale }) : null;
  const total = filteredRows?.length ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = (filteredRows ?? []).slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const cityOptions = citiesOf(province || undefined);
  const hasFilters = industry !== '' || province !== '' || city !== '' || scale !== '';

  const resetFilters = () => {
    setIndustry('');
    setProvince('');
    setCity('');
    setScale('');
    setPage(1);
  };

  return (
    <div className="es-page-enter flex flex-col">
      <section className="relative overflow-hidden border-b border-outline bg-primary text-on-primary">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 text-on-primary/15"
        >
          <svg
            width="240"
            height="240"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.6"
          >
            <path d="M12 1.5L14.85 9.15L22.5 12L14.85 14.85L12 22.5L9.15 14.85L1.5 12L9.15 9.15L12 1.5Z" />
          </svg>
        </div>
        <Container className="relative flex flex-col justify-between gap-grid-4 py-card-pad-lg sm:flex-row sm:items-end sm:py-section-sm">
          <h1 className="font-page text-page-lg-mobile text-on-primary sm:text-page-lg">
            {t.companies.title}
          </h1>
        </Container>
      </section>

      <Container className="flex flex-col gap-section-sm py-section-sm sm:py-section-md">
        <div className="rounded-card border border-outline bg-dark-tan p-card-pad">
          <div className="flex flex-wrap items-end gap-grid-4">
            <div className="flex min-w-[180px] flex-1 flex-col gap-grid-1">
              <label
                htmlFor="companies-industry"
                className="font-meta text-meta-sm text-on-surface"
              >
                {t.companies.filterIndustry}
              </label>
              <select
                id="companies-industry"
                value={industry}
                onChange={(event) => {
                  setIndustry(event.target.value as Industry | '');
                  setPage(1);
                }}
                className={selectClassName}
              >
                <option value="">{t.jobs.all}</option>
                {INDUSTRIES.map((option) => (
                  <option key={option} value={option}>
                    {t.enums.industry[option]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex min-w-[180px] flex-1 flex-col gap-grid-1">
              <label
                htmlFor="companies-province"
                className="font-meta text-meta-sm text-on-surface"
              >
                {t.companies.filterProvince}
              </label>
              <select
                id="companies-province"
                value={province}
                onChange={(event) => {
                  setProvince(event.target.value);
                  setCity('');
                  setPage(1);
                }}
                className={selectClassName}
              >
                <option value="">{t.jobs.all}</option>
                {PROVINCES.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex min-w-[180px] flex-1 flex-col gap-grid-1">
              <label htmlFor="companies-city" className="font-meta text-meta-sm text-on-surface">
                {t.companies.filterCity}
              </label>
              <select
                id="companies-city"
                value={city}
                onChange={(event) => {
                  setCity(event.target.value);
                  setPage(1);
                }}
                className={selectClassName}
                disabled={cityOptions.length === 0}
              >
                <option value="">{t.jobs.all}</option>
                {cityOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex min-w-[180px] flex-1 flex-col gap-grid-1">
              <label htmlFor="companies-scale" className="font-meta text-meta-sm text-on-surface">
                {t.companies.filterSize}
              </label>
              <select
                id="companies-scale"
                value={scale}
                onChange={(event) => {
                  setScale(event.target.value);
                  setPage(1);
                }}
                className={selectClassName}
              >
                <option value="">{t.jobs.all}</option>
                {SCALE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {t.enums.scale[option]}
                  </option>
                ))}
              </select>
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-10 shrink-0 rounded-control border border-outline bg-surface-raised px-grid-4 py-grid-2 font-label text-label-md text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle"
              >
                {t.jobs.reset}
              </button>
            )}
          </div>
        </div>

        {filteredRows !== null && total === 0 ? (
          <div className="flex flex-col items-start gap-grid-3 rounded-card border border-outline p-card-pad-lg">
            <p className="font-body text-body-md text-text-secondary">{t.companies.empty}</p>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-control border border-outline bg-surface-raised px-grid-4 py-grid-2 font-label text-label-md text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle"
              >
                {t.jobs.reset}
              </button>
            )}
          </div>
        ) : (
          <>
            <ul
              aria-label={t.companies.title}
              aria-busy={filteredRows === null || fetching}
              className={[
                'divide-y divide-outline border-y border-outline transition-opacity duration-150',
                fetching && filteredRows !== null ? 'opacity-60' : '',
              ].join(' ')}
            >
              {filteredRows === null
                ? SKELETON_ROWS.map((row) => (
                    <li
                      key={row}
                      className="flex animate-pulse items-center gap-grid-4 px-grid-4 py-card-pad"
                    >
                      <span className="h-10 w-10 shrink-0 rounded-control bg-paper-shadow" />
                      <span className="flex min-w-0 flex-1 flex-col gap-grid-1">
                        <span className="h-6 w-48 max-w-full rounded-control bg-paper-shadow" />
                        <span className="h-5 w-64 max-w-full rounded-control bg-surface-subtle" />
                      </span>
                    </li>
                  ))
                : pageRows.map((company) => (
                    <li key={company.id}>
                      <CompanyCard company={company} variant="row" />
                    </li>
                  ))}
            </ul>

            {filteredRows !== null && totalPages > 1 && (
              <nav
                aria-label={t.jobs.pagination}
                className="flex flex-wrap items-center justify-between gap-grid-4 pt-grid-4"
              >
                <div className="flex items-center gap-grid-2 font-mono text-mono-meta">
                  {pageWindow(currentPage, totalPages).map((pageNumber) => {
                    const active = pageNumber === currentPage;
                    return (
                      <button
                        key={pageNumber}
                        type="button"
                        onClick={() => setPage(pageNumber)}
                        aria-current={active ? 'page' : undefined}
                        className={[
                          'border-b-2 pb-grid-1 tabular-nums transition-colors duration-hover-colour ease-hover-colour',
                          active
                            ? 'border-primary text-on-surface'
                            : 'border-transparent text-text-secondary hover:text-on-surface',
                        ].join(' ')}
                      >
                        {pageNumber}
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
                  {format(t.jobs.showing, {
                    from: (currentPage - 1) * PAGE_SIZE + 1,
                    to: (currentPage - 1) * PAGE_SIZE + pageRows.length,
                    total,
                  })}
                </span>
              </nav>
            )}
          </>
        )}
      </Container>
    </div>
  );
}

import { useEffect, useState } from 'react';
import Container from '../../components/Container';
import InstitutionLogo from '../../components/InstitutionLogo';
import { format, useMessages } from '../../i18n';
import { INSTITUTION_TYPES, listInstitutions, peekInstitutions } from '../../services/institutions';
import type { Institution, InstitutionType } from '../../services/institutions';
import { PAGE_SIZE } from '../../services/types';
import type { Page } from '../../services/jobs';

const SKELETON_ROWS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const SEARCH_DELAY_MS = 300;

function pageWindow(current: number, total: number, size = 5): number[] {
  const end = Math.min(total, Math.max(current + Math.floor(size / 2), size));
  const start = Math.max(1, end - size + 1);
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

const controlClassName =
  'w-full rounded-control border border-outline bg-surface-raised px-grid-3 py-grid-2 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none';

export default function InstitutionsPage() {
  const t = useMessages();
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [type, setType] = useState<InstitutionType | ''>('');
  const [page, setPage] = useState(1);

  const query = { q, type, page, pageSize: PAGE_SIZE };
  const cached = peekInstitutions(query);
  const [fetched, setFetched] = useState<{ key: string; data: Page<Institution> } | null>(null);
  const key = JSON.stringify(query);

  const data = cached ?? fetched?.data ?? null;
  const fetching = !cached && fetched?.key !== key;

  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(search.trim());
      setPage(1);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (cached) return;
    let active = true;

    listInstitutions({ q, type, page, pageSize: PAGE_SIZE })
      .catch(() => ({ items: [], total: 0, page, pageSize: PAGE_SIZE, totalPages: 1 }))
      .then((result) => {
        if (active) setFetched({ key, data: result });
      });

    return () => {
      active = false;
    };
  }, [q, type, page, key, cached]);

  const rows = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, data?.totalPages ?? 1);
  const countLabel = format(total === 1 ? t.institutions.countOne : t.institutions.countMany, {
    n: total,
  });
  const filtered = q !== '' || type !== '';

  const reset = () => {
    setSearch('');
    setQ('');
    setType('');
    setPage(1);
  };

  return (
    <Container className="flex flex-col gap-section-sm py-section-md">
      <div className="flex flex-wrap items-baseline gap-grid-4">
        <h1 className="font-page text-page-md text-on-surface">{t.institutions.title}</h1>
        {data !== null && (
          <span className="rounded-control bg-dark-tan px-grid-2 py-grid-1 font-mono text-mono-meta tabular-nums text-on-surface">
            {countLabel}
          </span>
        )}
      </div>

      <div className="flex max-w-4xl flex-col items-stretch gap-grid-3 rounded-card border border-outline bg-dark-tan p-card-pad sm:flex-row sm:items-end">
        <div className="flex min-w-0 flex-1 flex-col gap-grid-1">
          <label htmlFor="institutions-search" className="font-meta text-meta-sm text-on-surface">
            {t.institutions.search}
          </label>
          <input
            id="institutions-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t.institutions.searchPlaceholder}
            className={controlClassName}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-grid-1 sm:w-56">
          <label htmlFor="institutions-type" className="font-meta text-meta-sm text-on-surface">
            {t.institutions.filterType}
          </label>
          <select
            id="institutions-type"
            value={type}
            onChange={(event) => {
              setType(event.target.value as InstitutionType | '');
              setPage(1);
            }}
            className={`${controlClassName} cursor-pointer`}
          >
            <option value="">{t.jobs.all}</option>
            {INSTITUTION_TYPES.map((option) => (
              <option key={option} value={option}>
                {t.institutions.types[option]}
              </option>
            ))}
          </select>
        </div>

        {filtered && (
          <button
            type="button"
            onClick={reset}
            className="shrink-0 rounded-control border border-outline bg-surface-raised px-grid-4 py-grid-2 font-label text-label-md text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle"
          >
            {t.jobs.reset}
          </button>
        )}
      </div>

      {data !== null && rows.length === 0 ? (
        <div className="flex flex-col items-start gap-grid-3 rounded-card border border-outline p-card-pad-lg">
          <p className="font-body text-body-md text-text-secondary">{t.institutions.empty}</p>
          {filtered && (
            <button
              type="button"
              onClick={reset}
              className="rounded-control border border-outline bg-surface-raised px-grid-4 py-grid-2 font-label text-label-md text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle"
            >
              {t.jobs.reset}
            </button>
          )}
        </div>
      ) : (
        <>
          <ul
            aria-label={t.institutions.title}
            aria-busy={data === null || fetching}
            className={[
              'divide-y divide-outline border-y border-outline transition-opacity duration-150',
              fetching && data !== null ? 'opacity-60' : '',
            ].join(' ')}
          >
            {data === null
              ? SKELETON_ROWS.map((row) => (
                  <li
                    key={row}
                    className="flex animate-pulse items-center gap-grid-4 px-grid-4 py-card-pad"
                  >
                    <span className="h-10 w-10 shrink-0 rounded-control bg-paper-shadow" />
                    <span className="flex min-w-0 flex-1 flex-col gap-grid-1">
                      <span className="h-6 w-64 max-w-full rounded-control bg-paper-shadow" />
                      <span className="h-5 w-48 max-w-full rounded-control bg-surface-subtle" />
                    </span>
                  </li>
                ))
              : rows.map((institution) => {
                  const facts = [
                    t.institutions.types[institution.type] ?? institution.type,
                    t.institutions.statuses[institution.status] ?? institution.status,
                    institution.city,
                    institution.province,
                  ].filter(Boolean);

                  return (
                    <li
                      key={institution.id}
                      className="flex items-center justify-between gap-grid-4 px-grid-4 py-card-pad"
                    >
                      <div className="flex min-w-0 items-center gap-grid-4">
                        <InstitutionLogo institution={institution} size="sm" />
                        <div className="flex min-w-0 flex-col gap-grid-1">
                          <span className="truncate font-title text-lead-title text-on-surface">
                            {institution.name}
                            {institution.short_name && (
                              <span className="ml-grid-2 font-mono text-mono-meta text-text-secondary">
                                {institution.short_name}
                              </span>
                            )}
                          </span>
                          <span className="truncate font-body text-body-sm text-text-secondary">
                            {facts.join(' · ')}
                          </span>
                        </div>
                      </div>
                      {institution.website && (
                        <a
                          href={
                            institution.website.startsWith('http')
                              ? institution.website
                              : `https://${institution.website}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 font-label text-label-md text-primary underline-offset-4 hover:underline"
                        >
                          {t.institutions.website}
                        </a>
                      )}
                    </li>
                  );
                })}
          </ul>

          {data !== null && totalPages > 1 && (
            <nav
              aria-label={t.jobs.pagination}
              className="flex flex-wrap items-center justify-between gap-grid-4 pt-grid-4"
            >
              <div className="flex items-center gap-grid-2 font-mono text-mono-meta">
                {pageWindow(page, totalPages).map((pageNumber) => {
                  const active = pageNumber === page;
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
                  from: (page - 1) * PAGE_SIZE + 1,
                  to: (page - 1) * PAGE_SIZE + rows.length,
                  total,
                })}
              </span>
            </nav>
          )}
        </>
      )}
    </Container>
  );
}

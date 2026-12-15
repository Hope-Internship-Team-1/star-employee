import { useState } from 'react';
import { Link } from 'react-router-dom';
import BookmarkButton from '../../components/BookmarkButton';
import CompanyLogo from '../../components/CompanyLogo';
import Container from '../../components/Container';
import { ChevronLeftIcon } from '../../components/Icon';
import { ErrorPanel } from '../../components/StateBlock';
import { useSavedJobs } from '../../hooks/useSavedJobs';
import { format, useLocale, useLocalePath, useMessages } from '../../i18n';
import { formatSalary, postedLabel } from '../../lib/format';
import { encodeJobId } from '../../lib/jobToken';
import { resourcePath } from '../../lib/slug';
import { SAVED_JOBS_PAGE_SIZE, paginateSavedJobs } from '../../services/savedJobs';

export default function SavedJobsPage() {
  const t = useMessages();
  const { locale } = useLocale();
  const path = useLocalePath();
  const { items, loading, error, reload } = useSavedJobs();
  const [requestedPage, setRequestedPage] = useState(1);

  const allItems = items ?? [];
  const slice = paginateSavedJobs(allItems, requestedPage, SAVED_JOBS_PAGE_SIZE);
  const countLabel = format(allItems.length === 1 ? t.savedJobs.countOne : t.savedJobs.countMany, {
    n: allItems.length,
  });

  return (
    <div className="es-page-enter flex flex-col">
      <section className="bg-primary text-on-primary">
        <Container className="flex flex-col gap-grid-4 py-section-sm">
          <div>
            <Link
              to={path('/jobs')}
              className="inline-flex items-center gap-grid-2 rounded-control font-label text-label-md text-on-primary underline-offset-4 transition-colors duration-hover-colour hover:underline"
            >
              <ChevronLeftIcon size={16} />
              <span>{t.savedJobs.backToJobs}</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-baseline gap-grid-4">
            <h1 className="font-page text-page-md text-on-primary">{t.savedJobs.title}</h1>
            {!loading && !error && (
              <span className="rounded-control bg-deep-ink px-grid-2 py-grid-1 font-mono text-mono-meta tabular-nums text-on-deep-ink">
                {countLabel}
              </span>
            )}
          </div>

          <p className="max-w-2xl font-body text-body-md text-on-primary">{t.savedJobs.lead}</p>
        </Container>
      </section>

      <Container className="flex flex-col gap-card-pad py-section-md">
        {error ? (
          <ErrorPanel onRetry={reload} />
        ) : loading ? (
          <div
            aria-busy="true"
            className="divide-y divide-outline overflow-hidden rounded-card border border-outline bg-surface-raised"
          >
            {[0, 1, 2, 3, 4].map((row) => (
              <div
                key={row}
                className="flex items-center justify-between gap-grid-4 px-card-pad py-card-pad"
              >
                <div className="flex min-w-0 flex-1 items-center gap-grid-3">
                  <div className="h-10 w-10 shrink-0 rounded-control bg-paper-shadow" />
                  <div className="flex flex-1 flex-col gap-grid-2">
                    <div className="h-5 w-56 max-w-full rounded-control bg-paper-shadow" />
                    <div className="h-4 w-80 max-w-full rounded-control bg-surface-subtle" />
                  </div>
                </div>
                <div className="h-8 w-24 shrink-0 rounded-control bg-surface-subtle" />
              </div>
            ))}
          </div>
        ) : allItems.length === 0 ? (
          <section className="flex flex-col items-start gap-card-pad rounded-card border border-outline bg-surface-raised p-section-sm">
            <div
              className="inline-flex h-10 w-10 items-center justify-center rounded-control bg-dark-tan text-primary"
              aria-hidden="true"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
            </div>

            <div className="flex max-w-lg flex-col gap-grid-2">
              <h2 className="font-title text-title-md text-on-surface">{t.savedJobs.emptyTitle}</h2>
              <p className="font-body text-body-md text-text-secondary">{t.savedJobs.emptyBody}</p>
            </div>

            <Link
              to={path('/jobs')}
              className="inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-card-pad py-grid-3 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover"
            >
              {t.savedJobs.browseJobs}
            </Link>
          </section>
        ) : (
          <>
            <ul className="divide-y divide-outline overflow-hidden rounded-card border border-outline bg-surface-raised">
              {slice.items.map((job) => {
                const title = job.title[locale] || job.title.en || job.title.id;
                const detailHref = path(`/jobs/${resourcePath(title, job.id)}`);
                const applyHref = path(`/apply/${encodeJobId(job.id)}`);

                return (
                  <li
                    key={job.id}
                    className="flex flex-col justify-between gap-grid-4 px-card-pad py-card-pad transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle sm:flex-row sm:items-center"
                  >
                    <Link
                      to={detailHref}
                      className="flex min-w-0 flex-1 items-start gap-grid-3 rounded-control"
                    >
                      <CompanyLogo company={job.company} size="sm" />
                      <div className="flex min-w-0 flex-col gap-grid-1">
                        <span className="truncate font-title text-title-sm text-on-surface">
                          {title}
                        </span>
                        <span className="font-body text-body-md text-text-secondary">
                          {job.company.name} &middot; {job.city} &middot;{' '}
                          {t.enums.employmentType[job.type]} &middot; {t.enums.site[job.site]}
                          {job.salaryMax != null && (
                            <>
                              {' · '}
                              <span className="font-mono text-mono-meta tabular-nums text-on-surface">
                                {formatSalary(job.salaryMin, job.salaryMax, locale)}
                              </span>
                            </>
                          )}
                        </span>
                      </div>
                    </Link>

                    <div className="flex shrink-0 items-center justify-between gap-card-pad sm:justify-end">
                      <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
                        {postedLabel(job.savedAt || job.postedAt, locale)}
                      </span>
                      <div className="flex items-center gap-grid-3">
                        <Link
                          to={applyHref}
                          className="rounded-control bg-primary px-grid-4 py-grid-2 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover"
                        >
                          {t.savedJobs.applyNow}
                        </Link>
                        <BookmarkButton jobId={job.id} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {slice.totalPages > 1 && (
              <nav
                aria-label={t.savedJobs.pagination}
                className="flex flex-wrap items-center justify-between gap-grid-4 pt-grid-2"
              >
                <div className="flex items-center gap-grid-3 font-mono text-mono-meta">
                  <button
                    type="button"
                    disabled={slice.page <= 1}
                    onClick={() => setRequestedPage(slice.page - 1)}
                    className="rounded-control border border-outline bg-surface-raised px-grid-3 py-grid-1 text-on-surface transition-colors duration-hover-colour hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {t.savedJobs.previous}
                  </button>

                  <div className="flex items-center gap-grid-2">
                    {Array.from({ length: slice.totalPages }, (_, i) => i + 1).map((pageNumber) => {
                      const active = pageNumber === slice.page;
                      return (
                        <button
                          key={pageNumber}
                          type="button"
                          onClick={() => setRequestedPage(pageNumber)}
                          aria-current={active ? 'page' : undefined}
                          className={[
                            'border-b-2 px-grid-1 pb-grid-1 tabular-nums transition-colors duration-hover-colour',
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

                  <button
                    type="button"
                    disabled={slice.page >= slice.totalPages}
                    onClick={() => setRequestedPage(slice.page + 1)}
                    className="rounded-control border border-outline bg-surface-raised px-grid-3 py-grid-1 text-on-surface transition-colors duration-hover-colour hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {t.savedJobs.next}
                  </button>
                </div>

                <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
                  {format(t.savedJobs.showing, {
                    from: slice.from,
                    to: slice.to,
                    total: slice.total,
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

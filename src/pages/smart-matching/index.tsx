import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { COMPLETENESS_GATE } from '../../components/CompletenessMeter';
import Container from '../../components/Container';
import { StarIcon } from '../../components/Icon';
import { ErrorPanel } from '../../components/StateBlock';
import { useResumeStatus } from '../../hooks/useResumeStatus';
import { useSession } from '../../hooks/useSession';
import { format, useLocale, useLocalePath, useMessages } from '../../i18n';
import { formatSalary } from '../../lib/format';
import { encodeJobId } from '../../lib/jobToken';
import { contentModuleProgress } from '../../lib/resumeModules';
import { resourcePath } from '../../lib/slug';
import {
  EMPTY_MATCH_FILTERS,
  filterRecommendedJobs,
  matchReasonsFor,
  uniqueCities,
} from '../../lib/smartMatching';
import type { SmartMatchingFilters } from '../../lib/smartMatching';
import { listRecommendedJobs, peekRecommendedJobs } from '../../services/jobs';
import { EMPLOYMENT_TYPES, SALARY_BANDS } from '../../services/types';
import type { EmploymentType, RecommendedJob, WorkSite } from '../../services/types';

const RECOMMENDATION_LIMIT = 20;
const WORK_SITES: readonly WorkSite[] = ['onsite', 'hybrid', 'remote'];

function rankText(index: number): string {
  return String(Math.max(1, index)).padStart(2, '0');
}

function rankBarWidth(position: number, total: number): number {
  if (total <= 1) return 100;
  return Math.max(25, Math.round(((total - position) / total) * 100));
}

export default function SmartMatchingPage() {
  const t = useMessages();
  const { locale } = useLocale();
  const path = useLocalePath();
  const session = useSession();
  const { status: resume, loading: resumeLoading } = useResumeStatus();

  const percent = Math.min(100, Math.max(0, Math.round(resume.completeness)));
  const meetsGate = percent >= COMPLETENESS_GATE;
  const missingCount = contentModuleProgress(resume.modules).missing.length;

  const [jobs, setJobs] = useState<RecommendedJob[] | null>(
    () => peekRecommendedJobs(RECOMMENDATION_LIMIT) ?? null,
  );
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [filters, setFilters] = useState<SmartMatchingFilters>(EMPTY_MATCH_FILTERS);

  useEffect(() => {
    if (resumeLoading || !meetsGate || !session) return;
    let active = true;

    listRecommendedJobs(RECOMMENDATION_LIMIT)
      .then((next) => {
        if (!active) return;
        setJobs(next);
        setError(false);
      })
      .catch(() => {
        if (active) setError(true);
      });

    return () => {
      active = false;
    };
  }, [resumeLoading, meetsGate, session, attempt]);

  function retry() {
    setError(false);
    setJobs(null);
    setAttempt((n) => n + 1);
  }

  function resetFilters() {
    setFilters(EMPTY_MATCH_FILTERS);
  }

  const allJobs = jobs ?? [];
  const cityOptions = uniqueCities(allJobs);
  const filtered = filterRecommendedJobs(allJobs, filters);
  const topJob = filtered[0] ?? null;
  const restJobs = filtered.slice(1);
  const hasActiveFilters = Boolean(
    filters.city || filters.minSalary > 0 || filters.type || filters.site,
  );

  const loading = resumeLoading || (meetsGate && jobs === null && !error);
  const countLabel = format(
    allJobs.length === 1 ? t.smartMatching.countOne : t.smartMatching.countMany,
    { n: allJobs.length },
  );

  return (
    <Container className="es-page-enter flex flex-col gap-section-sm py-section-md">
      <div className="flex flex-wrap items-baseline justify-between gap-grid-4">
        <div className="flex flex-wrap items-baseline gap-grid-4">
          <h1 className="font-page text-page-lg-mobile text-on-surface lg:text-page-lg">
            {t.smartMatching.title}
          </h1>
          {!loading && meetsGate && !error && (
            <span className="rounded-control bg-dark-tan px-grid-3 py-grid-1 font-mono text-mono-meta tabular-nums text-on-surface">
              {countLabel}
            </span>
          )}
        </div>
        <Link
          to={path('/my-resume')}
          className="font-label text-label-md text-primary underline underline-offset-4 transition-colors duration-hover-colour hover:text-primary-hover"
        >
          {t.smartMatching.updateIntention}
        </Link>
      </div>

      {error ? (
        <ErrorPanel onRetry={retry} />
      ) : loading ? (
        <div
          aria-busy="true"
          className="grid grid-cols-1 items-start gap-section-md lg:grid-cols-12"
        >
          <div className="flex flex-col gap-card-pad rounded-card border border-outline bg-surface-raised p-card-pad lg:col-span-3">
            <div className="h-5 w-24 rounded-control bg-paper-shadow" />
            <div className="h-10 w-full rounded-control bg-surface-subtle" />
            <div className="h-10 w-full rounded-control bg-surface-subtle" />
            <div className="h-10 w-full rounded-control bg-surface-subtle" />
          </div>
          <div className="flex flex-col gap-card-pad lg:col-span-9">
            <div className="flex flex-col gap-grid-3 rounded-card border border-outline bg-surface-raised p-card-pad-lg">
              <div className="h-5 w-32 rounded-control bg-paper-shadow" />
              <div className="h-8 w-80 max-w-full rounded-control bg-paper-shadow" />
              <div className="h-5 w-64 max-w-full rounded-control bg-surface-subtle" />
            </div>
            <div className="flex flex-col divide-y divide-outline rounded-card border border-outline bg-surface-raised">
              {[0, 1, 2].map((row) => (
                <div key={row} className="flex flex-col gap-grid-2 p-card-pad">
                  <div className="h-5 w-56 rounded-control bg-paper-shadow" />
                  <div className="h-4 w-72 rounded-control bg-surface-subtle" />
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : !meetsGate ? (
        <section className="flex flex-col items-center gap-card-pad rounded-card border border-outline bg-surface-raised p-section-md text-center sm:p-section-lg">
          <span className="text-primary" aria-hidden="true">
            <StarIcon size={40} />
          </span>
          <h2 className="font-title text-title-md text-on-surface">
            {t.smartMatching.lockedTitle}
          </h2>
          <p className="max-w-md font-body text-body-md text-text-secondary">
            {format(t.smartMatching.lockedBody, { percent, missing: missingCount })}
          </p>
          <Link
            to={path('/my-resume')}
            className="inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-card-pad py-grid-3 font-label text-label-md text-on-primary transition-colors duration-hover-colour hover:bg-primary-hover"
          >
            {t.smartMatching.completeResume}
          </Link>
        </section>
      ) : allJobs.length === 0 ? (
        <section className="flex flex-col items-center gap-card-pad rounded-card border border-outline bg-surface-raised p-section-md text-center sm:p-section-lg">
          <span className="text-primary" aria-hidden="true">
            <StarIcon size={40} />
          </span>
          <h2 className="font-title text-title-md text-on-surface">{t.smartMatching.emptyTitle}</h2>
          <p className="max-w-md font-body text-body-md text-text-secondary">
            {t.smartMatching.emptyBody}
          </p>
          <Link
            to={path('/jobs')}
            className="inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-card-pad py-grid-3 font-label text-label-md text-on-primary transition-colors duration-hover-colour hover:bg-primary-hover"
          >
            {t.smartMatching.browseJobs}
          </Link>
        </section>
      ) : (
        <div className="grid grid-cols-1 items-start gap-section-md lg:grid-cols-12">
          <aside
            aria-label={t.smartMatching.filters}
            className="flex flex-col gap-card-pad rounded-card border border-outline bg-surface-raised p-card-pad lg:sticky lg:top-28 lg:col-span-3"
          >
            <div className="flex items-center justify-between gap-grid-2">
              <h2 className="font-title text-title-sm text-on-surface">
                {t.smartMatching.filters}
              </h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="font-mono text-mono-meta text-primary underline-offset-4 hover:underline"
                >
                  {t.smartMatching.reset}
                </button>
              )}
            </div>

            <div className="flex flex-col gap-grid-2">
              <label htmlFor="match-city" className="font-label text-label-md text-on-surface">
                {t.smartMatching.city}
              </label>
              <select
                id="match-city"
                value={filters.city}
                onChange={(event) => setFilters((prev) => ({ ...prev, city: event.target.value }))}
                className="min-h-11 cursor-pointer rounded-control border border-outline bg-surface px-grid-3 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="">{t.smartMatching.allCities}</option>
                {cityOptions.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-grid-2">
              <label htmlFor="match-salary" className="font-label text-label-md text-on-surface">
                {t.smartMatching.minSalary}
              </label>
              <select
                id="match-salary"
                value={filters.minSalary}
                onChange={(event) =>
                  setFilters((prev) => ({ ...prev, minSalary: Number(event.target.value) }))
                }
                className="min-h-11 cursor-pointer rounded-control border border-outline bg-surface px-grid-3 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none"
              >
                <option value={0}>{t.smartMatching.all}</option>
                {SALARY_BANDS.map((band) => (
                  <option key={band} value={band}>
                    {locale === 'id' ? `Rp${band / 1_000_000} jt+` : `IDR ${band / 1_000_000}M+`}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-grid-2">
              <label htmlFor="match-type" className="font-label text-label-md text-on-surface">
                {t.smartMatching.jobType}
              </label>
              <select
                id="match-type"
                value={filters.type}
                onChange={(event) =>
                  setFilters((prev) => ({
                    ...prev,
                    type: event.target.value as EmploymentType | '',
                  }))
                }
                className="min-h-11 cursor-pointer rounded-control border border-outline bg-surface px-grid-3 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="">{t.smartMatching.all}</option>
                {EMPLOYMENT_TYPES.map((option) => (
                  <option key={option} value={option}>
                    {t.enums.employmentType[option]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-grid-2">
              <label htmlFor="match-site" className="font-label text-label-md text-on-surface">
                {t.smartMatching.workSite}
              </label>
              <select
                id="match-site"
                value={filters.site}
                onChange={(event) =>
                  setFilters((prev) => ({ ...prev, site: event.target.value as WorkSite | '' }))
                }
                className="min-h-11 cursor-pointer rounded-control border border-outline bg-surface px-grid-3 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="">{t.smartMatching.all}</option>
                {WORK_SITES.map((option) => (
                  <option key={option} value={option}>
                    {t.enums.site[option]}
                  </option>
                ))}
              </select>
            </div>
          </aside>

          <div className="flex min-w-0 flex-col gap-card-pad lg:col-span-9">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-start gap-grid-3 rounded-card border border-outline bg-surface-raised p-card-pad-lg">
                <p className="font-body text-body-md text-text-secondary">
                  {t.smartMatching.filterEmpty}
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="min-h-11 rounded-control border border-outline bg-surface px-grid-4 py-grid-2 font-label text-label-md text-on-surface transition-colors duration-hover-colour hover:bg-surface-subtle"
                >
                  {t.smartMatching.resetFilters}
                </button>
              </div>
            ) : (
              <>
                {topJob && (
                  <TopMatchCard
                    job={topJob}
                    reasons={matchReasonsFor(topJob, session)}
                    locale={locale}
                  />
                )}

                {restJobs.length > 0 && (
                  <ul className="divide-y divide-outline overflow-hidden rounded-card border border-outline bg-surface-raised">
                    {restJobs.map((job, idx) => {
                      const title = job.title[locale] || job.title.en || job.title.id;
                      const detailHref = path(`/jobs/${resourcePath(title, job.id)}`);
                      const applyHref = path(`/apply/${encodeJobId(job.id)}`);
                      const reasons = matchReasonsFor(job, session);
                      const barPct = rankBarWidth(idx + 1, filtered.length);
                      const metaParts = [
                        job.company.name,
                        job.city,
                        t.enums.site[job.site],
                        job.salaryMax != null
                          ? formatSalary(job.salaryMin, job.salaryMax, locale)
                          : null,
                        ...reasons.map((key) => t.smartMatching.reasons[key]),
                      ].filter(Boolean);

                      return (
                        <li
                          key={job.id}
                          className="flex flex-col justify-between gap-grid-4 p-card-pad transition-all duration-hover-colour ease-hover-colour hover:translate-x-[2px] hover:bg-surface-subtle sm:flex-row sm:items-center"
                        >
                          <div className="flex min-w-0 flex-1 flex-col gap-grid-2">
                            <div className="flex items-center gap-grid-3">
                              <span className="shrink-0 font-mono text-mono-meta tabular-nums text-primary">
                                {format(t.smartMatching.rankNumber, { rank: rankText(job.index) })}
                              </span>
                              <Link
                                to={detailHref}
                                className="truncate font-title text-title-sm text-on-surface hover:text-primary"
                              >
                                {title}
                              </Link>
                            </div>

                            <div className="h-1.5 w-48 overflow-hidden rounded-control bg-dark-tan/35">
                              <div className="h-full bg-primary" style={{ width: `${barPct}%` }} />
                            </div>

                            <p className="font-body text-body-sm text-text-secondary">
                              {metaParts.join(' · ')}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-grid-3">
                            <Link
                              to={detailHref}
                              className="inline-flex min-h-10 items-center justify-center rounded-control border border-outline bg-surface px-grid-3 py-grid-2 font-label text-label-md text-on-surface transition-colors duration-hover-colour hover:bg-surface-raised"
                            >
                              {t.smartMatching.inspectRole}
                            </Link>
                            <Link
                              to={applyHref}
                              className="inline-flex min-h-10 items-center justify-center rounded-control bg-primary px-grid-4 py-grid-2 font-label text-label-md text-on-primary transition-colors duration-hover-colour hover:bg-primary-hover"
                            >
                              {t.smartMatching.apply}
                            </Link>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </Container>
  );
}

function TopMatchCard({
  job,
  reasons,
  locale,
}: {
  job: RecommendedJob;
  reasons: Array<'role' | 'city' | 'salary'>;
  locale: 'en' | 'id';
}) {
  const t = useMessages();
  const path = useLocalePath();
  const title = job.title[locale] || job.title.en || job.title.id;
  const detailHref = path(`/jobs/${resourcePath(title, job.id)}`);
  const applyHref = path(`/apply/${encodeJobId(job.id)}`);

  const metaParts = [
    job.company.name,
    job.city,
    t.enums.employmentType[job.type],
    t.enums.site[job.site],
    job.salaryMax != null ? formatSalary(job.salaryMin, job.salaryMax, locale) : null,
  ].filter(Boolean);

  return (
    <article className="flex flex-col gap-card-pad rounded-card border border-outline bg-surface-raised p-card-pad-lg">
      <div className="flex flex-wrap items-start justify-between gap-card-pad">
        <div className="flex min-w-0 flex-1 flex-col gap-grid-2">
          <span className="font-mono text-mono-meta text-primary">{t.smartMatching.topMatch}</span>
          <h2 className="font-page text-page-md text-on-surface">{title}</h2>
          <p className="font-body text-body-md text-text-secondary">{metaParts.join(' · ')}</p>
        </div>

        <div className="flex shrink-0 flex-col items-end">
          <span className="font-mono text-[56px] leading-none tracking-[-0.03em] tabular-nums text-primary sm:text-[72px]">
            {format(t.smartMatching.rankNumber, { rank: rankText(job.index) })}
          </span>
          <span className="font-mono text-mono-meta text-text-secondary">
            {t.smartMatching.rankLabel}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-grid-2">
        {reasons.map((key) => (
          <span
            key={key}
            className="rounded-control bg-dark-tan px-grid-3 py-grid-1 font-meta text-meta-sm text-on-surface"
          >
            {t.smartMatching.reasons[key]}
          </span>
        ))}
        <span className="rounded-control bg-surface-subtle px-grid-3 py-grid-1 font-meta text-meta-sm text-text-secondary">
          {t.enums.employmentType[job.type]}
        </span>
        <span className="rounded-control bg-surface-subtle px-grid-3 py-grid-1 font-meta text-meta-sm text-text-secondary">
          {t.enums.site[job.site]}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-grid-4 border-t border-outline pt-grid-3">
        <Link
          to={detailHref}
          className="font-label text-label-md text-on-surface underline underline-offset-4 transition-colors duration-hover-colour hover:text-primary"
        >
          {t.smartMatching.inspectRole}
        </Link>
        <Link
          to={applyHref}
          className="inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-card-pad py-grid-2 font-label text-label-md text-on-primary transition-colors duration-hover-colour hover:bg-primary-hover"
        >
          {t.smartMatching.applyNow}
        </Link>
      </div>
    </article>
  );
}

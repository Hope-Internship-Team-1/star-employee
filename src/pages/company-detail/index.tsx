import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import BookmarkButton from '../../components/BookmarkButton';
import CompanyLogo from '../../components/CompanyLogo';
import CompanyMap from '../../components/CompanyMap';
import Container from '../../components/Container';
import { ChevronLeftIcon, MapPinIcon, StarIcon } from '../../components/Icon';
import ShareExperienceModal from '../../components/ShareExperienceModal';
import type { ReviewTarget } from '../../components/ShareExperienceModal';
import { ErrorPanel } from '../../components/StateBlock';
import { format, useLocale, useLocalePath, useMessages } from '../../i18n';
import { formatSalary } from '../../lib/format';
import { encodeJobId } from '../../lib/jobToken';
import { idFromResourcePath, resourcePath } from '../../lib/slug';
import { listCompanyInterviewExperiences } from '../../services/interviewExperiences';
import type {
  InterviewExperienceListResponse,
  InterviewExperienceTag,
} from '../../services/interviewExperiences';
import {
  getCompany,
  listCompanies,
  listJobsOfCompany,
  peekCompany,
  peekJobsOfCompany,
} from '../../services/jobs';
import type { Company, Job } from '../../services/types';

const TOP_JOBS_LIMIT = 3;
const JOBS_PAGE_SIZE = 5;
const REVIEWS_PAGE_SIZE = 6;
const SIMILAR_LIMIT = 3;
const STAR_VALUES = [1, 2, 3, 4, 5] as const;

function formatReviewDate(value: string, locale: 'en' | 'id'): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export default function CompanyPage() {
  const t = useMessages();
  const { locale } = useLocale();
  const path = useLocalePath();
  const { companyId } = useParams();

  const id = idFromResourcePath(companyId);
  const cachedCompany = id ? peekCompany(id) : undefined;
  const cachedJobs = id ? peekJobsOfCompany(id) : undefined;

  const [loaded, setLoaded] = useState<{
    id: string;
    company: Company | null;
    jobs: Job[];
  } | null>(null);

  const [jobsPageState, setJobsPageState] = useState<{ companyId: string; page: number }>({
    companyId: id ?? '',
    page: 1,
  });

  const [reviewsState, setReviewsState] = useState<{
    companyId: string;
    page: number;
    data: InterviewExperienceListResponse | null;
    error: boolean;
  } | null>(null);
  const [reviewsPageState, setReviewsPageState] = useState<{ companyId: string; page: number }>({
    companyId: id ?? '',
    page: 1,
  });
  const [reviewsAttempt, setReviewsAttempt] = useState(0);

  const [similarState, setSimilarState] = useState<{
    companyId: string;
    items: Company[];
  } | null>(null);

  const [reviewTarget, setReviewTarget] = useState<ReviewTarget | null>(null);

  const current = loaded?.id === id ? loaded : null;
  const company = !id ? null : (cachedCompany ?? (current ? current.company : undefined));
  const jobs = cachedJobs ?? current?.jobs ?? [];
  const jobsPage = jobsPageState.companyId === id ? jobsPageState.page : 1;
  const reviewsPage = reviewsPageState.companyId === id ? reviewsPageState.page : 1;

  const reviewsMatch =
    reviewsState && reviewsState.companyId === id && reviewsState.page === reviewsPage
      ? reviewsState
      : null;
  const reviewsData = reviewsMatch?.data ?? null;
  const reviewsError = reviewsMatch?.error ?? false;
  const reviewsLoading = Boolean(company) && !reviewsMatch;
  const similarCompanies = similarState && similarState.companyId === id ? similarState.items : [];

  useEffect(() => {
    if (!id) return;
    if (cachedCompany && cachedJobs) return;
    let active = true;

    (async () => {
      const found = cachedCompany ?? (await getCompany(id).catch(() => undefined));
      if (!active) return;

      if (!found) {
        setLoaded({ id, company: null, jobs: [] });
        return;
      }

      setLoaded({ id, company: found, jobs: peekJobsOfCompany(found.id) ?? [] });

      const open = await listJobsOfCompany(found.id).catch(() => []);
      if (active) {
        setLoaded({ id, company: found, jobs: open });
      }
    })();

    return () => {
      active = false;
    };
  }, [id, cachedCompany, cachedJobs]);

  useEffect(() => {
    if (!company) return;
    let active = true;

    listCompanyInterviewExperiences(company.id, {
      page: reviewsPage,
      pageSize: REVIEWS_PAGE_SIZE,
    })
      .then((data) => {
        if (active) {
          setReviewsState({ companyId: company.id, page: reviewsPage, data, error: false });
        }
      })
      .catch(() => {
        if (active) {
          setReviewsState({ companyId: company.id, page: reviewsPage, data: null, error: true });
        }
      });

    return () => {
      active = false;
    };
  }, [company, reviewsPage, reviewsAttempt]);

  useEffect(() => {
    if (!company) return;
    let active = true;

    listCompanies({ industry: company.industry })
      .then((list) => {
        if (!active) return;
        const others = list.filter((item) => item.id !== company.id).slice(0, SIMILAR_LIMIT);
        setSimilarState({ companyId: company.id, items: others });
      })
      .catch(() => {
        if (active) setSimilarState({ companyId: company.id, items: [] });
      });

    return () => {
      active = false;
    };
  }, [company]);

  if (company === undefined) {
    return (
      <Container className="py-section-md">
        <div className="flex animate-pulse flex-col gap-card-pad-lg" aria-busy="true">
          <span role="status" className="sr-only">
            {t.state.loading}
          </span>
          <div className="h-5 w-36 rounded-control bg-surface-subtle" />
          <div className="h-44 rounded-card border border-outline bg-surface-raised" />
          <div className="h-48 rounded-card border border-outline bg-surface-raised" />
          <div className="h-40 rounded-card border border-outline bg-surface-raised" />
        </div>
      </Container>
    );
  }

  if (company === null) {
    return (
      <Container className="py-section-md">
        <div className="flex flex-col items-start gap-grid-3 rounded-card border border-outline bg-surface-raised p-card-pad-lg">
          <h1 className="font-title text-title-md text-on-surface">{t.companies.empty}</h1>
          <Link
            to={path('/companies')}
            className="rounded-control bg-surface-subtle px-card-pad py-grid-2 font-label text-label-md text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:bg-tan-soft"
          >
            {t.companies.title}
          </Link>
        </div>
      </Container>
    );
  }

  const rolesLabel = (count: number) =>
    format(count === 1 ? t.companies.openRolesOne : t.companies.openRolesMany, { n: count });

  const about = company.about?.[locale];
  const topJobs = jobs.slice(0, TOP_JOBS_LIMIT);

  const jobsTotalPages = Math.max(1, Math.ceil(jobs.length / JOBS_PAGE_SIZE));
  const safeJobsPage = Math.min(Math.max(1, jobsPage), jobsTotalPages);
  const jobsStart = (safeJobsPage - 1) * JOBS_PAGE_SIZE;
  const pagedJobs = jobs.slice(jobsStart, jobsStart + JOBS_PAGE_SIZE);

  const reviewTotal = reviewsData?.total ?? 0;
  const reviewAverage = reviewsData ? reviewsData.average_rating.toFixed(1) : '0.0';
  const reviewAggregateLabel = format(
    reviewTotal === 1 ? t.companies.reviewsAggregateOne : t.companies.reviewsAggregateMany,
    { avg: reviewAverage, n: reviewTotal },
  );

  function openReviewModal() {
    if (!company) return;
    setReviewTarget({
      company: company.name,
      companyId: company.id,
      position: '',
      lockCompany: true,
    });
  }

  function handleReviewSubmitted() {
    if (!company) return;
    setReviewsPageState({ companyId: company.id, page: 1 });
    setReviewsState(null);
    setReviewsAttempt((n) => n + 1);
  }

  function tagLabel(raw: string): string {
    const known = t.shareExperience.tags as Record<InterviewExperienceTag, string>;
    return raw in known ? known[raw as InterviewExperienceTag] : raw;
  }

  const sectionTabs = [
    { href: '#top-jobs', label: t.companies.tabs.topJobs },
    { href: '#company-details', label: t.companies.tabs.details },
    { href: '#location', label: t.companies.tabs.location },
    { href: '#all-jobs', label: format(t.companies.tabs.jobs, { n: jobs.length }) },
    {
      href: '#interview-reviews-section',
      label: format(t.companies.tabs.reviews, { n: reviewTotal }),
    },
    ...(similarCompanies.length > 0
      ? [{ href: '#similar-companies', label: t.companies.tabs.similar }]
      : []),
  ];

  return (
    <div className="es-page-enter flex flex-col">
      <section className="border-b border-outline bg-surface-raised">
        <Container className="flex flex-col gap-card-pad py-card-pad-lg">
          <nav aria-label={t.companies.title}>
            <Link
              to={path('/companies')}
              className="inline-flex items-center gap-grid-2 font-body text-body-sm text-text-secondary transition-colors duration-hover-colour hover:text-on-surface"
            >
              <ChevronLeftIcon size={16} className="shrink-0" />
              <span>{t.companies.backToCompanies}</span>
            </Link>
          </nav>

          <div className="flex flex-col items-start gap-card-pad-lg pt-grid-1 md:flex-row">
            <CompanyLogo company={company} size="lg" />

            <div className="flex w-full min-w-0 flex-1 flex-col gap-grid-4">
              <div className="flex flex-wrap items-center justify-between gap-grid-3">
                <h1 className="font-page text-page-lg-mobile text-on-surface lg:text-page-md">
                  {company.name}
                </h1>
                <button
                  type="button"
                  onClick={openReviewModal}
                  className="inline-flex min-h-10 items-center justify-center rounded-control border border-outline bg-surface px-grid-4 py-grid-2 font-label text-label-md text-on-surface transition-colors duration-hover-colour hover:bg-surface-subtle"
                >
                  {t.companies.shareReview}
                </button>
              </div>

              <div className="grid max-w-3xl grid-cols-1 gap-x-section-md gap-y-grid-2 font-body text-body-sm text-text-secondary sm:grid-cols-2">
                <div className="flex items-center gap-grid-2">
                  <MapPinIcon size={16} className="shrink-0 text-text-muted" />
                  <span>{company.city}</span>
                </div>
                <div>{t.enums.scale[company.scale] ?? company.scale}</div>
                <div>{t.enums.industry[company.industry]}</div>
                {company.since && <div>{format(t.companies.since, { year: company.since })}</div>}
              </div>

              {reviewTotal > 0 && (
                <div className="flex flex-wrap items-center gap-grid-3 rounded-control border border-outline bg-surface px-card-pad py-grid-3">
                  <span className="inline-flex items-center gap-grid-1 rounded-control bg-primary px-grid-2 py-0.5 font-mono text-meta-sm text-on-primary">
                    <StarIcon size={12} />
                    <span>{reviewAverage}</span>
                  </span>
                  <span className="font-mono text-meta-sm tabular-nums text-text-secondary">
                    {reviewAggregateLabel}
                  </span>
                </div>
              )}
            </div>
          </div>
        </Container>

        <nav
          aria-label={t.companies.companyProfile}
          className="border-t border-outline bg-surface-raised"
        >
          <Container className="flex items-center gap-card-pad-lg overflow-x-auto">
            {sectionTabs.map((item, idx) => (
              <a
                key={item.href}
                href={item.href}
                className={[
                  'whitespace-nowrap border-b-2 py-grid-3 transition-colors duration-hover-colour',
                  idx === 0
                    ? 'border-primary font-label text-label-md text-on-surface'
                    : 'border-transparent font-body text-body-sm text-text-secondary hover:text-on-surface',
                ].join(' ')}
              >
                {item.label}
              </a>
            ))}
          </Container>
        </nav>
      </section>

      <Container className="flex flex-col gap-card-pad-lg py-section-sm">
        {topJobs.length > 0 && (
          <section
            id="top-jobs"
            className="overflow-hidden rounded-card border border-outline bg-surface-raised"
          >
            <div className="flex items-center justify-between gap-grid-4 border-b border-outline px-card-pad-lg py-card-pad">
              <h2 className="font-title text-title-sm text-on-surface">
                {t.companies.topJobsTitle}
              </h2>
              <a
                href="#all-jobs"
                className="font-label text-label-md text-primary transition-colors duration-hover-colour hover:text-primary-hover"
              >
                {t.companies.viewMoreJobs}
              </a>
            </div>

            <div className="grid grid-cols-1 gap-grid-4 p-card-pad-lg md:grid-cols-3">
              {topJobs.map((job) => (
                <CompanyJobCard key={job.id} job={job} company={company} locale={locale} />
              ))}
            </div>
          </section>
        )}

        <section
          id="company-details"
          className="overflow-hidden rounded-card border border-outline bg-surface-raised"
        >
          <div className="border-b border-outline px-card-pad-lg py-card-pad">
            <h2 className="font-title text-title-sm text-on-surface">{t.companies.detailsTitle}</h2>
          </div>
          <div className="p-card-pad-lg">
            <p className="max-w-4xl text-pretty font-body text-body-md text-text-secondary">
              {about || t.state.empty}
            </p>
          </div>
        </section>

        <section
          id="location"
          className="overflow-hidden rounded-card border border-outline bg-surface-raised"
        >
          <div className="border-b border-outline px-card-pad-lg py-card-pad">
            <h2 className="font-title text-title-sm text-on-surface">
              {t.companies.locationTitle}
            </h2>
          </div>
          <div className="flex flex-col gap-grid-3 p-card-pad-lg">
            <div className="flex items-center gap-grid-2 font-body text-body-md text-on-surface">
              <MapPinIcon size={16} className="shrink-0 text-primary" />
              <span>
                {company.name} · {company.city}
              </span>
            </div>
            <CompanyMap
              latitude={company.latitude}
              longitude={company.longitude}
              label={company.name}
              title={`${company.name} - ${t.jobDetail.address}`}
            />
          </div>
        </section>

        <section
          id="all-jobs"
          aria-labelledby="company-open-roles"
          className="overflow-hidden rounded-card border border-outline bg-surface-raised"
        >
          <div className="flex flex-wrap items-center justify-between gap-grid-4 border-b border-outline px-card-pad-lg py-card-pad">
            <h2 id="company-open-roles" className="font-title text-title-sm text-on-surface">
              {format(t.companies.allJobsTitle, { n: jobs.length })}
            </h2>
            {jobs.length > 0 && (
              <span className="font-mono text-meta-sm tabular-nums text-text-secondary">
                {rolesLabel(jobs.length)}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-card-pad p-card-pad-lg">
            {jobs.length === 0 ? (
              <div className="flex flex-col items-start gap-grid-2 rounded-card border border-outline bg-surface p-card-pad-lg">
                <p className="font-body text-body-md text-text-secondary">{t.companies.noJobs}</p>
                <Link
                  to={path('/jobs')}
                  className="font-label text-label-md text-primary transition-colors duration-hover-colour hover:text-primary-hover"
                >
                  {t.companies.browseJobs}
                </Link>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-grid-4 md:grid-cols-3">
                  {pagedJobs.map((job) => (
                    <CompanyJobCard key={job.id} job={job} company={company} locale={locale} />
                  ))}
                </div>

                {jobsTotalPages > 1 && (
                  <nav
                    aria-label={t.jobs.pagination}
                    className="flex flex-wrap items-center justify-between gap-grid-4 border-t border-outline pt-grid-4"
                  >
                    <div className="flex items-center gap-grid-3 font-mono text-mono-meta">
                      <button
                        type="button"
                        disabled={safeJobsPage <= 1}
                        onClick={() =>
                          setJobsPageState({ companyId: company.id, page: safeJobsPage - 1 })
                        }
                        className="rounded-control border border-outline bg-surface px-grid-3 py-grid-1 text-on-surface transition-colors duration-hover-colour hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {t.jobs.previous}
                      </button>

                      <div className="flex items-center gap-grid-2">
                        {Array.from({ length: jobsTotalPages }, (_, i) => i + 1).map(
                          (pageNumber) => {
                            const active = pageNumber === safeJobsPage;
                            return (
                              <button
                                key={pageNumber}
                                type="button"
                                onClick={() =>
                                  setJobsPageState({ companyId: company.id, page: pageNumber })
                                }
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
                          },
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={safeJobsPage >= jobsTotalPages}
                        onClick={() =>
                          setJobsPageState({ companyId: company.id, page: safeJobsPage + 1 })
                        }
                        className="rounded-control border border-outline bg-surface px-grid-3 py-grid-1 text-on-surface transition-colors duration-hover-colour hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {t.jobs.next}
                      </button>
                    </div>

                    <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
                      {format(t.jobs.showing, {
                        from: jobsStart + 1,
                        to: jobsStart + pagedJobs.length,
                        total: jobs.length,
                      })}
                    </span>
                  </nav>
                )}
              </>
            )}
          </div>
        </section>

        <section
          id="interview-reviews-section"
          aria-label={t.companies.reviewsTitle}
          className="overflow-hidden rounded-card border border-outline bg-surface-raised"
        >
          <div className="flex flex-wrap items-center justify-between gap-grid-4 border-b border-outline px-card-pad-lg py-card-pad">
            <div className="flex flex-wrap items-baseline gap-grid-4">
              <h2 className="font-title text-title-sm text-on-surface">
                {t.companies.reviewsTitle}
              </h2>
              {!reviewsLoading && !reviewsError && reviewTotal > 0 && (
                <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
                  {reviewAggregateLabel}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={openReviewModal}
              className="rounded-control border border-outline bg-surface px-grid-3 py-grid-1 font-label text-meta-md text-on-surface transition-colors duration-hover-colour hover:bg-surface-subtle"
            >
              {t.companies.shareReview}
            </button>
          </div>

          <div className="flex flex-col gap-card-pad p-card-pad-lg">
            {reviewsError ? (
              <ErrorPanel
                onRetry={() => {
                  setReviewsState(null);
                  setReviewsAttempt((n) => n + 1);
                }}
              />
            ) : reviewsLoading ? (
              <div aria-busy="true" className="grid grid-cols-1 gap-grid-4 md:grid-cols-3">
                {[0, 1, 2].map((row) => (
                  <div
                    key={row}
                    className="flex flex-col gap-grid-3 rounded-control border border-outline bg-surface p-card-pad"
                  >
                    <div className="h-4 w-32 rounded-control bg-paper-shadow" />
                    <div className="h-16 w-full rounded-control bg-surface-subtle" />
                  </div>
                ))}
              </div>
            ) : !reviewsData || reviewsData.items.length === 0 ? (
              <div className="flex flex-col justify-between gap-grid-4 rounded-control border border-outline bg-surface p-card-pad sm:flex-row sm:items-center">
                <div className="flex flex-col gap-grid-1">
                  <h3 className="font-title text-title-sm text-on-surface">
                    {t.companies.reviewsEmptyTitle}
                  </h3>
                  <p className="font-body text-body-sm text-text-secondary">
                    {format(t.companies.reviewsEmptyBody, { company: company.name })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openReviewModal}
                  className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-control bg-primary px-card-pad py-grid-2 font-label text-label-md text-on-primary transition-colors duration-hover-colour hover:bg-primary-hover"
                >
                  {t.companies.reviewsEmptyCta}
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-grid-4 md:grid-cols-3">
                  {reviewsData.items.map((review) => (
                    <article
                      key={review.id}
                      className="flex flex-col gap-grid-3 rounded-control border border-outline bg-surface p-card-pad"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-grid-2">
                        <div
                          className="flex items-center gap-grid-1"
                          aria-label={format(t.shareExperience.ratingStarAria, {
                            n: review.rating,
                          })}
                        >
                          {STAR_VALUES.map((star) => (
                            <StarIcon
                              key={star}
                              size={14}
                              className={
                                star <= review.rating ? 'text-primary' : 'text-paper-shadow-deep'
                              }
                            />
                          ))}
                        </div>
                        <span className="font-mono text-meta-sm tabular-nums text-text-secondary">
                          {review.position} · {formatReviewDate(review.interviewed_at, locale)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-grid-2">
                        <span className="rounded-control bg-dark-tan px-grid-2 py-0.5 font-mono text-meta-sm text-on-surface">
                          {t.companies.anonymousBadge}
                        </span>
                        {review.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-control border border-outline bg-surface-raised px-grid-2 py-0.5 font-mono text-meta-sm text-on-surface"
                          >
                            {tagLabel(tag)}
                          </span>
                        ))}
                      </div>

                      {review.text && (
                        <p className="font-body text-body-sm leading-relaxed text-on-surface">
                          {review.text}
                        </p>
                      )}
                    </article>
                  ))}
                </div>

                {reviewsData.totalPages > 1 && (
                  <nav
                    aria-label={t.companies.reviewsTitle}
                    className="flex flex-wrap items-center justify-between gap-grid-4 border-t border-outline pt-grid-4"
                  >
                    <div className="flex items-center gap-grid-3 font-mono text-mono-meta">
                      <button
                        type="button"
                        disabled={reviewsPage <= 1}
                        onClick={() =>
                          setReviewsPageState({ companyId: company.id, page: reviewsPage - 1 })
                        }
                        className="rounded-control border border-outline bg-surface px-grid-3 py-grid-1 text-on-surface transition-colors duration-hover-colour hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {t.jobs.previous}
                      </button>
                      <span className="tabular-nums text-text-secondary">
                        {format(t.jobs.page, {
                          current: reviewsPage,
                          total: reviewsData.totalPages,
                        })}
                      </span>
                      <button
                        type="button"
                        disabled={reviewsPage >= reviewsData.totalPages}
                        onClick={() =>
                          setReviewsPageState({ companyId: company.id, page: reviewsPage + 1 })
                        }
                        className="rounded-control border border-outline bg-surface px-grid-3 py-grid-1 text-on-surface transition-colors duration-hover-colour hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {t.jobs.next}
                      </button>
                    </div>
                  </nav>
                )}
              </>
            )}
          </div>
        </section>

        {similarCompanies.length > 0 && (
          <>
            <div className="flex items-center gap-card-pad py-grid-2">
              <div className="h-px flex-1 bg-outline" />
              <span className="whitespace-nowrap font-label text-label-md text-primary">
                {t.companies.similarDivider}
              </span>
              <div className="h-px flex-1 bg-outline" />
            </div>

            <section
              id="similar-companies"
              className="overflow-hidden rounded-card border border-outline bg-surface-raised"
            >
              <div className="flex flex-wrap items-center justify-between gap-grid-4 border-b border-outline px-card-pad-lg py-card-pad">
                <h2 className="font-title text-title-sm text-on-surface">
                  {format(t.companies.similarTitle, {
                    industry: t.enums.industry[company.industry],
                  })}
                </h2>
                <Link
                  to={path('/companies')}
                  className="font-label text-label-md text-primary transition-colors duration-hover-colour hover:text-primary-hover"
                >
                  {t.companies.exploreMoreCompanies}
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-grid-4 p-card-pad-lg md:grid-cols-3">
                {similarCompanies.map((other) => (
                  <Link
                    key={other.id}
                    to={path(`/companies/${resourcePath(other.name, other.id)}`)}
                    className="flex items-center gap-grid-3 rounded-card border border-outline bg-surface p-card-pad transition-colors duration-hover-colour hover:border-primary"
                  >
                    <CompanyLogo company={other} size="sm" />
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate font-title text-body-md font-medium text-on-surface">
                        {other.name}
                      </span>
                      <span className="truncate font-body text-meta-sm text-text-secondary">
                        {other.city} · {rolesLabel(other.openRoles)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </>
        )}
      </Container>

      <ShareExperienceModal
        target={reviewTarget}
        onSubmitted={handleReviewSubmitted}
        onClose={() => setReviewTarget(null)}
      />
    </div>
  );
}

function CompanyJobCard({
  job,
  company,
  locale,
}: {
  job: Job;
  company: Company;
  locale: 'en' | 'id';
}) {
  const t = useMessages();
  const path = useLocalePath();
  const title = job.title[locale] || job.title.en || job.title.id;
  const detailHref = path(`/jobs/${resourcePath(title, job.id)}`);
  const applyHref = path(`/apply/${encodeJobId(job.id)}`);

  return (
    <article className="flex flex-col justify-between gap-grid-4 rounded-card border border-outline bg-surface p-card-pad transition-colors duration-hover-colour hover:border-primary">
      <div className="flex flex-col gap-grid-3">
        <div className="flex items-start justify-between gap-grid-2">
          <Link
            to={detailHref}
            className="font-title text-body-md font-medium text-on-surface transition-colors hover:text-primary"
          >
            {title}
          </Link>
          {job.salaryMax != null && (
            <span className="shrink-0 font-mono text-meta-sm tabular-nums text-text-secondary">
              {formatSalary(job.salaryMin, job.salaryMax, locale)}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-grid-2">
          <span className="rounded-control border border-outline bg-surface-subtle px-grid-2 py-0.5 font-mono text-meta-sm text-on-surface">
            {t.enums.site[job.site]}
          </span>
          <span className="rounded-control border border-outline bg-surface-subtle px-grid-2 py-0.5 font-mono text-meta-sm text-on-surface">
            {t.enums.employmentType[job.type]}
          </span>
          <span className="rounded-control border border-outline bg-surface-subtle px-grid-2 py-0.5 font-mono text-meta-sm text-on-surface">
            {job.language.toUpperCase()}
          </span>
        </div>

        <div className="flex items-center gap-grid-3 pt-grid-1">
          <CompanyLogo company={company} size="sm" />
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-label text-meta-md text-primary">{company.name}</span>
            <span className="truncate font-body text-meta-sm text-text-secondary">{job.city}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-grid-2 border-t border-outline pt-grid-3">
        <Link
          to={applyHref}
          className="font-label text-label-md text-primary transition-colors duration-hover-colour hover:text-primary-hover"
        >
          {t.jobDetail.apply}
        </Link>
        <BookmarkButton jobId={job.id} />
      </div>
    </article>
  );
}

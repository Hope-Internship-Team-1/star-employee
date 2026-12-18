import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Container from '../../components/Container';
import CourseCover from '../../components/CourseCover';
import JobCard from '../../components/JobCard';
import CompanyLogo from '../../components/CompanyLogo';
import SectionHeading from '../../components/SectionHeading';
import SearchBar from '../../components/SearchBar';
import { ArrowRightIcon } from '../../components/Icon';
import { ListSkeleton } from '../../components/StateBlock';
import { format, useLocale, useLocalePath, useMessages } from '../../i18n';
import {
  listCompanies,
  listRandomJobs,
  listRecommendedJobs,
  peekCompanies,
  peekRandomJobs,
  peekRecommendedJobs,
} from '../../services/jobs';
import {
  chapterCountOf,
  courseDurationSeconds,
  formatDuration,
  formatIdr,
  listCourses,
} from '../../services/courses';
import { careerClassTarget } from '../../lib/careerClassLink';
import { resourcePath } from '../../lib/slug';
import { topCompaniesByRoles } from '../../lib/topCompanies';
import { useSession } from '../../hooks/useSession';
import { useResumeStatus } from '../../hooks/useResumeStatus';
import type { Course } from '../../services/courses';
import type { Company, JobSummary } from '../../services/types';

const POPULAR = ['Frontend', 'Go', 'QA Automation', 'Data Analyst', 'Flutter'];
const FEATURED_COMPANIES = 12;

export default function HomePage() {
  const t = useMessages();
  const { locale } = useLocale();
  const path = useLocalePath();
  const navigate = useNavigate();

  const session = useSession();
  const { status: resume, loading: resumeLoading } = useResumeStatus();
  const percent = resume.completeness;
  const [randomCourse, setRandomCourse] = useState<Course | null>(null);
  const [coverFailed, setCoverFailed] = useState(false);
  const [courses, setCourses] = useState<Course[] | null>(null);

  const cachedHotJobs = session
    ? peekRecommendedJobs(6)
    : session === null
      ? peekRandomJobs(6)
      : undefined;
  const [fetchedHotJobs, setFetchedHotJobs] = useState<JobSummary[] | null>(null);
  const [featured, setFeatured] = useState<Company[] | null>(() => {
    const cached = peekCompanies();
    return cached ? topCompaniesByRoles(cached, FEATURED_COMPANIES) : null;
  });

  const hotJobs = cachedHotJobs ?? fetchedHotJobs;

  useEffect(() => {
    if (session === undefined || cachedHotJobs) return;
    let active = true;

    const request = session ? listRecommendedJobs(6) : listRandomJobs(6);
    request
      .catch(() => [])
      .then((jobs) => {
        if (active) setFetchedHotJobs(jobs);
      });

    return () => {
      active = false;
    };
  }, [session, cachedHotJobs]);

  useEffect(() => {
    if (featured) return;
    let active = true;

    listCompanies()
      .catch(() => [])
      .then((companies) => {
        if (active) setFeatured(topCompaniesByRoles(companies, FEATURED_COMPANIES));
      });

    return () => {
      active = false;
    };
  }, [featured]);

  useEffect(() => {
    let active = true;

    listCourses()
      .catch(() => [])
      .then((list) => {
        if (!active) return;
        setCourses(list);
        if (list.length > 0) {
          setRandomCourse(list[Math.floor(Math.random() * list.length)]);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const featuredCourse = useMemo(
    () => courses?.find((course) => course.slug === 'production-react-typescript') ?? courses?.[0],
    [courses],
  );
  const otherCourses = useMemo(
    () => courses?.filter((course) => course.slug !== featuredCourse?.slug).slice(0, 6) ?? [],
    [courses, featuredCourse],
  );

  function handleRandomClassClick() {
    if (!randomCourse) return;
    const target = careerClassTarget(session, randomCourse.slug);
    if (target) navigate(path(target));
  }

  return (
    <>
      <section className="border-b border-outline">
        <Container className="grid grid-cols-1 items-center gap-12 py-16 lg:grid-cols-12">
          <div className="flex flex-col gap-8 lg:col-span-7">
            <div className="flex flex-col gap-5">
              <h1 className="text-balance font-display text-display-lg-mobile text-ink lg:text-display-lg">
                {t.home.title}
              </h1>
              <p className="max-w-2xl text-pretty font-body text-lead-md text-text-secondary">
                {t.home.lead}
              </p>
            </div>

            <SearchBar />

            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 font-body text-body-sm text-text-secondary">
                {t.home.popular}
              </span>
              {POPULAR.map((term) => (
                <Link
                  key={term}
                  to={`${path('/jobs')}?kw=${encodeURIComponent(term)}`}
                  className="rounded-full bg-surface-subtle px-3 py-1 font-body text-meta-sm text-ink transition-colors duration-150 ease-paper hover:bg-dark-tan"
                >
                  {term}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-5">
            <div className="flex flex-col gap-4 rounded-panel border border-outline bg-surface-raised p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="font-display text-label-md text-ink">{t.home.meterTitle}</span>
                {resumeLoading ? (
                  <span className="h-5 w-10 animate-pulse rounded-control bg-paper-shadow" />
                ) : (
                  <span className="font-mono text-label-md tabular-nums text-primary-hover">
                    {percent}%
                  </span>
                )}
              </div>

              <div
                role="progressbar"
                aria-valuenow={resumeLoading ? undefined : percent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={t.home.meterTitle}
                className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle"
              >
                <div
                  className={
                    resumeLoading
                      ? 'h-full w-1/3 animate-pulse rounded-full bg-paper-shadow'
                      : 'h-full rounded-full bg-primary transition-[width] duration-300'
                  }
                  style={resumeLoading ? undefined : { width: `${percent}%` }}
                />
              </div>

              <p className="font-body text-meta-sm text-text-secondary">{t.home.meterValue}</p>

              <dl className="grid grid-cols-2 gap-2 border-t border-outline pt-4">
                {(
                  [
                    ['delivered', 'bg-surface-subtle text-ink'],
                    ['pending', 'bg-tan-soft text-ink'],
                    ['interview', 'bg-terracotta-soft text-primary-hover'],
                    ['notSuitable', 'bg-surface-raised text-text-secondary border border-outline'],
                  ] as const
                ).map(([key, className]) => (
                  <div
                    key={key}
                    className={`rounded-control px-2.5 py-1.5 font-body text-meta-sm ${className}`}
                  >
                    {t.status[key]}
                  </div>
                ))}
              </dl>
            </div>

            <button
              type="button"
              onClick={handleRandomClassClick}
              disabled={!randomCourse}
              className="group flex flex-col gap-3 rounded-panel border border-outline bg-surface-raised p-6 text-left transition-colors duration-150 ease-paper hover:border-dark-tan hover:bg-surface-subtle disabled:cursor-wait"
            >
              <span className="flex items-center justify-between gap-3">
                <span className="font-display text-label-md text-ink">{t.home.featuredClass}</span>
                {randomCourse && (
                  <span className="font-mono text-mono-meta text-text-secondary">
                    {t.classes.tracks[randomCourse.track]}
                  </span>
                )}
              </span>
              {randomCourse ? (
                <span className="flex items-start gap-4">
                  <span className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-control bg-dark-tan/55">
                    {randomCourse.coverUrl && !coverFailed && (
                      <img
                        src={randomCourse.coverUrl}
                        alt=""
                        loading="lazy"
                        onError={() => setCoverFailed(true)}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    )}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="font-title text-title-sm text-on-surface">
                      {randomCourse.title[locale] || randomCourse.title.en}
                    </span>
                    <span className="font-body text-meta-sm text-text-secondary">
                      {randomCourse.summary[locale] || randomCourse.summary.en}
                    </span>
                  </span>
                </span>
              ) : (
                <span className="flex items-start gap-4" aria-hidden="true">
                  <span className="aspect-video w-32 shrink-0 animate-pulse rounded-control bg-paper-shadow" />
                  <span className="flex flex-1 flex-col gap-2">
                    <span className="h-5 w-2/3 animate-pulse rounded-control bg-paper-shadow" />
                    <span className="h-4 w-full animate-pulse rounded-control bg-paper-shadow" />
                  </span>
                </span>
              )}
            </button>
          </div>
        </Container>
      </section>

      <section>
        <Container className="py-16">
          <SectionHeading
            title={t.home.hotJobs}
            action={
              <Link
                to={path('/jobs')}
                className="font-display text-label-md text-primary hover:underline"
              >
                {t.home.viewAll}
              </Link>
            }
          />
          {hotJobs === null ? (
            <ListSkeleton count={6} variant="job" className="md:grid-cols-2 lg:grid-cols-3" />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {hotJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </Container>
      </section>

      <section className="bg-primary text-on-primary">
        <Container className="flex flex-col items-center gap-10 py-16">
          <h2 className="text-center font-display text-page-md text-on-primary">
            {t.home.featured}
          </h2>
          {featured === null ? (
            <div aria-busy="true" className="flex w-full gap-4 overflow-hidden">
              {Array.from({ length: 6 }, (_, index) => (
                <div
                  key={index}
                  className="flex w-52 shrink-0 animate-pulse flex-col items-center gap-3 rounded-card bg-surface-raised p-card-pad-lg"
                >
                  <div className="h-20 w-36 shrink-0 rounded-control bg-paper-shadow" />
                  <div className="h-11 w-full rounded-control bg-paper-shadow" />
                  <div className="mt-auto h-4 w-1/2 rounded-control bg-paper-shadow" />
                </div>
              ))}
            </div>
          ) : (
            <div className="relative w-full overflow-hidden">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-primary to-transparent sm:w-24"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-primary to-transparent sm:w-24"
              />
              <div className="flex w-max animate-marquee hover:[animation-play-state:paused] motion-reduce:animate-none">
                {[0, 1].map((group) => (
                  <ul
                    key={group}
                    aria-label={group === 0 ? t.home.featured : undefined}
                    aria-hidden={group === 1 ? true : undefined}
                    className="flex shrink-0 gap-4 pr-4"
                  >
                    {featured.map((company) => {
                      const roles = format(
                        company.openRoles === 1
                          ? t.companies.openRolesOne
                          : t.companies.openRolesMany,
                        { n: company.openRoles },
                      );
                      return (
                        <li key={company.id} className="flex w-52 shrink-0">
                          <Link
                            to={path(`/companies/${resourcePath(company.name, company.id)}`)}
                            tabIndex={group === 1 ? -1 : undefined}
                            className="flex h-full w-full flex-col items-center gap-3 rounded-card bg-surface-raised p-card-pad-lg text-center transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle"
                          >
                            <span className="flex h-20 w-36 shrink-0 items-center justify-center">
                              <CompanyLogo company={company} size="wall" />
                            </span>
                            <span className="line-clamp-2 min-h-[44px] w-full font-title text-body-sm text-on-surface">
                              {company.name}
                            </span>
                            <span className="mt-auto font-mono text-mono-meta tabular-nums text-text-secondary">
                              {roles}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ))}
              </div>
            </div>
          )}
          <Link
            to={path('/companies')}
            className="font-display text-label-md text-on-primary underline-offset-4 hover:underline"
          >
            {t.home.viewAll}
          </Link>
        </Container>
      </section>

      <section aria-labelledby="classes-h" className="bg-surface">
        <Container className="flex flex-col py-16">
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-6">
            <div className="lg:col-span-6">
              <h2
                id="classes-h"
                className="font-display text-[clamp(34px,3.8vw,54px)] font-medium leading-[1.02] tracking-[-0.045em] text-ink"
              >
                {t.home.classesTitle}
              </h2>
            </div>
            <p className="font-body text-[16px] leading-[1.65] text-ink/80 lg:col-span-6">
              {t.home.classesLead}
            </p>
          </div>

          <div className="mt-7 grid flex-1 grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-6">
            <div className="flex flex-col lg:order-2 lg:col-span-6">
              {featuredCourse ? (
                <>
                  <Link
                    to={path(`/career-classes/${featuredCourse.slug}`)}
                    className="group flex flex-col transition-transform duration-200 ease-paper hover:-translate-y-0.5"
                  >
                    <CourseCover
                      course={featuredCourse}
                      className="aspect-[4/3] w-full rounded-[18px] lg:aspect-[16/9]"
                    />
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <span className="font-mono text-[11px] font-medium text-primary-hover">
                        {t.classes.tracks[featuredCourse.track]}
                      </span>
                      <span className="font-mono text-[11px] text-ink/70">
                        {t.classes.chapters.replace(
                          '{count}',
                          String(chapterCountOf(featuredCourse)),
                        )}{' '}
                        · {formatDuration(courseDurationSeconds(featuredCourse), locale)}
                      </span>
                    </div>
                    <p className="mt-2.5 max-w-[24ch] font-display text-[clamp(24px,2.4vw,34px)] font-medium leading-[1.05] tracking-[-0.035em] text-ink">
                      {featuredCourse.title[locale]}
                    </p>
                    <p className="mt-2.5 max-w-[52ch] font-body text-[15px] leading-[1.55] text-ink/80">
                      {featuredCourse.summary[locale]}
                    </p>
                    <div className="mt-3 flex items-center gap-4">
                      <span className="font-display text-[20px] font-medium tabular-nums text-ink">
                        {formatIdr(featuredCourse.priceIdr)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-label text-[13px] font-medium text-primary-hover">
                        {t.home.classesOpen}
                        <ArrowRightIcon size={14} />
                      </span>
                    </div>
                  </Link>
                  <div className="mt-5">
                    <Link
                      to={path('/career-classes')}
                      className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-control border border-outline bg-transparent px-5 font-label text-label-md leading-none text-ink transition-[background-color,border-color,color,transform] duration-150 ease-paper hover:-translate-y-px hover:border-dark-tan hover:bg-surface-subtle active:translate-y-px sm:w-auto"
                    >
                      {t.home.classesAll}
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <div className="aspect-[4/3] animate-pulse rounded-[18px] bg-surface-subtle lg:aspect-[16/9]" />
                  <div className="mt-5 h-6 w-2/3 animate-pulse rounded bg-surface-subtle" />
                  <div className="mt-3 h-4 w-1/2 animate-pulse rounded bg-surface-subtle" />
                </>
              )}
            </div>

            <div className="hidden flex-col lg:order-1 lg:col-span-6 lg:flex">
              <div className="flex flex-col">
                {courses === null
                  ? [0, 1, 2, 3, 4, 5].map((row) => (
                      <div
                        key={row}
                        className="border-t border-ink/[0.12] py-4 first:border-t-0 first:pt-0"
                      >
                        <div className="h-4 w-2/3 animate-pulse rounded bg-surface-subtle" />
                        <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-surface-subtle" />
                      </div>
                    ))
                  : otherCourses.map((course) => (
                      <Link
                        key={course.slug}
                        to={path(`/career-classes/${course.slug}`)}
                        className="group flex items-center gap-4 border-t border-ink/[0.12] py-3.5 first:border-t-0 first:pt-0"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block font-mono text-[11px] text-ink/70">
                            {t.classes.tracks[course.track]}
                          </span>
                          <span className="mt-1 block font-display text-[18px] font-medium leading-[1.2] tracking-[-0.02em] text-ink">
                            {course.title[locale]}
                          </span>
                          <span className="mt-1.5 block font-body text-[13px] text-ink/70">
                            {format(t.classes.chapters, { count: chapterCountOf(course) })} ·{' '}
                            {formatDuration(courseDurationSeconds(course), locale)}
                          </span>
                        </span>
                        <span className="flex flex-col items-end justify-between gap-3">
                          <span className="font-display text-[15px] font-medium tabular-nums text-ink">
                            {formatIdr(course.priceIdr)}
                          </span>
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-ink/10 text-ink/70 transition-colors duration-150 group-hover:border-primary group-hover:text-primary">
                            <ArrowRightIcon size={14} />
                          </span>
                        </span>
                      </Link>
                    ))}
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

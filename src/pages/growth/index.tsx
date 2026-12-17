import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Container from '../../components/Container';
import { ArrowRightIcon, StarIcon } from '../../components/Icon';
import { ErrorPanel } from '../../components/StateBlock';
import { format, useLocale, useLocalePath, useMessages } from '../../i18n';
import { resourcePath } from '../../lib/slug';
import { getGrowthSummary, RESUME_GATE } from '../../services/growth';
import type {
  GrowthBadge,
  GrowthBadgeKey,
  GrowthEvent,
  GrowthSummary,
  GrowthWeek,
} from '../../services/growth';
import type { ApplicationState } from '../../services/messages';

function formatShortDate(value: string | null | undefined, locale: 'en' | 'id'): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    day: '2-digit',
    month: 'short',
  }).format(date);
}

function formatLongDate(value: string | null | undefined, locale: 'en' | 'id'): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

const MILESTONE_ACCENT = {
  border: 'border-l-primary',
  badge: 'bg-terracotta-soft text-primary-hover',
};

function stateAccent(state: ApplicationState): { border: string; badge: string } {
  switch (state) {
    case 'interview_invited':
      return { border: 'border-l-primary', badge: 'bg-terracotta-soft text-primary-hover' };
    case 'pending_confirmation':
      return { border: 'border-l-dark-tan', badge: 'bg-tan-soft text-on-surface' };
    case 'delivered':
      return {
        border: 'border-l-paper-shadow-deep',
        badge: 'border border-outline bg-surface-raised text-text-secondary',
      };
    case 'rejected':
    case 'not_suitable':
      return { border: 'border-l-text-secondary', badge: 'bg-surface-subtle text-text-secondary' };
  }
}

function WeekChart({
  weeks,
  values,
  label,
  ariaLabel,
  weekLabel,
  emptyLabel,
  locale,
}: {
  weeks: GrowthWeek[];
  values: (week: GrowthWeek) => number;
  label: string;
  ariaLabel: string;
  weekLabel: string;
  emptyLabel: string;
  locale: 'en' | 'id';
}) {
  const counts = weeks.map(values);
  const max = Math.max(...counts, 1);
  const total = counts.reduce((sum, value) => sum + value, 0);

  return (
    <div className="flex flex-col gap-card-pad rounded-card border border-outline bg-surface-raised p-card-pad">
      <div className="flex items-center justify-between border-b border-outline pb-grid-2">
        <h2 className="font-title text-title-sm text-on-surface">{label}</h2>
        <span className="font-mono text-mono-meta tabular-nums text-text-secondary">{total}</span>
      </div>

      {total === 0 ? (
        <p className="py-card-pad font-body text-body-sm text-text-secondary">{emptyLabel}</p>
      ) : (
        <div role="img" aria-label={ariaLabel} className="flex h-36 items-end gap-grid-4 pt-grid-2">
          {weeks.map((week, index) => {
            const value = counts[index];
            const height = value === 0 ? 4 : Math.max(10, Math.round((value / max) * 100));
            return (
              <div
                key={week.start}
                className="flex h-full flex-1 flex-col items-center justify-end gap-1"
              >
                <span className="font-mono text-meta-sm tabular-nums text-text-secondary">
                  {value}
                </span>
                <div
                  className={`w-full rounded-t-control ${value === 0 ? 'bg-surface-subtle' : 'bg-primary'}`}
                  style={{ height: `${height}%` }}
                />
                <span className="font-mono text-meta-sm text-text-secondary">
                  {format(weekLabel, { date: formatShortDate(week.start, locale) })}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function GrowthPage() {
  const t = useMessages();
  const { locale } = useLocale();
  const path = useLocalePath();

  const [summary, setSummary] = useState<GrowthSummary | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    getGrowthSummary(attempt > 0 ? { force: true } : undefined)
      .then((data) => {
        if (!active) return;
        setSummary(data);
        setFailed(false);
      })
      .catch(() => {
        if (active) setFailed(true);
      });

    return () => {
      active = false;
    };
  }, [attempt]);

  const loading = !summary && !failed;

  function handleRetry() {
    setFailed(false);
    setAttempt((n) => n + 1);
  }

  const stateLabels: Record<ApplicationState, string> = {
    delivered: t.status.delivered,
    rejected: t.status.rejected,
    pending_confirmation: t.status.pending,
    interview_invited: t.status.interview,
    not_suitable: t.status.notSuitable,
  };

  const badgeLabels: Record<GrowthBadgeKey, string> = {
    first_application: t.growth.badges.first_application,
    resume_gate: t.growth.badges.resume_gate,
    first_interview: t.growth.badges.first_interview,
    three_interviews_in_month: t.growth.badges.three_interviews_in_month,
    course_completed: t.growth.badges.course_completed,
  };

  function milestoneTitle(event: Extract<GrowthEvent, { kind: 'milestone' }>): string {
    if (event.milestoneKey === 'course_completed') {
      return event.courseTitle
        ? event.courseTitle[locale] || event.courseTitle.en || event.courseTitle.id
        : badgeLabels.course_completed;
    }
    return badgeLabels[event.milestoneKey];
  }

  const counts = summary?.counts;
  const achieved = summary?.badges.filter((badge) => badge.achieved).length ?? 0;
  const responseRate =
    counts && counts.applications > 0
      ? Math.round((counts.invitations / counts.applications) * 100)
      : 0;

  const isEmpty =
    summary !== null &&
    summary.events.length === 0 &&
    summary.counts.courses === 0 &&
    achieved === 0;

  const kpis = [
    {
      key: 'applications',
      label: t.growth.kpi.applications,
      value: counts?.applications ?? 0,
      sub: t.growth.kpi.applicationsSub,
      accent: 'text-on-surface',
    },
    {
      key: 'interviews',
      label: t.growth.kpi.interviews,
      value: counts?.interviews ?? 0,
      sub: t.growth.kpi.interviewsSub,
      accent: 'text-on-surface',
    },
    {
      key: 'invitations',
      label: t.growth.kpi.invitations,
      value: counts?.invitations ?? 0,
      sub: format(t.growth.kpi.invitationsSub, { percent: responseRate }),
      accent: 'text-primary-hover',
    },
    {
      key: 'courses',
      label: t.growth.kpi.courses,
      value: counts?.courses ?? 0,
      sub: t.growth.kpi.coursesSub,
      accent: 'text-text-secondary',
    },
  ];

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
          <div className="flex flex-col gap-grid-2">
            <h1 className="font-page text-page-lg-mobile text-on-primary sm:text-page-lg">
              {t.growth.title}
            </h1>
          </div>
        </Container>
      </section>

      <Container className="py-section-sm sm:py-section-md">
        {failed ? (
          <ErrorPanel onRetry={handleRetry} />
        ) : loading ? (
          <div aria-busy="true" className="flex flex-col gap-card-pad-lg">
            <span role="status" className="sr-only">
              {t.state.loading}
            </span>
            <div className="grid grid-cols-2 gap-grid-3 lg:grid-cols-4">
              {[0, 1, 2, 3].map((card) => (
                <div
                  key={card}
                  className="flex animate-pulse flex-col gap-grid-2 rounded-card border border-outline bg-surface-raised p-card-pad"
                >
                  <div className="h-3 w-24 rounded-control bg-surface-subtle" />
                  <div className="h-8 w-16 rounded-control bg-paper-shadow" />
                </div>
              ))}
            </div>
            <div className="h-56 animate-pulse rounded-card border border-outline bg-surface-raised" />
          </div>
        ) : isEmpty ? (
          <div className="flex flex-col items-start gap-grid-3 rounded-card border border-outline bg-surface-raised p-section-md">
            <span className="text-primary" aria-hidden="true">
              <StarIcon size={28} />
            </span>
            <h2 className="font-title text-title-sm text-on-surface">{t.growth.empty.title}</h2>
            <p className="max-w-lg font-body text-body-sm text-text-secondary">
              {t.growth.empty.body}
            </p>
            <Link
              to={path('/my-resume')}
              className="inline-flex min-h-11 items-center gap-grid-2 rounded-control bg-primary px-card-pad py-grid-2 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover"
            >
              <span>{t.growth.empty.cta}</span>
              <ArrowRightIcon size={16} />
            </Link>
          </div>
        ) : (
          summary && (
            <div className="flex flex-col gap-card-pad-lg">
              <section
                aria-label={t.growth.title}
                className="grid grid-cols-2 gap-grid-3 sm:gap-card-pad lg:grid-cols-4"
              >
                {kpis.map((item) => (
                  <div
                    key={item.key}
                    className="flex flex-col gap-grid-1 rounded-card border border-outline bg-surface-raised p-card-pad"
                  >
                    <span className="font-mono text-meta-sm uppercase tracking-wider text-text-secondary">
                      {item.label}
                    </span>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-grid-2">
                      <span className={`font-page text-page-md tabular-nums ${item.accent}`}>
                        {item.value}
                      </span>
                      <span className="font-mono text-meta-sm text-text-secondary">{item.sub}</span>
                    </div>
                  </div>
                ))}
              </section>

              <div className="grid grid-cols-1 items-start gap-card-pad-lg lg:grid-cols-12">
                <div className="flex flex-col gap-card-pad-lg lg:col-span-8">
                  <section className="grid grid-cols-1 gap-card-pad md:grid-cols-2">
                    <WeekChart
                      weeks={summary.weeks}
                      values={(week) => week.applications}
                      label={t.growth.charts.applications}
                      ariaLabel={t.growth.charts.appsAria}
                      weekLabel={t.growth.charts.week}
                      emptyLabel={t.growth.charts.empty}
                      locale={locale}
                    />
                    <WeekChart
                      weeks={summary.weeks}
                      values={(week) => week.interviews}
                      label={t.growth.charts.interviews}
                      ariaLabel={t.growth.charts.interviewsAria}
                      weekLabel={t.growth.charts.week}
                      emptyLabel={t.growth.charts.empty}
                      locale={locale}
                    />
                  </section>

                  <section className="flex flex-col gap-card-pad">
                    <div className="flex items-center justify-between border-b border-outline pb-grid-2">
                      <h2 className="font-title text-title-md text-on-surface">
                        {t.growth.timeline.heading}
                      </h2>
                      <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
                        {format(
                          summary.events.length === 1
                            ? t.growth.timeline.countOne
                            : t.growth.timeline.countMany,
                          { count: summary.events.length },
                        )}
                      </span>
                    </div>

                    <div className="relative ml-3 flex flex-col gap-grid-3 border-l-2 border-outline pl-7 sm:pl-8">
                      {summary.events.map((event) => {
                        const accent =
                          event.kind === 'milestone' ? MILESTONE_ACCENT : stateAccent(event.state);
                        return (
                          <article
                            key={event.id}
                            className={`relative flex flex-col gap-grid-1 rounded-card border border-outline border-l-4 ${accent.border} bg-surface-raised p-card-pad`}
                          >
                            <span
                              aria-hidden="true"
                              className="absolute -left-[43px] top-5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-outline bg-surface text-primary sm:-left-[47px]"
                            >
                              <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
                              </svg>
                            </span>

                            <div className="flex flex-wrap items-center justify-between gap-grid-2">
                              <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
                                {formatLongDate(event.date, locale)}
                              </span>
                              {event.kind !== 'milestone' && (
                                <span
                                  className={`whitespace-nowrap rounded-full px-grid-3 py-0.5 font-mono text-mono-meta ${accent.badge}`}
                                >
                                  {stateLabels[event.state]}
                                </span>
                              )}
                            </div>

                            <h3 className="font-title text-title-sm text-on-surface">
                              {event.kind === 'milestone'
                                ? milestoneTitle(event)
                                : `${event.company} · ${
                                    event.title[locale] || event.title.en || event.title.id
                                  }`}
                            </h3>

                            <div className="flex flex-wrap items-center justify-between gap-grid-3 pt-grid-1">
                              <span className="font-mono text-meta-sm uppercase tracking-wider text-text-secondary">
                                {event.kind === 'interview'
                                  ? t.growth.timeline.interview
                                  : event.kind === 'application'
                                    ? t.growth.timeline.application
                                    : t.growth.timeline.milestone}
                              </span>
                              {event.kind !== 'milestone' && (
                                <Link
                                  to={path(
                                    `/jobs/${resourcePath(
                                      event.title[locale] || event.title.en || event.title.id,
                                      event.jobId,
                                    )}`,
                                  )}
                                  className="font-meta text-meta-sm text-text-secondary underline underline-offset-4 transition-colors duration-hover-colour hover:text-primary-hover"
                                >
                                  {t.growth.timeline.viewJob}
                                </Link>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </section>
                </div>

                <aside className="flex flex-col gap-card-pad lg:sticky lg:top-28 lg:col-span-4">
                  <div className="flex flex-col gap-grid-3 rounded-card border border-outline bg-surface-raised p-card-pad">
                    <div className="flex items-center justify-between border-b border-outline pb-grid-2">
                      <h2 className="font-title text-title-sm text-on-surface">
                        {t.growth.completeness.heading}
                      </h2>
                      <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
                        {format(t.growth.completeness.gate, { gate: RESUME_GATE })}
                      </span>
                    </div>
                    <p className="font-page text-page-md tabular-nums text-on-surface">
                      {format(t.growth.completeness.value, { percent: summary.completeness })}
                    </p>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
                      <div
                        className={`h-full rounded-full ${
                          summary.completeness >= RESUME_GATE ? 'bg-primary' : 'bg-dark-tan'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(0, summary.completeness))}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-card-pad rounded-card border border-outline bg-surface-raised p-card-pad">
                    <div className="flex items-center justify-between border-b border-outline pb-grid-2">
                      <h2 className="font-title text-title-sm text-on-surface">
                        {t.growth.badges.heading}
                      </h2>
                      <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
                        {format(t.growth.badges.count, {
                          achieved,
                          total: summary.badges.length,
                        })}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-grid-3">
                      {summary.badges.map((badge: GrowthBadge, index) => (
                        <div
                          key={badge.courseSlug ? `course:${badge.courseSlug}` : badge.key}
                          className={`flex flex-col items-center gap-grid-2 rounded-card border border-outline p-grid-3 text-center ${
                            badge.achieved ? 'bg-surface' : 'bg-surface-subtle'
                          }`}
                        >
                          <span
                            className={`flex h-12 w-12 items-center justify-center rounded-full border-2 font-mono text-mono-figure tabular-nums ${
                              badge.achieved
                                ? 'border-primary bg-terracotta-soft text-primary-hover'
                                : 'border-outline bg-surface-raised text-text-secondary'
                            }`}
                          >
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span
                            className={`font-label text-meta-sm ${
                              badge.achieved ? 'text-on-surface' : 'text-text-secondary'
                            }`}
                          >
                            {badge.courseTitle
                              ? badge.courseTitle[locale] || badge.courseTitle.en
                              : badgeLabels[badge.key]}
                          </span>
                          <span className="font-mono text-meta-sm tabular-nums text-text-secondary">
                            {badge.date
                              ? formatLongDate(badge.date, locale)
                              : badge.achieved
                                ? t.growth.badges.undated
                                : t.growth.badges.locked}
                          </span>
                        </div>
                      ))}
                    </div>

                    <p className="border-t border-outline pt-grid-3 font-body text-meta-sm text-text-secondary">
                      {t.growth.badges.courseNote}
                    </p>
                  </div>
                </aside>
              </div>
            </div>
          )
        )}
      </Container>
    </div>
  );
}

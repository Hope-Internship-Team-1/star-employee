import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Container from '../../components/Container';
import { ArrowRightIcon, StarIcon } from '../../components/Icon';
import { ErrorPanel } from '../../components/StateBlock';
import { useSession } from '../../hooks/useSession';
import { format, useLocale, useLocalePath, useMessages } from '../../i18n';
import { markReviewedKey, readReviewedKeys, reviewKeyFor } from '../../lib/reviewedInterviews';
import { resourcePath } from '../../lib/slug';
import {
  INTERVIEW_STATES,
  PROGRESS_STATES,
  filterInterviewItems,
  filterProgressItems,
  filterSystemItems,
  getMessages,
  selectInterviewItems,
  selectProgressItems,
} from '../../services/messages';
import type {
  ApplicationState,
  InterviewFormat,
  MessageCounts,
  MessageSortOrder,
  MessageTab,
  MessagesFeed,
} from '../../services/messages';
import ShareExperienceModal from '../../components/ShareExperienceModal';
import type { ReviewTarget } from '../../components/ShareExperienceModal';

const EMPTY_COUNTS: MessageCounts = { progress: 0, interviews: 0, system: 0 };

function stateAccent(state: ApplicationState): {
  border: string;
  bar: string;
  badge: string;
} {
  switch (state) {
    case 'interview_invited':
      return {
        border: 'border-l-primary',
        bar: 'bg-primary',
        badge: 'bg-terracotta-soft text-primary-hover',
      };
    case 'pending_confirmation':
      return {
        border: 'border-l-dark-tan',
        bar: 'bg-dark-tan',
        badge: 'bg-tan-soft text-on-surface',
      };
    case 'delivered':
      return {
        border: 'border-l-paper-shadow-deep',
        bar: 'bg-paper-shadow-deep',
        badge: 'border border-outline bg-surface-raised text-text-secondary',
      };
    case 'rejected':
    case 'not_suitable':
      return {
        border: 'border-l-text-secondary',
        bar: 'bg-text-secondary',
        badge: 'bg-surface-subtle text-text-secondary',
      };
  }
}

function formatShortDate(value: string | null | undefined, locale: 'en' | 'id'): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    day: '2-digit',
    month: 'short',
  }).format(date);
}

function formatInterviewDateTime(value: string | null | undefined, locale: 'en' | 'id'): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export default function MessagesPage() {
  const t = useMessages();
  const { locale } = useLocale();
  const path = useLocalePath();
  const session = useSession();
  const userKey = session ? String(session.id ?? session.email ?? 'user') : null;

  const [tab, setTab] = useState<MessageTab>('progress');
  const [feeds, setFeeds] = useState<Partial<Record<MessageTab, MessagesFeed>>>({});
  const [counts, setCounts] = useState<MessageCounts>(EMPTY_COUNTS);
  const [failedTab, setFailedTab] = useState<MessageTab | null>(null);
  const [attempt, setAttempt] = useState(0);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ApplicationState | 'all'>('all');
  const [formatFilter, setFormatFilter] = useState<InterviewFormat | 'all'>('all');
  const [sortOrder, setSortOrder] = useState<MessageSortOrder>('newest');
  const [reviewTarget, setReviewTarget] = useState<ReviewTarget | null>(null);
  const [reviewedExtras, setReviewedExtras] = useState<string[]>([]);
  const storedReviewed = userKey ? readReviewedKeys(userKey) : new Set<string>();

  useEffect(() => {
    let active = true;

    getMessages(tab, attempt > 0 ? { force: true } : undefined)
      .then((data) => {
        if (!active) return;
        setFeeds((prev) => ({ ...prev, [tab]: data }));
        setCounts(data.counts);
        setFailedTab((prev) => (prev === tab ? null : prev));
      })
      .catch(() => {
        if (active) setFailedTab(tab);
      });

    return () => {
      active = false;
    };
  }, [tab, attempt]);

  const activeFeed = feeds[tab];
  const hasError = failedTab === tab && !activeFeed;
  const loading = !activeFeed && !hasError;

  const stateLabels: Record<ApplicationState, string> = {
    delivered: t.status.delivered,
    rejected: t.status.rejected,
    pending_confirmation: t.status.pending,
    interview_invited: t.status.interview,
    not_suitable: t.status.notSuitable,
  };

  function handleRetry() {
    setFailedTab(null);
    setAttempt((n) => n + 1);
  }

  function handleTabChange(nextTab: MessageTab) {
    setTab(nextTab);
    setStatusFilter('all');
    setFormatFilter('all');
  }

  function handleReviewSubmitted() {
    if (!reviewTarget) return;
    const key = reviewTarget.reviewKey ?? reviewKeyFor(reviewTarget.company, reviewTarget.position);
    if (userKey) markReviewedKey(userKey, key);
    setReviewedExtras((prev) => (prev.includes(key) ? prev : [...prev, key]));
  }

  function resetFilters() {
    setSearch('');
    setStatusFilter('all');
    setFormatFilter('all');
    setSortOrder('newest');
  }

  const rawProgressItems = activeFeed?.tab === 'progress' ? activeFeed.items : [];
  const rawInterviewItems = activeFeed?.tab === 'interviews' ? activeFeed.items : [];

  const progressItems = selectProgressItems(rawProgressItems);
  const interviewItems = selectInterviewItems(rawInterviewItems);
  const systemItems = activeFeed?.tab === 'system' ? activeFeed.items : [];

  const filteredProgress = filterProgressItems(rawProgressItems, {
    search,
    state: statusFilter,
    sort: sortOrder,
    locale,
  });

  const filteredInterviews = filterInterviewItems(rawInterviewItems, {
    search,
    state: statusFilter,
    format: formatFilter,
    sort: sortOrder,
    locale,
  });

  const filteredSystem = filterSystemItems(systemItems, {
    search,
    sort: sortOrder,
  });

  const rawCount =
    tab === 'progress'
      ? progressItems.length
      : tab === 'interviews'
        ? interviewItems.length
        : systemItems.length;

  const visibleCount =
    tab === 'progress'
      ? filteredProgress.length
      : tab === 'interviews'
        ? filteredInterviews.length
        : filteredSystem.length;

  const isFilteredEmpty = !loading && !hasError && rawCount > 0 && visibleCount === 0;
  const isTabEmpty = !loading && !hasError && rawCount === 0;

  const activeStateOptions =
    tab === 'progress' ? PROGRESS_STATES : tab === 'interviews' ? INTERVIEW_STATES : [];

  const activeStateItems = tab === 'progress' ? progressItems : interviewItems;

  const statusCounts = activeStateOptions.reduce<Partial<Record<ApplicationState, number>>>(
    (acc, state) => {
      acc[state] = activeStateItems.filter((item) => item.state === state).length;
      return acc;
    },
    {},
  );

  const tabOptions: Array<{ key: MessageTab; label: string; count: number }> = [
    { key: 'progress', label: t.messages.tabs.progress, count: counts.progress },
    { key: 'interviews', label: t.messages.tabs.interviews, count: counts.interviews },
    { key: 'system', label: t.messages.tabs.system, count: counts.system },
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
            <span className="font-mono text-meta-sm uppercase tracking-wider text-on-deep-ink">
              {t.messages.eyebrow}
            </span>
            <h1 className="font-page text-page-lg-mobile text-on-primary sm:text-page-lg">
              {t.messages.title}
            </h1>
          </div>
          <p className="font-mono text-mono-meta uppercase tracking-wide tabular-nums text-on-deep-ink">
            {format(t.messages.summary, {
              progress: counts.progress,
              interviews: counts.interviews,
              system: counts.system,
            })}
          </p>
        </Container>
      </section>

      <Container className="py-section-sm sm:py-section-md">
        <div className="grid grid-cols-1 items-start gap-section-sm lg:grid-cols-12">
          <div className="flex flex-col gap-card-pad lg:col-span-8">
            <div
              role="tablist"
              aria-label={t.messages.tabsAria}
              className="flex items-center gap-card-pad-lg overflow-x-auto border-b border-outline sm:gap-section-sm"
            >
              {tabOptions.map((item) => {
                const selected = tab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => handleTabChange(item.key)}
                    className={[
                      'inline-flex shrink-0 items-center gap-grid-2 whitespace-nowrap border-b-2 pb-grid-3 transition-colors duration-hover-colour ease-hover-colour',
                      selected
                        ? 'border-primary font-label text-label-md text-on-surface'
                        : 'border-transparent font-body text-body-md text-text-secondary hover:text-on-surface',
                    ].join(' ')}
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {hasError ? (
              <ErrorPanel onRetry={handleRetry} />
            ) : loading ? (
              <div aria-busy="true" className="flex flex-col gap-grid-3">
                {[0, 1, 2].map((row) => (
                  <div
                    key={row}
                    className="flex flex-col gap-grid-3 rounded-card border border-outline bg-surface-raised p-card-pad"
                  >
                    <div className="h-5 w-52 rounded-control bg-paper-shadow" />
                    <div className="h-4 w-72 rounded-control bg-surface-subtle" />
                  </div>
                ))}
              </div>
            ) : isTabEmpty ? (
              <div className="flex flex-col items-start gap-grid-3 border-t border-outline py-section-md">
                <span className="text-text-secondary" aria-hidden="true">
                  <StarIcon size={24} />
                </span>
                <p className="font-body text-body-md text-text-secondary">
                  {t.messages.empty[tab]}
                </p>
                {tab === 'progress' && (
                  <Link
                    to={path('/jobs')}
                    className="inline-flex min-h-11 items-center gap-grid-2 rounded-control bg-primary px-card-pad py-grid-2 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover"
                  >
                    <span>{t.messages.browseJobs}</span>
                    <ArrowRightIcon size={16} />
                  </Link>
                )}
              </div>
            ) : isFilteredEmpty ? (
              <div className="flex flex-col items-start gap-grid-3 border-t border-outline py-section-md">
                <p className="font-body text-body-md text-text-secondary">
                  {t.messages.filterEmpty}
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="min-h-11 rounded-control border border-outline bg-surface-raised px-grid-4 py-grid-2 font-label text-label-md text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:border-dark-tan"
                >
                  {t.messages.resetFilters}
                </button>
              </div>
            ) : tab === 'progress' ? (
              <section
                role="tabpanel"
                aria-label={t.messages.tabs.progress}
                className="flex flex-col gap-grid-3"
              >
                {filteredProgress.map((item) => {
                  const accent = stateAccent(item.state);
                  const jobTitle = item.job_title[locale] || item.job_title.en || item.job_title.id;
                  return (
                    <article
                      key={item.id}
                      className={`flex flex-col gap-grid-2 rounded-card border border-outline border-l-4 ${accent.border} bg-surface-raised p-card-pad transition-colors duration-hover-colour ease-hover-colour hover:border-dark-tan`}
                    >
                      <div className="flex items-start justify-between gap-grid-4">
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <h2 className="font-title text-title-sm text-on-surface">{jobTitle}</h2>
                          <p className="font-body text-body-sm text-text-secondary">
                            {item.company_name}
                          </p>
                        </div>
                        <span className="shrink-0 pt-0.5 font-mono text-mono-meta tabular-nums text-text-secondary">
                          {formatShortDate(item.applied_at, locale)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-grid-3 pt-grid-1">
                        <Link
                          to={path(`/jobs/${resourcePath(jobTitle, item.job_id)}`)}
                          className="font-meta text-meta-sm text-text-secondary underline underline-offset-4 transition-colors duration-hover-colour hover:text-primary-hover"
                        >
                          {t.messages.viewJob}
                        </Link>
                        <span
                          className={`whitespace-nowrap rounded-full px-grid-3 py-0.5 font-mono text-mono-meta ${accent.badge}`}
                        >
                          {stateLabels[item.state]}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </section>
            ) : tab === 'interviews' ? (
              <section
                role="tabpanel"
                aria-label={t.messages.tabs.interviews}
                className="flex flex-col gap-card-pad"
              >
                {filteredInterviews.map((item) => {
                  const accent = stateAccent(item.state);
                  const roleTitle = item.position[locale] || item.position.en || item.position.id;
                  const canReview = item.state !== 'pending_confirmation';
                  const reviewKey = item.id;
                  const reviewed =
                    storedReviewed.has(reviewKey) || reviewedExtras.includes(reviewKey);

                  return (
                    <article
                      key={item.id}
                      className={`flex flex-col gap-grid-3 rounded-card border border-outline border-l-4 ${accent.border} bg-surface-raised p-card-pad-lg transition-colors duration-hover-colour ease-hover-colour hover:border-dark-tan`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-grid-3">
                        <h2 className="font-title text-title-sm text-on-surface">
                          {item.company_name} · {roleTitle}
                        </h2>
                        <span
                          className={`shrink-0 whitespace-nowrap rounded-full px-grid-3 py-0.5 font-mono text-mono-meta ${accent.badge}`}
                        >
                          {stateLabels[item.state]}
                        </span>
                      </div>

                      {(item.scheduled_at || item.format) && (
                        <div className="flex flex-wrap items-center justify-between gap-grid-3">
                          {item.scheduled_at && (
                            <p className="font-mono text-mono-meta tabular-nums text-on-surface">
                              {formatInterviewDateTime(item.scheduled_at, locale)}
                            </p>
                          )}
                          {item.format && (
                            <span className="whitespace-nowrap rounded-full border border-outline bg-surface-subtle px-grid-3 py-0.5 font-mono text-mono-meta text-text-secondary">
                              {t.messages.formats[item.format]}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-grid-3 border-t border-outline pt-grid-3">
                        {canReview ? (
                          reviewed ? (
                            <button
                              type="button"
                              disabled
                              className="inline-flex min-h-10 cursor-not-allowed items-center gap-grid-2 rounded-control border border-outline bg-surface-subtle px-grid-3 py-grid-1 font-label text-meta-md text-text-secondary"
                            >
                              <StarIcon size={14} />
                              <span>{t.messages.reviewedInterview}</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setReviewTarget({
                                  company: item.company_name,
                                  position: roleTitle,
                                  reviewKey: item.id,
                                  lockCompany: true,
                                  lockPosition: true,
                                })
                              }
                              className="inline-flex min-h-10 items-center gap-grid-2 rounded-control border border-outline bg-surface px-grid-3 py-grid-1 font-label text-meta-md text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:border-primary hover:bg-primary hover:text-on-primary"
                            >
                              <StarIcon size={14} />
                              <span>{t.messages.reviewInterview}</span>
                            </button>
                          )
                        ) : (
                          <span />
                        )}
                        <Link
                          to={path(`/jobs/${resourcePath(roleTitle, item.job_id)}`)}
                          className="font-meta text-meta-sm text-text-secondary underline underline-offset-4 transition-colors duration-hover-colour hover:text-primary-hover"
                        >
                          {t.messages.viewJob}
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </section>
            ) : (
              <section
                role="tabpanel"
                aria-label={t.messages.tabs.system}
                className="divide-y divide-outline border-y border-outline"
              >
                {filteredSystem.map((item) => (
                  <article key={item.id} className="flex flex-col gap-grid-1 py-card-pad">
                    <div className="flex items-baseline justify-between gap-grid-4">
                      <h2 className="font-body text-body-md font-medium text-on-surface">
                        {item.title}
                      </h2>
                      <span className="shrink-0 font-mono text-mono-meta tabular-nums text-text-secondary">
                        {formatShortDate(item.created_at, locale)}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-text-secondary">{item.body}</p>
                  </article>
                ))}
              </section>
            )}
          </div>

          <aside className="flex flex-col gap-card-pad lg:sticky lg:top-28 lg:col-span-4">
            <div className="flex flex-col gap-card-pad rounded-card border border-outline bg-surface-raised p-card-pad-lg">
              <div className="flex items-center justify-between border-b border-outline pb-grid-3">
                <h2 className="font-mono text-mono-meta uppercase tracking-wider text-on-surface">
                  {t.messages.filterTitle}
                </h2>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="font-mono text-mono-meta text-primary-hover underline-offset-4 hover:underline"
                >
                  {t.messages.resetShort}
                </button>
              </div>

              <div className="flex flex-col gap-grid-2">
                <label
                  htmlFor="messages-search"
                  className="font-mono text-meta-sm uppercase tracking-wider text-text-secondary"
                >
                  {t.messages.searchLabel}
                </label>
                <input
                  id="messages-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={t.messages.searchPlaceholder}
                  className="min-h-11 w-full rounded-control border border-outline bg-surface px-grid-3 py-grid-2 font-body text-body-sm text-on-surface placeholder:text-text-secondary focus:border-primary focus:outline-none"
                />
              </div>

              {activeStateOptions.length > 0 && (
                <div className="flex flex-col gap-grid-2 border-t border-outline pt-card-pad">
                  <span className="font-mono text-meta-sm uppercase tracking-wider text-text-secondary">
                    {t.messages.statusLabel}
                  </span>
                  <div
                    role="group"
                    aria-label={t.messages.statusGroupAria}
                    className="flex flex-col gap-grid-1"
                  >
                    <button
                      type="button"
                      onClick={() => setStatusFilter('all')}
                      aria-pressed={statusFilter === 'all'}
                      className={[
                        'flex min-h-10 w-full items-center justify-between rounded-control px-grid-3 py-grid-2 text-meta-md text-on-surface transition-colors duration-hover-colour',
                        statusFilter === 'all'
                          ? 'border border-dark-tan bg-surface-subtle font-label'
                          : 'border border-transparent font-body hover:bg-surface',
                      ].join(' ')}
                    >
                      <span>{t.messages.allStatuses}</span>
                      <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
                        {activeStateItems.length}
                      </span>
                    </button>

                    {activeStateOptions.map((state) => {
                      const active = statusFilter === state;
                      const accent = stateAccent(state);
                      return (
                        <button
                          key={state}
                          type="button"
                          onClick={() => setStatusFilter(state)}
                          aria-pressed={active}
                          className={[
                            'flex min-h-10 w-full items-center justify-between rounded-control px-grid-3 py-grid-2 text-meta-md text-on-surface transition-colors duration-hover-colour',
                            active
                              ? 'border border-dark-tan bg-surface-subtle font-label'
                              : 'border border-transparent font-body hover:bg-surface',
                          ].join(' ')}
                        >
                          <span className="inline-flex items-center gap-grid-2">
                            <span className={`h-4 w-1 rounded-full ${accent.bar}`} />
                            <span>{stateLabels[state]}</span>
                          </span>
                          <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
                            {statusCounts[state] ?? 0}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {tab === 'interviews' && (
                <div className="flex flex-col gap-grid-2 border-t border-outline pt-card-pad">
                  <span className="font-mono text-meta-sm uppercase tracking-wider text-text-secondary">
                    {t.messages.formatLabel}
                  </span>
                  <div
                    role="group"
                    aria-label={t.messages.formatGroupAria}
                    className="flex flex-wrap gap-grid-2"
                  >
                    {(
                      [
                        ['all', t.messages.formatAll],
                        ['online', t.messages.formats.online],
                        ['onsite', t.messages.formats.onsite],
                      ] as const
                    ).map(([value, label]) => {
                      const active = formatFilter === value;
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setFormatFilter(value)}
                          aria-pressed={active}
                          className={[
                            'min-h-10 rounded-full px-grid-3 py-grid-1 font-mono text-mono-meta transition-colors duration-hover-colour',
                            active
                              ? 'bg-primary text-on-primary'
                              : 'border border-outline bg-surface text-text-secondary hover:text-on-surface',
                          ].join(' ')}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-grid-2 border-t border-outline pt-card-pad">
                <label
                  htmlFor="messages-sort"
                  className="font-mono text-meta-sm uppercase tracking-wider text-text-secondary"
                >
                  {t.messages.sortLabel}
                </label>
                <select
                  id="messages-sort"
                  value={sortOrder}
                  onChange={(event) => setSortOrder(event.target.value as MessageSortOrder)}
                  className="min-h-11 w-full cursor-pointer rounded-control border border-outline bg-surface px-grid-3 py-grid-2 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none"
                >
                  <option value="newest">{t.messages.sortNewest}</option>
                  <option value="oldest">{t.messages.sortOldest}</option>
                </select>
              </div>
            </div>
          </aside>
        </div>
      </Container>

      <ShareExperienceModal
        target={reviewTarget}
        onSubmitted={handleReviewSubmitted}
        onClose={() => setReviewTarget(null)}
      />
    </div>
  );
}

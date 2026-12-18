import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { COMPLETENESS_GATE } from '../../components/CompletenessMeter';
import Container from '../../components/Container';
import { ArrowRightIcon, StarIcon } from '../../components/Icon';
import { ErrorPanel } from '../../components/StateBlock';
import { useResumeStatus } from '../../hooks/useResumeStatus';
import { useSession } from '../../hooks/useSession';
import { formatSalaryAmount } from '../../lib/format';
import { format, useLocale, useLocalePath, useMessages } from '../../i18n';
import { initialsOf } from '../../lib/initials';
import { RESUME_MODULE_ORDER, contentModuleProgress } from '../../lib/resumeModules';
import type { ResumeModuleKey } from '../../services/resume';
import type { JobIntentStatus } from '../../services/types';
import JobIntentionModal from './JobIntentionModal';
import ModuleEditorModal from './ModuleEditorModal';
import VersionHistoryDrawer from './VersionHistoryDrawer';

const STAR_PATH = 'M24 3L29.1 18.9L45 24L29.1 29.1L24 45L18.9 29.1L3 24L18.9 18.9L24 3Z';

interface IntentionCell {
  label: string;
  value: string;
  empty?: string;
  mono?: boolean;
  isStatus?: boolean;
  status?: JobIntentStatus;
}

export default function MyResumePage() {
  const t = useMessages();
  const path = useLocalePath();
  const session = useSession();
  const { status, loading, error, reload } = useResumeStatus();
  const starClipId = useId().replace(/:/g, '');

  const [activeModule, setActiveModule] = useState<ResumeModuleKey | null>(null);
  const [versionsOpen, setVersionsOpen] = useState(false);
  const [intentionOpen, setIntentionOpen] = useState(false);
  const [revision, setRevision] = useState(0);
  const { locale } = useLocale();

  function handleRestored() {
    reload();
    setRevision((n) => n + 1);
  }

  const filledMap = new Map(
    status.modules.map((module) => [module.key, module.status === 'filled']),
  );

  // Derived from the API's own module list so the counter and the percentage
  // can never disagree. Falls back to the local list while the status loads.
  const progress = contentModuleProgress(status.modules);
  const contentModules = progress.modules;
  const missingModules = progress.missing;

  const percent = Math.min(100, Math.max(0, Math.round(status.completeness)));
  const meetsGate = percent >= COMPLETENESS_GATE;
  const starFillHeight = (percent / 100) * 48;

  const firstEmptyModule = missingModules[0] ?? 'personal_information';
  const missingPreviewNames = missingModules
    .slice(0, 2)
    .map((key) => t.resume.modules[key])
    .join(', ');

  const intention: IntentionCell[] = [
    {
      label: t.resume.intentionRole,
      value: session?.positions?.length ? session.positions.join(', ') : '',
    },
    {
      label: t.resume.intentionSalaryMonth,
      value: formatSalaryAmount(session?.expected_salary, locale),
      empty: t.resume.intentionSalaryEmpty,
      mono: true,
    },
    {
      label: t.resume.intentionCity,
      value: session?.city || '',
    },
    {
      label: t.resume.intentionStatus,
      value: session?.job_status
        ? (t.resume.jobStatusLabels[session.job_status] ?? session.job_status)
        : '',
      empty: t.resume.intentionNotSet,
      isStatus: true,
      status: session?.job_status,
    },
  ];

  const activeIndex = activeModule ? RESUME_MODULE_ORDER.indexOf(activeModule) : -1;
  const activeNumber = activeIndex >= 0 ? String(activeIndex + 1).padStart(2, '0') : '01';

  const tools: Array<{ title: string; desc: string; to?: string }> = [
    {
      title: t.resume.tools.smartMatching,
      desc: t.resume.tools.smartMatchingDesc,
      to: path('/smart-matching'),
    },
    {
      title: t.resume.tools.growthRecord,
      desc: t.resume.tools.growthRecordDesc,
      to: path('/growth'),
    },
    {
      title: t.resume.tools.messages,
      desc: t.resume.tools.messagesDesc,
      to: path('/messages'),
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
              {t.resume.pageTitle}
            </h1>
            <p className="max-w-2xl text-pretty font-body text-body-md text-on-primary/85">
              {t.resume.lead}
            </p>
          </div>
          <Link
            to={path('/settings')}
            className="inline-flex min-h-10 shrink-0 items-center rounded-control border border-on-primary/40 px-grid-4 py-grid-2 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-on-primary/10"
          >
            {t.settings.title}
          </Link>
        </Container>
      </section>

      <Container className="py-section-sm sm:py-section-md">
        {error && (
          <div className="mb-card-pad">
            <ErrorPanel onRetry={reload} />
          </div>
        )}
        <div className="grid grid-cols-1 items-start gap-section-md lg:grid-cols-[280px_1fr]">
          <aside className="flex flex-col gap-card-pad lg:sticky lg:top-28">
            <div className="flex flex-col gap-card-pad rounded-card border border-outline bg-surface-raised p-card-pad-lg">
              <div className="flex items-center gap-grid-4">
                {session?.image ? (
                  <img
                    src={session.image}
                    alt={session.name || t.resume.pageTitle}
                    className="h-14 w-14 shrink-0 rounded-full border border-outline object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary font-title text-title-sm text-on-primary">
                    {initialsOf(session?.name, session?.email)}
                  </div>
                )}
                <div className="flex min-w-0 flex-col">
                  <span className="truncate font-title text-title-sm text-on-surface">
                    {session?.name || session?.email || t.resume.notFilled}
                  </span>
                  <span className="truncate font-body text-body-sm text-text-secondary">
                    {session?.city || session?.email || ''}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-grid-3 border-t border-outline pt-grid-4">
                <div className="flex items-center justify-between gap-grid-3">
                  <div
                    role="progressbar"
                    aria-valuenow={percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuetext={`${percent}%`}
                    aria-label={t.resume.completeness}
                    className="shrink-0"
                  >
                    <svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true">
                      <defs>
                        <clipPath id={starClipId}>
                          <path d={STAR_PATH} />
                        </clipPath>
                      </defs>
                      <path d={STAR_PATH} className="fill-paper-shadow" />
                      <g clipPath={`url(#${starClipId})`}>
                        <rect
                          x="0"
                          y={48 - starFillHeight}
                          width="48"
                          height={starFillHeight}
                          className="fill-primary"
                        />
                      </g>
                    </svg>
                  </div>
                  <span className="font-mono text-[56px] leading-none tracking-[-0.02em] tabular-nums text-on-surface sm:text-[64px]">
                    {loading ? '--' : `${percent}%`}
                  </span>
                </div>

                {loading ? (
                  <div className="h-5 w-40 animate-pulse rounded-control bg-surface-subtle" />
                ) : (
                  <p className="font-label text-label-md text-primary">
                    {meetsGate
                      ? t.resume.gateMet
                      : format(t.resume.gateRemaining, { missing: missingModules.length })}
                  </p>
                )}
                <p className="font-meta text-meta-sm text-text-secondary">{t.resume.railHelper}</p>
              </div>
            </div>

            <div className="flex flex-col gap-grid-2 rounded-card bg-dark-tan p-card-pad">
              <span className="font-label text-label-md text-on-surface">
                {t.resume.gateTarget}
              </span>
              <span className="font-mono text-mono-meta tabular-nums text-on-surface">
                {t.resume.gateMeta}
              </span>
              <Link
                to={path('/jobs')}
                className="mt-grid-1 inline-flex items-center gap-grid-2 font-label text-label-md text-on-surface underline underline-offset-4 hover:text-primary-hover"
              >
                <span>{t.resume.browseJobs}</span>
                <ArrowRightIcon size={16} />
              </Link>
            </div>
          </aside>

          <div className="flex min-w-0 flex-col gap-section-sm">
            <div className="flex flex-col gap-card-pad">
              <div className="flex flex-col gap-grid-3">
                <div className="flex flex-wrap items-center justify-between gap-grid-3">
                  <span className="font-label text-label-md text-on-surface">
                    {t.resume.jobIntention}
                  </span>
                  <div className="flex flex-wrap items-center gap-grid-2">
                    <button
                      type="button"
                      onClick={() => setIntentionOpen(true)}
                      className="min-h-10 rounded-control border border-primary bg-primary px-grid-4 py-grid-2 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover"
                    >
                      {t.resume.intentionEdit}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveModule('upload_resume')}
                      className="min-h-10 rounded-control border border-outline bg-surface px-grid-4 py-grid-2 font-label text-label-md text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle"
                    >
                      {t.resume.uploadResume}
                    </button>
                  </div>
                </div>

                <dl className="grid grid-cols-1 divide-y divide-outline overflow-hidden rounded-card border border-outline bg-surface-raised sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4">
                  {intention.map((item) => {
                    const shown = item.value || item.empty || t.resume.intentionNotSet;

                    return (
                      <div
                        key={item.label}
                        className="flex min-w-0 flex-col gap-grid-2 px-card-pad py-grid-4"
                      >
                        <dt className="font-mono text-meta-sm font-medium uppercase tracking-wider text-text-secondary">
                          {item.label}
                        </dt>
                        <dd
                          className={
                            item.value
                              ? item.mono
                                ? 'truncate font-mono text-title-sm tabular-nums text-on-surface'
                                : 'truncate font-title text-title-sm text-on-surface'
                              : 'truncate font-body text-body-sm text-text-muted'
                          }
                        >
                          {item.isStatus && item.status ? (
                            <span className="inline-flex items-center gap-grid-2">
                              <span
                                aria-hidden="true"
                                className={
                                  item.status === 'actively_looking'
                                    ? 'h-2 w-2 shrink-0 rounded-full bg-primary'
                                    : item.status === 'open_to_offers'
                                      ? 'h-2 w-2 shrink-0 rounded-full bg-dark-tan'
                                      : 'h-2 w-2 shrink-0 rounded-full bg-text-muted'
                                }
                              />
                              {shown}
                            </span>
                          ) : (
                            shown
                          )}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </div>
            </div>

            <section aria-labelledby="resume-index-heading" className="flex flex-col gap-grid-3">
              <div className="flex flex-wrap items-baseline justify-between gap-grid-4">
                <h2 id="resume-index-heading" className="font-title text-title-md text-on-surface">
                  {t.resume.resumeIndexTitle}
                </h2>
                <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
                  {format(t.resume.modulesCount, {
                    filled: progress.filled,
                    total: progress.total,
                  })}
                </span>
              </div>

              <ul className="divide-y divide-outline overflow-hidden rounded-card border border-outline bg-surface-raised">
                {contentModules.map((key, index) => {
                  const number = String(index + 1).padStart(2, '0');
                  const isFilled = filledMap.get(key) ?? false;

                  return (
                    <li
                      key={key}
                      className="flex flex-wrap items-center justify-between gap-grid-4 px-card-pad py-grid-4 transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle"
                    >
                      <div className="flex min-w-0 items-center gap-card-pad">
                        <span className="w-7 shrink-0 font-mono text-mono-meta tabular-nums text-text-secondary">
                          {number}
                        </span>
                        <span className="truncate font-title text-title-sm text-on-surface">
                          {t.resume.modules[key]}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-grid-2">
                        {loading ? (
                          <span className="h-8 w-20 animate-pulse rounded-control bg-surface-subtle" />
                        ) : isFilled ? (
                          <>
                            <span className="rounded-control bg-primary px-grid-3 py-grid-1 font-mono text-mono-meta text-on-primary">
                              {t.resume.filled}
                            </span>
                            <button
                              type="button"
                              onClick={() => setActiveModule(key)}
                              className="min-h-10 rounded-control border border-outline bg-surface px-grid-3 py-grid-1 font-label text-label-md text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-raised"
                            >
                              {t.resume.edit}
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setActiveModule(key)}
                            className="min-h-10 rounded-control border border-outline bg-surface px-grid-3 py-grid-1 font-mono text-mono-meta text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:border-primary hover:bg-primary hover:text-on-primary"
                          >
                            {t.resume.add}
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="flex flex-col gap-grid-2 rounded-card border border-dashed border-outline bg-surface-subtle p-card-pad sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-grid-3">
                  <StarIcon size={14} className="shrink-0 text-text-muted" />
                  <span className="min-w-0 font-body text-body-sm text-text-secondary">
                    {t.resume.modules.version_history}
                  </span>
                  <span className="shrink-0 rounded-control bg-surface-raised px-grid-2 py-grid-1 font-mono text-meta-sm text-text-secondary">
                    {t.resume.auto}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setVersionsOpen(true)}
                  className="min-h-9 shrink-0 self-start rounded-control border border-outline bg-surface-raised px-grid-3 py-grid-1 font-label text-meta-md text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle sm:self-auto"
                >
                  {t.resume.view}
                </button>
              </div>
            </section>

            <section
              aria-label={t.resume.tools.heading}
              className="grid grid-cols-1 gap-grid-4 md:grid-cols-3"
            >
              {tools.map((tool) =>
                tool.to ? (
                  <Link
                    key={tool.title}
                    to={tool.to}
                    className="group flex flex-col justify-between gap-card-pad rounded-card border border-outline bg-surface p-card-pad transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle"
                  >
                    <div className="flex items-center justify-between gap-grid-2">
                      <StarIcon size={16} className="shrink-0 text-primary" />
                      <ArrowRightIcon
                        size={16}
                        className="text-text-secondary transition-colors duration-hover-colour group-hover:text-on-surface"
                      />
                    </div>
                    <div className="flex flex-col gap-grid-1">
                      <span className="font-title text-title-sm text-on-surface">{tool.title}</span>
                      <span className="font-body text-body-sm text-text-secondary">
                        {tool.desc}
                      </span>
                    </div>
                  </Link>
                ) : (
                  <div
                    key={tool.title}
                    aria-disabled="true"
                    className="flex flex-col justify-between gap-card-pad rounded-card border border-outline bg-surface p-card-pad opacity-80"
                  >
                    <div className="flex items-center justify-between gap-grid-2">
                      <StarIcon size={16} className="shrink-0 text-primary" />
                      <span className="rounded-control bg-surface-subtle px-grid-2 py-grid-1 font-mono text-meta-sm text-text-secondary">
                        {t.resume.comingSoon}
                      </span>
                    </div>
                    <div className="flex flex-col gap-grid-1">
                      <span className="font-title text-title-sm text-on-surface">{tool.title}</span>
                      <span className="font-body text-body-sm text-text-secondary">
                        {tool.desc}
                      </span>
                    </div>
                  </div>
                ),
              )}
            </section>

            {loading ? (
              <div
                aria-busy="true"
                className="flex h-24 animate-pulse items-center justify-between gap-card-pad rounded-card border border-outline bg-surface-raised p-card-pad-lg"
              >
                <div className="flex flex-1 flex-col gap-grid-2">
                  <div className="h-5 w-52 max-w-full rounded-control bg-paper-shadow" />
                  <div className="h-4 w-80 max-w-full rounded-control bg-surface-subtle" />
                </div>
                <div className="h-11 w-36 shrink-0 rounded-control bg-paper-shadow" />
              </div>
            ) : percent === 0 ? (
              <section className="flex flex-col justify-between gap-card-pad rounded-card bg-primary p-card-pad-lg text-on-primary sm:flex-row sm:items-center">
                <div className="flex flex-col gap-grid-1">
                  <h2 className="font-title text-title-sm text-on-primary">
                    {t.resume.gateBannerZeroTitle}
                  </h2>
                  <p className="font-body text-body-sm text-on-primary">
                    {t.resume.gateBannerZeroBody}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModule(firstEmptyModule)}
                  className="min-h-11 shrink-0 rounded-control bg-surface px-card-pad py-grid-3 text-center font-label text-label-md text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:bg-dark-tan"
                >
                  {t.resume.completeResume}
                </button>
              </section>
            ) : !meetsGate ? (
              <section className="flex flex-col justify-between gap-card-pad rounded-card border border-primary/25 bg-terracotta-soft p-card-pad-lg sm:flex-row sm:items-center">
                <div className="flex flex-col gap-grid-1">
                  <h2 className="font-title text-title-sm text-on-surface">
                    {t.resume.gateBannerTitle}
                  </h2>
                  <p className="font-body text-body-sm text-text-secondary">
                    {format(t.resume.gateBannerBody, {
                      modules: missingPreviewNames || t.resume.modules.personal_information,
                    })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModule(firstEmptyModule)}
                  className="min-h-11 shrink-0 rounded-control bg-primary px-card-pad py-grid-3 text-center font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover"
                >
                  {t.resume.completeResume}
                </button>
              </section>
            ) : (
              <section className="flex flex-col justify-between gap-card-pad rounded-card border border-outline bg-surface-raised p-card-pad-lg sm:flex-row sm:items-center">
                <div className="flex flex-col gap-grid-1">
                  <h2 className="font-title text-title-sm text-on-surface">
                    {t.resume.gateBannerReadyTitle}
                  </h2>
                  <p className="font-body text-body-sm text-text-secondary">
                    {t.resume.gateBannerReadyBody}
                  </p>
                </div>
                <Link
                  to={path('/jobs')}
                  className="inline-flex min-h-11 shrink-0 items-center justify-center gap-grid-2 rounded-control bg-primary px-card-pad py-grid-3 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover"
                >
                  <span>{t.resume.browseJobs}</span>
                  <ArrowRightIcon size={16} />
                </Link>
              </section>
            )}
          </div>
        </div>

        <ModuleEditorModal
          key={revision}
          moduleKey={activeModule}
          moduleNumber={activeNumber}
          filled={activeModule ? (filledMap.get(activeModule) ?? false) : false}
          user={session ?? null}
          completeness={percent}
          onChanged={reload}
          onOpenVersions={() => setVersionsOpen(true)}
          onClose={() => setActiveModule(null)}
        />

        <VersionHistoryDrawer
          open={versionsOpen}
          onClose={() => setVersionsOpen(false)}
          onRestored={handleRestored}
        />

        <JobIntentionModal
          open={intentionOpen}
          user={session ?? null}
          completeness={percent}
          onSaved={reload}
          onOpenVersions={() => setVersionsOpen(true)}
          onClose={() => setIntentionOpen(false)}
        />
      </Container>
    </div>
  );
}

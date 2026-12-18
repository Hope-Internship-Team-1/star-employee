import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import Container from '../../components/Container';
import { ArrowRightIcon, MapPinIcon, StarIcon } from '../../components/Icon';
import { ErrorPanel, PageSkeleton, StatePanel } from '../../components/StateBlock';
import { format, useLocale, useLocalePath, useMessages } from '../../i18n';
import { formatSalaryAmount } from '../../lib/format';
import { initialsOf } from '../../lib/initials';
import { RESUME_MODULE_ORDER } from '../../lib/resumeModules';
import { ApiError } from '../../services/client';
import { getPublicProfile } from '../../services/profiles';
import { RESUME_MODULE_KEYS } from '../../services/resume';
import type { ResumeModuleKey } from '../../services/resume';
import type { PublicProfileModules, PublicProfileResponse } from '../../services/types';

type Messages = ReturnType<typeof useMessages>;
type FieldName = string;
type LabelKey = string;
type Column = 'main' | 'aside';

type PeriodFields = {
  start: FieldName;
  end?: FieldName;
  openEnded?: boolean;
};

type ModuleFields =
  | {
      layout: 'dated';
      column: Column;
      moduleKey: keyof PublicProfileModules;
      period: PeriodFields;
      title: FieldName[];
      subtitle?: { field: FieldName; label?: LabelKey }[];
      description?: FieldName;
      link?: FieldName;
    }
  | {
      layout: 'chips';
      column: Column;
      moduleKey: keyof PublicProfileModules;
      text: FieldName;
      years?: FieldName;
    }
  | {
      layout: 'rows';
      column: Column;
      moduleKey: keyof PublicProfileModules;
      primary: FieldName;
      secondary: FieldName[];
    }
  | {
      layout: 'text';
      column: Column;
      moduleKey: keyof PublicProfileModules;
      body: FieldName;
      labelled: { field: FieldName; label: LabelKey }[];
    };

const MODULE_FIELDS: Record<ResumeModuleKey, ModuleFields | null> = {
  personal_information: null,

  education: {
    layout: 'dated',
    column: 'main',
    moduleKey: 'educations',
    period: { start: 'start_year', end: 'end_year', openEnded: true },
    title: ['school'],
    subtitle: [{ field: 'level' }, { field: 'major' }, { field: 'gpa', label: 'gpa' }],
  },

  work_history: {
    layout: 'dated',
    column: 'main',
    moduleKey: 'work_histories',
    period: { start: 'start_date', end: 'end_date', openEnded: true },
    title: ['company_name'],
    subtitle: [{ field: 'position' }],
    description: 'description',
  },

  project_experience: {
    layout: 'dated',
    column: 'main',
    moduleKey: 'project_experiences',
    period: { start: 'start_date', end: 'end_date', openEnded: true },
    title: ['name'],
    subtitle: [{ field: 'role' }],
    description: 'description',
    link: 'link',
  },

  professional_skills: {
    layout: 'chips',
    column: 'aside',
    moduleKey: 'professional_skills',
    text: 'name',
    years: 'years',
  },

  honours: {
    layout: 'dated',
    column: 'aside',
    moduleKey: 'honours',
    period: { start: 'date' },
    title: ['title'],
    subtitle: [{ field: 'issuer' }],
  },

  language_proficiency: {
    layout: 'rows',
    column: 'aside',
    moduleKey: 'languages',
    primary: 'language',
    secondary: ['certificate', 'score'],
  },

  certificates: {
    layout: 'dated',
    column: 'aside',
    moduleKey: 'certificates',
    period: { start: 'date' },
    title: ['name'],
    subtitle: [{ field: 'issuer' }],
  },

  self_evaluation: {
    layout: 'text',
    column: 'main',
    moduleKey: 'self_evaluation',
    body: 'summary',
    labelled: [
      { field: 'strengths', label: 'strengths' },
      { field: 'development_area', label: 'developmentArea' },
    ],
  },

  internship_experience: {
    layout: 'dated',
    column: 'main',
    moduleKey: 'internships',
    period: { start: 'start_date', end: 'end_date', openEnded: true },
    title: ['organisation'],
    subtitle: [{ field: 'position' }],
  },

  career_plan: {
    layout: 'dated',
    column: 'main',
    moduleKey: 'career_plan',
    period: { start: 'timeline' },
    title: ['target_role', 'target_city'],
    description: 'plan',
  },

  version_history: null,
  upload_resume: null,
};

const META_KEYS = new Set(['id', 'created_at', 'updated_at', 'user_id']);

function field(item: unknown, key: string): string {
  const value = (item as Record<string, unknown> | null)?.[key];
  return value === null || value === undefined ? '' : String(value).trim();
}

function itemKey(item: unknown, index: number): string {
  return field(item, 'id') || String(index);
}

function joinParts(parts: (string | false | undefined)[], separator = ' · '): string {
  return parts.filter(Boolean).join(separator);
}

function formatDateToken(raw: string, locale: string): string {
  if (!raw) return '';
  if (/^\d{4}$/.test(raw)) return raw;
  const parsed = Date.parse(raw);
  if (Number.isNaN(parsed)) return raw;
  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    month: 'short',
    year: 'numeric',
  }).format(new Date(parsed));
}

function periodOf(item: unknown, p: PeriodFields, t: Messages, locale: string): string {
  const start = formatDateToken(field(item, p.start), locale);
  const end = p.end ? formatDateToken(field(item, p.end), locale) : '';
  if (start && end) return `${start} – ${end}`;
  if (start) return p.openEnded && p.end ? `${start} – ${t.profile.present}` : start;
  return end;
}

function hasValues(record: unknown): boolean {
  return Object.entries((record ?? {}) as Record<string, unknown>).some(
    ([key, value]) =>
      !META_KEYS.has(key) && value !== null && value !== undefined && String(value).trim() !== '',
  );
}

function extractItems(modules: PublicProfileModules, key: keyof PublicProfileModules): unknown[] {
  const raw = modules[key];
  if (Array.isArray(raw)) return raw;
  return raw && hasValues(raw) ? [raw] : [];
}

function renderModule(def: ModuleFields, items: unknown[], t: Messages, locale: string): ReactNode {
  switch (def.layout) {
    case 'dated':
      return (
        <ol className="flex flex-col">
          {items.map((item, i) => (
            <DatedBlock
              key={itemKey(item, i)}
              isLast={i === items.length - 1}
              entry={{
                period: periodOf(item, def.period, t, locale),
                title: joinParts(def.title.map((f) => field(item, f))),
                subtitle: joinParts(
                  (def.subtitle ?? []).map((s) => {
                    const value = field(item, s.field);
                    return value && (s.label ? `${t.resume.fields[s.label]} ${value}` : value);
                  }),
                ),
                description: def.description ? field(item, def.description) : '',
                href: def.link ? field(item, def.link) : '',
              }}
            />
          ))}
        </ol>
      );

    case 'chips':
      return (
        <ul className="flex flex-wrap gap-2">
          {items.map((item, i) => {
            const years = def.years ? field(item, def.years) : '';
            return (
              <li
                key={itemKey(item, i)}
                className="inline-flex items-center gap-1.5 rounded-full border border-outline bg-surface-subtle px-3 py-1 font-label text-body-sm text-on-surface"
              >
                <span>{field(item, def.text)}</span>
                {years && (
                  <span className="font-mono text-[11px] text-text-secondary">
                    {format(t.profile.yearsShort, { n: years })}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      );

    case 'rows':
      return (
        <div className="flex flex-col gap-2">
          {items.map((item, i) => (
            <div
              key={itemKey(item, i)}
              className="flex items-center justify-between gap-grid-3 rounded-control border border-outline/70 bg-surface-subtle/60 px-3 py-2.5"
            >
              <span className="font-label text-body-sm font-semibold text-on-surface">
                {field(item, def.primary)}
              </span>
              <span className="shrink-0 font-mono text-meta-sm tabular-nums text-text-secondary">
                {joinParts(def.secondary.map((f) => field(item, f)))}
              </span>
            </div>
          ))}
        </div>
      );

    case 'text':
      return items.map((item, i) => (
        <div key={itemKey(item, i)} className="flex flex-col gap-grid-3">
          {field(item, def.body) && (
            <p className="font-body text-body-sm leading-relaxed text-on-surface sm:text-body-md">
              {field(item, def.body)}
            </p>
          )}
          {def.labelled.map((l) => (
            <LabelledText
              key={l.field}
              label={t.resume.fields[l.label]}
              value={field(item, l.field)}
            />
          ))}
        </div>
      ));
  }
}

type FetchState =
  | { status: 'loading' }
  | { status: 'not_found' }
  | { status: 'error' }
  | { status: 'ready'; data: PublicProfileResponse };

export default function PublicProfilePage() {
  const { handle = '' } = useParams();
  return <PublicProfileView key={handle} handle={handle} />;
}

function PublicProfileView({ handle }: { handle: string }) {
  const t = useMessages();
  const path = useLocalePath();
  const { locale } = useLocale();
  const trimmedHandle = handle.trim();
  const [state, setState] = useState<FetchState>(() =>
    trimmedHandle ? { status: 'loading' } : { status: 'not_found' },
  );

  const load = useCallback(async () => {
    if (!trimmedHandle) {
      setState({ status: 'not_found' });
      return;
    }
    setState({ status: 'loading' });
    try {
      const data = await getPublicProfile(trimmedHandle);
      setState({ status: 'ready', data });
    } catch (error) {
      if (error instanceof ApiError && (error.status === 404 || error.status === 403)) {
        setState({ status: 'not_found' });
        return;
      }
      setState({ status: 'error' });
    }
  }, [trimmedHandle]);

  useEffect(() => {
    if (!trimmedHandle) return;
    let active = true;
    getPublicProfile(trimmedHandle)
      .then((data) => {
        if (active) setState({ status: 'ready', data });
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof ApiError && (error.status === 404 || error.status === 403)) {
          setState({ status: 'not_found' });
          return;
        }
        setState({ status: 'error' });
      });
    return () => {
      active = false;
    };
  }, [trimmedHandle]);

  if (state.status === 'loading') return <PageSkeleton />;

  if (state.status === 'not_found') {
    return (
      <Container className="py-section-md">
        <StatePanel
          message={`${t.profile.notFoundTitle} — ${t.profile.notFoundDesc}`}
          action={
            <Link
              to={path('/')}
              className="rounded-control bg-primary px-grid-4 py-grid-2 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover"
            >
              {t.profile.backHome}
            </Link>
          }
        />
      </Container>
    );
  }

  if (state.status === 'error') {
    return (
      <Container className="py-section-md">
        <ErrorPanel onRetry={load} />
      </Container>
    );
  }

  const { profile, modules, is_owner, is_public } = state.data;

  const displayedModules = RESUME_MODULE_ORDER.filter(
    (key) => key !== 'version_history' && key !== 'upload_resume',
  );

  const filledCount = displayedModules.filter((key) => {
    if (key === 'personal_information') {
      return Boolean(profile.name || profile.city || profile.email);
    }
    const def = MODULE_FIELDS[key];
    return def ? extractItems(modules, def.moduleKey).length > 0 : false;
  }).length;

  const percent = Math.min(100, Math.max(0, Math.round(profile.completeness)));

  const numberOf = (key: ResumeModuleKey) =>
    String(RESUME_MODULE_ORDER.indexOf(key) + 1).padStart(2, '0');

  const displayName = profile.name || profile.handle || t.resume.notFilled;
  const positions = profile.positions && profile.positions.length > 0 ? profile.positions : [];
  const updatedLabel = profile.updated_at ? formatDateToken(profile.updated_at, locale) : '';

  const intention = [
    { label: t.profile.intRoleLbl, value: positions.join(', ') },
    {
      label: t.profile.intSalaryLbl,
      value: formatSalaryAmount(profile.expected_salary, locale),
    },
    { label: t.profile.intCityLbl, value: profile.city || '' },
    {
      label: t.profile.intStatusLbl,
      value: profile.job_status
        ? (t.resume.jobStatusLabels[profile.job_status] ?? profile.job_status)
        : '',
    },
  ];

  const renderColumn = (column: Column) =>
    RESUME_MODULE_KEYS.map((key) => {
      const def = MODULE_FIELDS[key];
      if (!def || def.column !== column) return null;
      const items = extractItems(modules, def.moduleKey);
      if (items.length === 0) return null;

      return (
        <SectionCard key={key} id={key} number={numberOf(key)} title={t.resume.modules[key]}>
          {renderModule(def, items, t, locale)}
        </SectionCard>
      );
    });

  return (
    <div className="es-page-enter flex flex-col">
      {is_owner && !is_public && (
        <div className="border-b border-primary/30 bg-dark-tan">
          <Container className="flex flex-col items-start justify-between gap-grid-2 py-grid-3 sm:flex-row sm:items-center sm:gap-grid-3">
            <p className="font-body text-body-sm text-on-surface">{t.profile.privateBanner}</p>
            <Link
              to={path('/settings')}
              className="shrink-0 rounded-control bg-primary px-grid-3 py-grid-1 font-label text-body-sm text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover"
            >
              {t.profile.manageVisibility}
            </Link>
          </Container>
        </div>
      )}

      {/* Cover */}
      <section className="relative overflow-hidden border-b border-primary-hover bg-primary text-on-primary">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-[280px] w-[280px] select-none sm:h-[360px] sm:w-[360px]"
          viewBox="0 0 200 200"
          fill="none"
        >
          <path
            d="M100 10L123.5 72.5L190 76.5L138 118.5L155 184L100 146.5L45 184L62 118.5L10 76.5L76.5 72.5L100 10Z"
            stroke="rgba(250,247,242,0.18)"
            strokeWidth="2"
          />
        </svg>

        <Container className="relative z-10 flex flex-col gap-5 py-7 sm:flex-row sm:items-center sm:justify-between sm:gap-section-sm sm:py-10">
          <div className="flex min-w-0 flex-1 items-start gap-4 sm:items-center sm:gap-6">
            {profile.image ? (
              <img
                src={profile.image}
                alt={displayName}
                className="h-16 w-16 shrink-0 rounded-full border-2 border-on-primary/40 object-cover sm:h-24 sm:w-24"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-on-primary/40 bg-surface font-display text-[26px] font-medium leading-none text-primary sm:h-24 sm:w-24 sm:text-[38px]">
                {initialsOf(profile.name, profile.email)}
              </div>
            )}

            <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-on-primary/15 px-2.5 py-0.5 font-mono text-[11px] font-medium text-on-primary">
                  /u/{profile.handle}
                </span>
                {profile.highest_education && (
                  <span className="inline-flex items-center rounded-full border border-on-primary/25 px-2 py-0.5 font-mono text-[11px] text-on-primary/90">
                    {profile.highest_education}
                  </span>
                )}
              </div>

              <h1 className="break-words font-display text-[22px] font-semibold leading-tight tracking-tight text-on-primary sm:text-[36px] lg:text-[42px]">
                {displayName}
              </h1>

              {positions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {positions.map((role) => (
                    <span
                      key={role}
                      className="rounded-control bg-on-primary/12 px-2 py-0.5 font-body text-meta-sm text-on-primary/95 sm:text-body-sm"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              )}

              {(profile.city || profile.phone || profile.email) && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 font-mono text-[12px] text-on-primary/85">
                  {profile.city && (
                    <span className="inline-flex items-center gap-1">
                      <MapPinIcon size={13} className="shrink-0 opacity-80" />
                      {profile.city}
                    </span>
                  )}
                  {profile.phone && <span className="break-all">{profile.phone}</span>}
                  {profile.email && <span className="break-all">{profile.email}</span>}
                </div>
              )}
            </div>
          </div>

          {/* Completeness pill card */}
          <div className="flex shrink-0 items-center justify-between gap-4 rounded-card border border-on-primary/20 bg-on-primary/10 px-4 py-3 backdrop-blur-sm sm:min-w-[176px] sm:flex-col sm:items-end sm:gap-2">
            <div className="flex items-center gap-2 sm:flex-col sm:items-end sm:gap-0.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-on-primary/80">
                {t.resume.completeness}
              </span>
              <span className="font-mono text-title-md font-semibold tabular-nums text-on-primary sm:text-[28px] sm:leading-none">
                {percent}%
              </span>
            </div>
            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-on-primary/25 sm:w-full">
              <div
                className="h-full rounded-full bg-surface transition-all"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        </Container>
      </section>

      {/* Job intention strip */}
      <section className="border-b border-outline bg-surface-raised">
        <Container className="grid grid-cols-2 md:grid-cols-4">
          {intention.map((item, i) => (
            <div
              key={item.label}
              className={[
                'flex min-w-0 flex-col gap-1 py-3.5 sm:py-4',
                i < 2 ? 'border-b border-outline md:border-b-0' : '',
                i % 2 === 0 ? 'pr-3 sm:pr-5' : 'border-l border-outline pl-3 sm:pl-5',
                i === 0
                  ? 'md:border-l-0 md:pl-0 md:pr-6'
                  : i === intention.length - 1
                    ? 'md:border-l md:border-outline md:pl-6 md:pr-0'
                    : 'md:border-l md:border-outline md:px-6',
              ].join(' ')}
            >
              <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-text-secondary">
                {item.label}
              </span>
              <span
                className={[
                  'break-words font-label text-body-sm sm:text-body-md',
                  item.value ? 'font-semibold text-on-surface' : 'font-normal text-text-secondary',
                ].join(' ')}
              >
                {item.value || t.resume.notFilled}
              </span>
            </div>
          ))}
        </Container>
      </section>

      {/* Body */}
      <Container className="grid grid-cols-1 items-start gap-4 py-6 sm:gap-6 sm:py-8 lg:grid-cols-[1fr_360px]">
        <div className="flex min-w-0 flex-col gap-4 sm:gap-6">{renderColumn('main')}</div>
        <aside className="flex min-w-0 flex-col gap-4 sm:gap-6">{renderColumn('aside')}</aside>
      </Container>

      {/* Footer */}
      <footer className="mt-auto border-t border-outline bg-surface-subtle">
        <Container className="flex flex-col gap-1 py-4 font-mono text-[12px] tabular-nums text-text-secondary sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <span>{updatedLabel ? format(t.profile.footerUpdated, { date: updatedLabel }) : ''}</span>
          <span>
            {format(t.resume.modulesCount, {
              filled: filledCount,
              total: displayedModules.length,
            })}
          </span>
        </Container>
      </footer>
    </div>
  );
}

type DatedEntry = {
  period: string;
  title: string;
  subtitle?: string;
  description?: string;
  href?: string;
};

function SectionCard({
  id,
  number,
  title,
  children,
}: {
  id: string;
  number: string;
  title: string;
  children: ReactNode;
}) {
  const headingId = `profile-${id}-heading`;
  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-4 rounded-card-lg border border-outline bg-surface-raised p-4 sm:gap-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3 border-b border-outline pb-3">
        <div className="flex min-w-0 items-center gap-2">
          <StarIcon size={14} className="shrink-0 text-primary" />
          <h2
            id={headingId}
            className="truncate font-title text-title-sm text-on-surface sm:text-title-md"
          >
            {title}
          </h2>
        </div>
        <span className="shrink-0 font-mono text-meta-sm tabular-nums text-text-secondary">
          {number}
        </span>
      </div>
      <div>{children}</div>
    </section>
  );
}

function DatedBlock({ entry, isLast }: { entry: DatedEntry; isLast: boolean }) {
  return (
    <li
      className={['relative border-l-2 border-outline/80 pl-4', isLast ? 'pb-0' : 'pb-5'].join(' ')}
    >
      <span
        aria-hidden="true"
        className="absolute -left-[6px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-surface-raised"
      />
      <div className="flex flex-col gap-1">
        {entry.period && (
          <span className="w-fit rounded-control border border-outline/70 bg-surface-subtle px-2 py-0.5 font-mono text-[11px] tabular-nums text-text-secondary">
            {entry.period}
          </span>
        )}
        <h3 className="break-words pt-0.5 font-label text-body-md font-semibold text-on-surface sm:text-title-sm">
          {entry.title}
        </h3>
        {entry.subtitle && (
          <p className="break-words font-body text-body-sm font-medium text-primary-hover">
            {entry.subtitle}
          </p>
        )}
        {entry.description && (
          <p className="break-words pt-1 font-body text-body-sm leading-relaxed text-text-secondary">
            {entry.description}
          </p>
        )}
        {entry.href && (
          <a
            href={entry.href}
            target="_blank"
            rel="noreferrer noopener"
            className="mt-1 inline-flex w-fit items-center gap-1 break-all font-mono text-meta-sm text-primary underline underline-offset-4 hover:text-primary-hover"
          >
            <span>{entry.href}</span>
            <ArrowRightIcon size={12} className="shrink-0" />
          </a>
        )}
      </div>
    </li>
  );
}

function LabelledText({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div className="flex flex-col gap-1 rounded-control border border-outline/70 bg-surface-subtle/60 p-3">
      <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-text-secondary">
        {label}
      </span>
      <span className="break-words font-body text-body-sm leading-relaxed text-on-surface">
        {value}
      </span>
    </div>
  );
}

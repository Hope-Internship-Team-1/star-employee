import { useId } from 'react';
import type { ReactNode } from 'react';
import Container from '../../components/Container';
import { ErrorPanel } from '../../components/StateBlock';
import { useResumeResource } from '../../hooks/useResumeResource';
import { useResumeSingleton } from '../../hooks/useResumeSingleton';
import { useResumeStatus } from '../../hooks/useResumeStatus';
import { useSession } from '../../hooks/useSession';
import { format, useLocale, useMessages } from '../../i18n';
import { formatSalaryAmount } from '../../lib/format';
import { initialsOf } from '../../lib/initials';
import { RESUME_MODULE_ORDER } from '../../lib/resumeModules';
import {
  RESUME_MODULE_KEYS,
  careerPlan,
  certificates,
  educations,
  honours,
  internships,
  languages,
  professionalSkills,
  projectExperiences,
  selfEvaluation,
  workHistories,
} from '../../services/resume';
import type { ResumeModuleKey, ResumeResource, SingletonResource } from '../../services/resume';

/**
 * Read-only profile built from the resume resources.
 *
 * Structure of this file:
 *   1. MODULE_FIELDS  – which backend fields feed each RESUME_MODULE_KEY (data mapping only)
 *   2. renderModule   – turns a field map + fetched items into markup (layout only)
 *   3. SOURCES        – which services/resume export fetches each key
 *   4. MyProfilePage  – loops RESUME_MODULE_KEYS and renders one section per mapped key
 *
 * ASSUMPTIONS (adjust to your backend):
 * - Field names in MODULE_FIELDS are the property names on your item types
 *   (EducationEntry, WorkHistory, ... in services/types).
 * - `session` has name, email, image, city, phone, positions[], highest_education.
 */

type ResumeEntry = { id: string; created_at?: string };
type Messages = ReturnType<typeof useMessages>;

/* ============================ 1. FIELD MAP ============================ */

/** Property name on a resume item, e.g. 'school'. */
type FieldName = string;
/** Key of t.resume.fields, used to prefix a value with its label, e.g. "GPA 3.7". */
type LabelKey = string;

type Column = 'main' | 'aside';

/** Period shown above a dated entry. */
type PeriodFields = {
  start: FieldName;
  end?: FieldName;
  /** When there is a start but no end, show "start – Present". */
  openEnded?: boolean;
};

type ModuleFields =
  /** Timeline entry: period, title, subtitle, description, optional link. */
  | {
      layout: 'dated';
      column: Column;
      period: PeriodFields;
      title: FieldName[];
      subtitle?: { field: FieldName; label?: LabelKey }[];
      description?: FieldName;
      link?: FieldName;
    }
  /** Compact tag with an optional "N yr" suffix. */
  | { layout: 'chips'; column: Column; text: FieldName; years?: FieldName }
  /** Two-column row: bold name on the left, muted details on the right. */
  | { layout: 'rows'; column: Column; primary: FieldName; secondary: FieldName[] }
  /** Free text paragraph followed by labelled text blocks. */
  | {
      layout: 'text';
      column: Column;
      body: FieldName;
      labelled: { field: FieldName; label: LabelKey }[];
    };

/**
 * Exactly one entry per RESUME_MODULE_KEY (TypeScript enforces this).
 * `null` = not rendered as a section (shown elsewhere or not display data).
 */
const MODULE_FIELDS: Record<ResumeModuleKey, ModuleFields | null> = {
  /** Cover + intention strip come from the session, not from a resource section. */
  personal_information: null,

  education: {
    layout: 'dated',
    column: 'main',
    period: { start: 'startYear', end: 'endYear', openEnded: true },
    title: ['school'],
    subtitle: [{ field: 'level' }, { field: 'major' }, { field: 'gpa', label: 'gpa' }],
  },

  work_history: {
    layout: 'dated',
    column: 'main',
    period: { start: 'startDate', end: 'endDate', openEnded: true },
    title: ['companyName'],
    subtitle: [{ field: 'position' }],
    description: 'description',
  },

  project_experience: {
    layout: 'dated',
    column: 'main',
    period: { start: 'startDate', end: 'endDate', openEnded: true },
    title: ['projectName'],
    subtitle: [{ field: 'role' }],
    description: 'description',
    link: 'link',
  },

  professional_skills: {
    layout: 'chips',
    column: 'aside',
    text: 'skillName',
    years: 'years',
  },

  honours: {
    layout: 'dated',
    column: 'aside',
    period: { start: 'date' },
    title: ['title'],
    subtitle: [{ field: 'issuer' }],
    description: 'description',
  },

  language_proficiency: {
    layout: 'rows',
    column: 'aside',
    primary: 'language',
    secondary: ['certificate', 'score'],
  },

  certificates: {
    layout: 'dated',
    column: 'aside',
    period: { start: 'date', end: 'expiry' },
    title: ['certificateName'],
    subtitle: [{ field: 'issuer' }],
  },

  self_evaluation: {
    layout: 'text',
    column: 'main',
    body: 'summary',
    labelled: [
      { field: 'strengths', label: 'strengths' },
      { field: 'developmentArea', label: 'developmentArea' },
    ],
  },

  internship_experience: {
    layout: 'dated',
    column: 'main',
    period: { start: 'startDate', end: 'endDate', openEnded: true },
    title: ['companyName'],
    subtitle: [{ field: 'position' }],
    description: 'description',
  },

  career_plan: {
    layout: 'dated',
    column: 'main',
    period: { start: 'timeline' },
    title: ['targetRole', 'targetCity'],
    description: 'plan',
  },

  /** Generated automatically, not part of the public profile. */
  version_history: null,
  /** Upload action, nothing to display. */
  upload_resume: null,
};

/* ============================ 2. RENDERING ============================ */

/** Safe string read from a resource item. */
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

function periodOf(item: unknown, p: PeriodFields, t: Messages): string {
  const start = field(item, p.start);
  const end = p.end ? field(item, p.end) : '';
  if (start && end) return `${start} – ${end}`;
  if (start) return p.openEnded && p.end ? `${start} – ${t.profile.present}` : start;
  return end;
}

/** Turns one module's field map into a render function for its fetched items. */
function renderModule(def: ModuleFields, t: Messages): (items: unknown[]) => ReactNode {
  switch (def.layout) {
    case 'dated':
      return (items) =>
        items.map((item, i) => (
          <DatedBlock
            key={itemKey(item, i)}
            entry={{
              period: periodOf(item, def.period, t),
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
        ));

    case 'chips':
      return (items) => (
        <ul className="flex flex-wrap gap-grid-2">
          {items.map((item, i) => {
            const years = def.years ? field(item, def.years) : '';
            return (
              <li
                key={itemKey(item, i)}
                className="rounded-control border border-outline bg-surface-subtle px-grid-3 py-grid-1 font-mono text-meta-sm font-medium uppercase tracking-[0.04em] text-on-surface"
              >
                {joinParts([
                  field(item, def.text),
                  years && format(t.profile.yearsShort, { n: years }),
                ])}
              </li>
            );
          })}
        </ul>
      );

    case 'rows':
      return (items) =>
        items.map((item, i) => (
          <div
            key={itemKey(item, i)}
            className="flex items-baseline justify-between gap-grid-4 border-b border-outline/60 pb-grid-2 last:border-b-0 last:pb-0"
          >
            <span className="font-label text-body-md font-semibold text-on-surface">
              {field(item, def.primary)}
            </span>
            <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
              {joinParts(def.secondary.map((f) => field(item, f)))}
            </span>
          </div>
        ));

    case 'text':
      return (items) =>
        items.map((item, i) => (
          <div key={itemKey(item, i)} className="flex flex-col gap-grid-3">
            {field(item, def.body) && (
              <p className="font-body text-body-md text-on-surface">{field(item, def.body)}</p>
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

/* ============================ 3. SOURCES ============================ */

type Source =
  | { kind: 'list'; resource: ResumeResource<ResumeEntry> }
  | { kind: 'single'; resource: SingletonResource<unknown> };

/** Which services/resume export fetches each module. Keys without a source are not fetched. */
const SOURCES: Partial<Record<ResumeModuleKey, Source>> = {
  education: { kind: 'list', resource: educations },
  work_history: { kind: 'list', resource: workHistories },
  project_experience: { kind: 'list', resource: projectExperiences },
  professional_skills: { kind: 'list', resource: professionalSkills },
  honours: { kind: 'list', resource: honours },
  language_proficiency: { kind: 'list', resource: languages },
  certificates: { kind: 'list', resource: certificates },
  internship_experience: { kind: 'list', resource: internships },
  self_evaluation: { kind: 'single', resource: selfEvaluation },
  career_plan: { kind: 'single', resource: careerPlan },
};

const STAR_PATH =
  'M90 10L111.5 66.8L172 70.6L124.8 109.2L140.2 168.4L90 134.2L39.8 168.4L55.2 109.2L8 70.6L68.5 66.8L90 10Z';

/* ============================ 4. PAGE ============================ */

export default function MyProfilePage() {
  const t = useMessages();
  const { locale } = useLocale();
  const session = useSession();
  const { status } = useResumeStatus();
  const starClipId = useId().replace(/:/g, '');

  const filledMap = new Map(status.modules.map((m) => [m.key, m.status === 'filled']));
  const displayedModules = RESUME_MODULE_ORDER.filter(
    (key) => key !== 'version_history' && key !== 'upload_resume',
  );
  const filledCount = displayedModules.filter((key) => filledMap.get(key)).length;

  const percent = Math.min(100, Math.max(0, Math.round(status.completeness)));
  const starFillTop = Math.round(168.4 - 158.4 * (percent / 100));

  const numberOf = (key: ResumeModuleKey) =>
    String(RESUME_MODULE_ORDER.indexOf(key) + 1).padStart(2, '0');

  const displayName = session?.name || session?.email || t.resume.notFilled;
  const positions = session?.positions && session.positions.length > 0 ? session.positions : [];
  const contactLine = joinParts([session?.city, session?.phone, session?.email]);

  const intention = [
    { label: t.profile.intRoleLbl, value: positions.join(', ') },
    {
      label: t.profile.intSalaryLbl,
      value: formatSalaryAmount(session?.expected_salary, locale),
    },
    { label: t.profile.intCityLbl, value: session?.city || '' },
    {
      label: t.profile.intStatusLbl,
      value: session?.job_status
        ? (t.resume.jobStatusLabels[session.job_status] ?? session.job_status)
        : '',
    },
  ];

  /** One numbered, self-fetching section per mapped RESUME_MODULE_KEY in the given column. */
  const renderColumn = (column: Column) =>
    RESUME_MODULE_KEYS.map((key) => {
      const def = MODULE_FIELDS[key];
      const source = SOURCES[key];
      if (!def || !source || def.column !== column) return null;

      const common = {
        id: key,
        number: numberOf(key),
        title: t.resume.modules[key],
        render: renderModule(def, t),
      };
      return source.kind === 'list' ? (
        <ListSection key={key} resource={source.resource} {...common} />
      ) : (
        <SingletonSection key={key} resource={source.resource} {...common} />
      );
    });

  return (
    <div className="es-page-enter flex flex-col">
      {/* Cover */}
      <section className="flex min-h-[280px] items-center border-b border-primary-hover bg-primary text-on-primary">
        <Container className="flex w-full flex-col justify-between gap-section-sm py-section-sm lg:flex-row lg:items-center">
          <div className="flex min-w-0 flex-col items-start gap-section-sm sm:flex-row sm:items-center">
            {session?.image ? (
              <img
                src={session.image}
                alt={displayName}
                className="h-[120px] w-[120px] shrink-0 rounded-full border-2 border-on-primary/30 object-cover"
              />
            ) : (
              <div className="flex h-[120px] w-[120px] shrink-0 items-center justify-center rounded-full border-2 border-on-primary/30 bg-surface font-display text-[48px] font-medium leading-none text-primary">
                {initialsOf(session?.name, session?.email)}
              </div>
            )}

            <div className="flex min-w-0 flex-col gap-grid-2">
              <span className="font-mono text-meta-sm font-medium uppercase tracking-widest text-on-primary">
                {t.profile.coverEyebrow}
              </span>
              <h1 className="text-balance font-display text-[32px] font-semibold uppercase leading-[38px] tracking-tight text-on-primary sm:text-[56px] sm:leading-[60px]">
                {displayName}
              </h1>
              {positions.length > 0 && (
                <p className="font-lead text-lead-md text-on-primary">{positions.join(' · ')}</p>
              )}
              {contactLine && (
                <p className="font-mono text-mono-meta tabular-nums text-on-primary">
                  {contactLine}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-start lg:justify-end">
            <svg
              width="168"
              height="168"
              viewBox="0 0 180 180"
              role="img"
              aria-label={`${percent}% ${t.resume.completeness}`}
              className="shrink-0"
            >
              <defs>
                <clipPath id={starClipId}>
                  <path d={STAR_PATH} />
                </clipPath>
              </defs>
              <path d={STAR_PATH} fill="#964322" />
              <g clipPath={`url(#${starClipId})`}>
                <rect x="0" y={starFillTop} width="180" height={180 - starFillTop} fill="#FAF7F2" />
              </g>
              <path
                d={STAR_PATH}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <text
                x="90"
                y="110"
                textAnchor="middle"
                fill="#24211D"
                className="font-mono"
                style={{ fontSize: 28, fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}
              >
                {percent}%
              </text>
            </svg>
          </div>
        </Container>
      </section>

      {/* Job intention strip */}
      <section className="border-b border-outline bg-dark-tan/20">
        <Container className="grid grid-cols-1 divide-y divide-outline md:grid-cols-4 md:divide-x md:divide-y-0">
          {intention.map((item, i) => (
            <div
              key={item.label}
              className={[
                'flex min-w-0 flex-col gap-grid-2 py-card-pad-lg',
                i === 0
                  ? 'md:pr-card-pad-lg'
                  : i === intention.length - 1
                    ? 'md:pl-card-pad-lg'
                    : 'md:px-card-pad-lg',
              ].join(' ')}
            >
              <span className="font-mono text-meta-sm font-medium uppercase tracking-wider text-text-secondary">
                {item.label}
              </span>
              <span className="font-title text-title-sm font-semibold text-on-surface">
                {item.value || t.resume.notFilled}
              </span>
            </div>
          ))}
        </Container>
      </section>

      {/* Body: one section per mapped RESUME_MODULE_KEY */}
      <Container className="grid grid-cols-1 items-start gap-section-md py-section-sm lg:grid-cols-[1fr_420px]">
        <div className="flex min-w-0 flex-col gap-section-sm">{renderColumn('main')}</div>
        <aside className="flex min-w-0 flex-col gap-section-sm">{renderColumn('aside')}</aside>
      </Container>

      {/* Footer */}
      <footer className="border-t border-outline bg-surface-subtle">
        <Container className="flex flex-wrap items-center justify-end gap-grid-4 py-card-pad font-mono text-mono-meta tabular-nums text-text-secondary">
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

/* ----------------------------- Sub-components ----------------------------- */

type DatedEntry = {
  period: string;
  title: string;
  subtitle?: string;
  description?: string;
  href?: string;
};

type SectionProps = {
  id: string;
  number: string;
  title: string;
  render: (items: unknown[]) => ReactNode;
};

/** List modules (education, work history, ...): fetched with useResumeResource. */
function ListSection({
  resource,
  ...frame
}: SectionProps & { resource: ResumeResource<ResumeEntry> }) {
  const { items, loading, error, reload } = useResumeResource(resource);
  return (
    <SectionBody {...frame} items={items ?? []} loading={loading} error={error} onRetry={reload} />
  );
}

/** Single-record modules (self_evaluation, career_plan): fetched with useResumeSingleton. */
function SingletonSection({
  resource,
  ...frame
}: SectionProps & { resource: SingletonResource<unknown> }) {
  const { item, loading, error, reload } = useResumeSingleton(resource);
  const items = item && hasValues(item) ? [item] : [];
  return <SectionBody {...frame} items={items} loading={loading} error={error} onRetry={reload} />;
}

const META_KEYS = new Set(['id', 'created_at', 'updated_at', 'user_id']);

/** True when a singleton record has at least one non-empty content field. */
function hasValues(record: unknown): boolean {
  return Object.entries((record ?? {}) as Record<string, unknown>).some(
    ([key, value]) =>
      !META_KEYS.has(key) && value !== null && value !== undefined && String(value).trim() !== '',
  );
}

/**
 * Shared section UI: skeleton while loading, error panel with retry on failure,
 * nothing when there is no data.
 */
function SectionBody({
  id,
  number,
  title,
  render,
  items,
  loading,
  error,
  onRetry,
}: SectionProps & {
  items: unknown[];
  loading: boolean;
  error: boolean;
  onRetry: () => void;
}) {
  if (loading) {
    return (
      <SectionFrame id={id} number={number} title={title}>
        <div aria-busy="true" className="flex flex-col gap-grid-2">
          <div className="h-5 w-40 animate-pulse rounded-control bg-surface-subtle" />
          <div className="h-4 w-64 max-w-full animate-pulse rounded-control bg-surface-subtle" />
        </div>
      </SectionFrame>
    );
  }

  if (error) {
    return (
      <SectionFrame id={id} number={number} title={title}>
        <ErrorPanel onRetry={onRetry} />
      </SectionFrame>
    );
  }

  if (items.length === 0) return null;

  return (
    <SectionFrame id={id} number={number} title={title}>
      {render(items)}
    </SectionFrame>
  );
}

function SectionFrame({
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
      className="grid grid-cols-1 items-baseline gap-grid-2 sm:grid-cols-[36px_1fr] sm:gap-grid-3"
    >
      <span className="font-mono text-mono-figure font-medium tabular-nums text-text-secondary">
        {number}
      </span>
      <div className="flex min-w-0 flex-col gap-grid-3">
        <h2
          id={headingId}
          className="border-b-2 border-on-surface/15 pb-grid-2 font-display text-title-sm font-semibold uppercase tracking-[0.06em] text-on-surface"
        >
          {title}
        </h2>
        <div className="flex flex-col gap-grid-3">{children}</div>
      </div>
    </section>
  );
}

function DatedBlock({ entry }: { entry: DatedEntry }) {
  return (
    <div className="flex flex-col gap-grid-1 border-b border-outline/60 pb-grid-3 last:border-b-0 last:pb-0">
      {entry.period && (
        <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
          {entry.period}
        </span>
      )}
      <span className="font-label text-title-sm font-semibold text-on-surface">{entry.title}</span>
      {entry.subtitle && (
        <span className="font-body text-body-md text-on-surface">{entry.subtitle}</span>
      )}
      {entry.description && (
        <span className="font-body text-body-md text-text-secondary">{entry.description}</span>
      )}
      {entry.href && (
        <a
          href={entry.href}
          target="_blank"
          rel="noreferrer noopener"
          className="w-fit font-mono text-mono-meta text-primary underline underline-offset-4 hover:text-primary-hover"
        >
          {entry.href}
        </a>
      )}
    </div>
  );
}

function LabelledText({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div className="flex flex-col gap-grid-1">
      <span className="font-mono text-meta-sm font-medium uppercase tracking-wider text-text-secondary">
        {label}
      </span>
      <span className="font-body text-body-md text-text-secondary">{value}</span>
    </div>
  );
}

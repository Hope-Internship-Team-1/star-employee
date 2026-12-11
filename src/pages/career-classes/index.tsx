import { useEffect, useState } from 'react';
import ClassCard from '../../components/ClassCard';
import Container from '../../components/Container';
import { StarIcon } from '../../components/Icon';
import { format, useMessages } from '../../i18n';
import { filterCourses, listCourses } from '../../services/courses';
import type { Course, CourseTrack } from '../../services/courses';

type QuickFilter = 'all' | 'free' | 'paid' | 'beginner' | 'interview';

const TRACKS: CourseTrack[] = [
  'frontend',
  'backend',
  'mobile',
  'data',
  'qa',
  'devops',
  'design',
  'security',
  'foundations',
  'interview',
  'career',
  'careerEnglish',
  'product',
  'ai',
  'resume',
];

export default function CareerClassesPage() {
  const t = useMessages();
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [quick, setQuick] = useState<QuickFilter>('all');
  const [track, setTrack] = useState<CourseTrack | ''>('');

  useEffect(() => {
    let active = true;
    listCourses().then((data) => {
      if (active) setCourses(data);
    });
    return () => {
      active = false;
    };
  }, []);

  const visible = courses
    ? filterCourses(courses, {
        track: track || undefined,
        access: quick === 'free' || quick === 'paid' ? quick : 'all',
        level: quick === 'beginner' ? 'beginner' : 'all',
        interview: quick === 'interview',
      })
    : [];

  const total = courses?.length ?? 0;

  const chips: { key: QuickFilter; label: string }[] = [
    { key: 'all', label: t.classes.filters.all },
    { key: 'free', label: t.classes.filters.free },
    { key: 'paid', label: t.classes.filters.paid },
    { key: 'beginner', label: t.classes.filters.beginner },
    { key: 'interview', label: t.classes.filters.interview },
  ];

  function resetFilters() {
    setQuick('all');
    setTrack('');
  }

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
          <h1 className="font-page text-page-lg-mobile text-on-primary sm:text-page-lg">
            {t.classes.title}
          </h1>
          {courses && (
            <span className="font-mono text-mono-meta text-on-primary/80 tabular-nums">
              {format(t.classes.count, { shown: visible.length, total })}
            </span>
          )}
        </Container>
      </section>

      <Container className="flex flex-col gap-card-pad-lg py-section-sm sm:py-section-md">
        <div className="flex flex-col gap-grid-3 border-b border-outline pb-grid-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex flex-wrap items-center gap-grid-2"
            role="group"
            aria-label={t.classes.filterLabel}
          >
            {chips.map((chip) => {
              const active = quick === chip.key;
              return (
                <button
                  key={chip.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setQuick(chip.key)}
                  className={`rounded-control px-grid-3 py-grid-1 font-meta text-meta-sm transition-colors duration-hover-colour ease-hover-colour ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'border border-outline bg-surface-raised text-on-surface hover:border-dark-tan'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          <label className="flex items-center gap-grid-2 font-mono text-mono-meta text-text-secondary">
            <span>{t.classes.filterLabel}</span>
            <select
              value={track}
              onChange={(event) => setTrack(event.target.value as CourseTrack | '')}
              className="rounded-control border border-outline bg-surface-raised px-grid-3 py-grid-1 font-body text-meta-md text-on-surface"
            >
              <option value="">{t.classes.allTracks}</option>
              {TRACKS.map((item) => (
                <option key={item} value={item}>
                  {t.classes.tracks[item]}
                </option>
              ))}
            </select>
          </label>
        </div>

        {courses === null ? (
          <div
            aria-busy="true"
            className="grid grid-cols-1 gap-card-pad-lg md:grid-cols-2 lg:grid-cols-3"
          >
            <span role="status" className="sr-only">
              {t.state.loading}
            </span>
            {[0, 1, 2, 3, 4, 5].map((card) => (
              <div
                key={card}
                className="flex animate-pulse flex-col gap-grid-3 overflow-hidden rounded-card border border-outline bg-surface-raised p-card-pad"
              >
                <div className="aspect-video rounded-control bg-surface-subtle" />
                <div className="h-4 w-3/4 rounded-control bg-surface-subtle" />
                <div className="h-3 w-1/2 rounded-control bg-surface-subtle" />
              </div>
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="flex flex-col items-center gap-grid-3 rounded-card border border-outline bg-surface-raised p-section-lg text-center">
            <span className="text-primary" aria-hidden="true">
              <StarIcon size={40} />
            </span>
            <h2 className="font-title text-title-md text-on-surface">{t.classes.emptyTitle}</h2>
            <p className="max-w-md font-body text-body-sm text-text-secondary">
              {t.classes.emptyBody}
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-card-pad py-grid-2 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover"
            >
              {format(t.classes.emptyCta, { total })}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-card-pad-lg md:grid-cols-2 lg:grid-cols-3">
            {visible.map((course, index) => (
              <ClassCard key={course.slug} course={course} featured={index === 0} />
            ))}
          </div>
        )}
      </Container>
    </div>
  );
}

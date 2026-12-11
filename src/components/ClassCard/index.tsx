import { useState } from 'react';
import { Link } from 'react-router-dom';
import { format, useLocale, useLocalePath, useMessages } from '../../i18n';
import {
  chapterCountOf,
  courseDurationSeconds,
  formatDuration,
  formatIdr,
  isFreeCourse,
} from '../../services/courses';
import type { Course } from '../../services/courses';

export default function ClassCard({
  course,
  featured = false,
}: {
  course: Course;
  featured?: boolean;
}) {
  const t = useMessages();
  const { locale } = useLocale();
  const path = useLocalePath();
  const [coverFailed, setCoverFailed] = useState(false);

  const free = isFreeCourse(course);
  const showCover = Boolean(course.coverUrl) && !coverFailed;
  const chapters = chapterCountOf(course);
  const duration = formatDuration(courseDurationSeconds(course), locale);
  const chapterLabel =
    chapters === 1 ? t.classes.chaptersOne : format(t.classes.chapters, { count: chapters });
  const overlayText = showCover ? 'text-on-deep-ink' : 'text-on-surface';

  return (
    <Link
      to={path(`/career-classes/${course.slug}`)}
      className={`group flex flex-col overflow-hidden rounded-card border border-outline bg-surface-raised transition-colors duration-hover-colour ease-hover-colour hover:border-dark-tan ${
        featured ? 'lg:col-span-2' : ''
      }`}
    >
      <div
        className={`relative flex flex-col justify-between overflow-hidden bg-dark-tan/55 p-card-pad ${
          featured ? 'aspect-[16/7] p-card-pad-lg' : 'aspect-video'
        }`}
      >
        {showCover && (
          <>
            <img
              src={course.coverUrl}
              alt=""
              loading="lazy"
              onError={() => setCoverFailed(true)}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-deep-ink/85 via-deep-ink/20 to-deep-ink/40" />
          </>
        )}
        <div className="relative flex items-start justify-between gap-grid-2">
          <span className={`font-mono text-mono-meta ${overlayText}`}>
            {featured
              ? `${t.classes.tracks[course.track]} · ${t.classes.paid}`
              : t.classes.tracks[course.track]}
          </span>
          {!free && (
            <span className="rounded-control bg-primary px-grid-2 py-0.5 font-mono text-mono-meta text-on-primary">
              {t.classes.trial}
            </span>
          )}
        </div>
        <span className={`relative font-mono text-mono-meta tabular-nums ${overlayText}`}>
          {chapterLabel} · {duration}
        </span>
      </div>

      <div
        className={`flex flex-1 flex-col justify-between gap-grid-4 border-t border-outline ${
          featured ? 'p-card-pad-lg' : 'p-card-pad'
        }`}
      >
        <div className="flex flex-col gap-grid-1">
          <h2
            className={`font-title text-on-surface ${featured ? 'text-page-md' : 'text-title-sm'}`}
          >
            {course.title[locale] || course.title.en}
          </h2>
          <p
            className={`font-body text-text-secondary ${featured ? 'text-body-md' : 'text-body-sm'}`}
          >
            {course.summary[locale] || course.summary.en}
          </p>
        </div>

        <div className="flex items-center justify-between gap-grid-2 border-t border-outline pt-grid-3">
          <span
            className={`font-mono tabular-nums text-on-surface ${
              featured ? 'text-title-md' : 'text-title-sm'
            }`}
          >
            {formatIdr(course.priceIdr)}
          </span>
          <span
            className={`rounded-control px-grid-3 py-1 font-mono text-mono-meta ${
              free ? 'bg-dark-tan text-on-surface' : 'bg-primary/15 text-on-surface'
            }`}
          >
            {free ? t.classes.free : t.classes.paid}
          </span>
        </div>
      </div>
    </Link>
  );
}

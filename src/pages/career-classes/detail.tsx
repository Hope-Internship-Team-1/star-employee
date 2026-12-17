import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Container from '../../components/Container';
import PurchaseModal from '../../components/PurchaseModal';
import { ChevronLeftIcon, LockIcon, PlayIcon } from '../../components/Icon';
import { useCourseAccess } from '../../hooks/useCourseAccess';
import { format, useLocale, useLocalePath, useMessages } from '../../i18n';
import {
  chapterCountOf,
  completedCount,
  courseDurationSeconds,
  findChapter,
  formatClock,
  formatDuration,
  formatIdr,
  getCourse,
  isFreeCourse,
} from '../../services/courses';
import type { Course } from '../../services/courses';

export default function CareerClassDetailPage() {
  const t = useMessages();
  const { locale } = useLocale();
  const path = useLocalePath();
  const { slug } = useParams();

  const [course, setCourse] = useState<Course | null | undefined>(undefined);
  const [buyOpen, setBuyOpen] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);
  const access = useCourseAccess(course);
  const purchased = access.purchased;
  const completed = access.completed;

  useEffect(() => {
    if (!slug) return;
    let active = true;
    getCourse(slug).then((data) => {
      if (active) setCourse(data);
    });
    return () => {
      active = false;
    };
  }, [slug]);

  if (course === null) {
    return (
      <Container className="py-section-md">
        <div className="flex flex-col items-start gap-grid-3 rounded-card border border-outline bg-surface-raised p-section-md">
          <h1 className="font-page text-page-md text-on-surface">{t.classes.notFoundTitle}</h1>
          <p className="max-w-lg font-body text-body-sm text-text-secondary">
            {t.classes.notFoundBody}
          </p>
          <Link
            to={path('/career-classes')}
            className="inline-flex min-h-11 items-center rounded-control bg-primary px-card-pad py-grid-2 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover"
          >
            {t.classes.notFoundCta}
          </Link>
        </div>
      </Container>
    );
  }

  if (!course) {
    return (
      <Container className="py-section-md">
        <div aria-busy="true" className="flex flex-col gap-card-pad-lg">
          <span role="status" className="sr-only">
            {t.state.loading}
          </span>
          <div className="h-10 w-2/3 animate-pulse rounded-control bg-surface-subtle" />
          <div className="h-64 animate-pulse rounded-card border border-outline bg-surface-raised" />
        </div>
      </Container>
    );
  }

  const free = isFreeCourse(course);
  const duration = formatDuration(courseDurationSeconds(course), locale);
  const done = completedCount(course, completed);
  const percent = Math.round((done / chapterCountOf(course)) * 100);
  const nextChapter = course.chapters.find((chapter) => !completed.includes(chapter.id));
  const continueNumber = nextChapter?.number ?? 1;

  return (
    <div className="es-page-enter flex flex-col">
      <Container className="pt-card-pad">
        <Link
          to={path('/career-classes')}
          className="inline-flex items-center gap-grid-2 font-label text-label-md text-text-secondary transition-colors duration-hover-colour ease-hover-colour hover:text-on-surface"
        >
          <ChevronLeftIcon size={16} />
          <span>{t.classes.detail.back}</span>
        </Link>
      </Container>

      <Container className="grid grid-cols-1 items-start gap-section-md py-section-sm sm:py-section-md lg:grid-cols-12">
        <div className="flex flex-col gap-section-sm lg:col-span-8">
          {course.coverUrl && !coverFailed && (
            <div className="overflow-hidden rounded-card border border-outline bg-deep-ink">
              <img
                src={course.coverUrl}
                alt={course.title[locale] || course.title.en}
                loading="lazy"
                onError={() => setCoverFailed(true)}
                className="aspect-video w-full object-cover"
              />
            </div>
          )}
          <div className="flex flex-col gap-grid-3">
            <span className="font-mono text-mono-meta text-primary">
              {format(free ? t.classes.detail.trackFree : t.classes.detail.trackPaid, {
                track: t.classes.tracks[course.track],
              })}
            </span>
            <h1 className="text-balance font-page text-page-lg-mobile text-on-surface lg:text-page-lg">
              {course.title[locale] || course.title.en}
            </h1>
            <p className="font-body text-body-md text-text-secondary">
              {format(t.classes.detail.byLine, { author: course.author })}
            </p>
            <div className="flex flex-wrap items-center gap-grid-4 font-mono text-mono-meta tabular-nums text-on-surface">
              <span>
                {chapterCountOf(course) === 1
                  ? t.classes.chaptersOne
                  : format(t.classes.chapters, { count: chapterCountOf(course) })}
              </span>
              <span className="text-text-secondary">·</span>
              <span>{duration}</span>
              <span className="text-text-secondary">·</span>
              <span>{t.classes.levels[course.level]}</span>
            </div>
            <p className="max-w-2xl font-body text-body-md text-text-secondary">
              {course.summary[locale] || course.summary.en}
            </p>
            <div className="flex flex-wrap items-center gap-grid-3 pt-grid-2">
              <Link
                to={path(`/career-classes/${course.slug}/${continueNumber}`)}
                className="inline-flex min-h-11 items-center rounded-control bg-primary px-section-sm py-grid-3 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover"
              >
                {free || purchased
                  ? done > 0
                    ? t.classes.detail.continue
                    : t.classes.detail.startTrial
                  : t.classes.detail.startTrial}
              </Link>
              {!free && purchased && (
                <span className="rounded-control bg-primary/15 px-grid-3 py-grid-1 font-mono text-mono-meta text-on-surface">
                  {t.classes.detail.purchased}
                </span>
              )}
            </div>
          </div>

          <section className="flex flex-col gap-grid-3 border-t border-outline pt-grid-4">
            <div className="flex items-baseline justify-between gap-grid-3">
              <h2 className="font-title text-title-md text-on-surface">
                {t.classes.detail.chapterHeading}
              </h2>
              <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
                {format(t.classes.detail.progress, { done, total: chapterCountOf(course) })}
              </span>
            </div>

            <div className="relative pl-grid-4">
              <div className="absolute inset-y-2 left-0 w-1 overflow-hidden rounded-control bg-surface-subtle">
                <div
                  className="w-full bg-primary transition-all duration-duration-300"
                  style={{ height: `${percent}%` }}
                />
              </div>

              <ul className="divide-y divide-outline overflow-hidden rounded-card border border-outline bg-surface-raised">
                {course.chapters.map((chapter) => {
                  const unlocked = access.isUnlocked(chapter.number);
                  const isDone = completed.includes(chapter.id);
                  const chapterTitle = chapter.title[locale] || chapter.title.en;

                  return (
                    <li key={chapter.id}>
                      {unlocked ? (
                        <Link
                          to={path(`/career-classes/${course.slug}/${chapter.number}`)}
                          className="flex items-center justify-between gap-grid-4 px-card-pad py-grid-4 transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle"
                        >
                          <div className="flex min-w-0 items-center gap-grid-3">
                            <span className="shrink-0 text-primary">
                              <PlayIcon size={20} />
                            </span>
                            <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
                              {String(chapter.number).padStart(2, '0')}
                            </span>
                            <span className="truncate font-body text-body-md text-on-surface">
                              {chapterTitle}
                            </span>
                            {isDone && (
                              <span className="rounded-control bg-primary/15 px-grid-2 py-0.5 font-mono text-mono-meta text-on-surface">
                                {t.classes.player.completed}
                              </span>
                            )}
                          </div>
                          <span className="shrink-0 font-mono text-mono-meta tabular-nums text-text-secondary">
                            {formatClock(chapter.durationSeconds)}
                          </span>
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setBuyOpen(true)}
                          className="group flex w-full items-center justify-between gap-grid-4 bg-surface px-card-pad py-grid-4 text-left"
                        >
                          <div className="flex min-w-0 items-center gap-grid-3">
                            <span className="shrink-0 text-text-secondary">
                              <LockIcon size={16} />
                            </span>
                            <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
                              {String(chapter.number).padStart(2, '0')}
                            </span>
                            <span className="truncate font-body text-body-md text-text-secondary">
                              {chapterTitle}
                            </span>
                          </div>
                          <div className="flex shrink-0 items-center gap-grid-3">
                            <span className="hidden rounded-control bg-primary/15 px-grid-2 py-0.5 font-mono text-mono-meta text-on-surface group-hover:inline-block">
                              {t.classes.player.unlockCta.split(' ·')[0]}
                            </span>
                            <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
                              {formatClock(chapter.durationSeconds)}
                            </span>
                          </div>
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-28 lg:col-span-4">
          <div className="flex flex-col gap-card-pad rounded-card border border-outline bg-surface-raised p-card-pad-lg">
            <div className="flex items-baseline justify-between gap-grid-3">
              <span className="font-mono text-page-md tabular-nums text-on-surface">
                {formatIdr(course.priceIdr)}
              </span>
              <span className="rounded-control bg-dark-tan px-grid-2 py-0.5 font-mono text-mono-meta text-on-surface">
                {t.classes.lifetime}
              </span>
            </div>

            {free ? (
              <Link
                to={path(`/career-classes/${course.slug}/1`)}
                className="flex w-full items-center justify-center rounded-control bg-primary px-grid-4 py-grid-3 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover"
              >
                {done > 0 ? t.classes.detail.continue : t.classes.detail.owned}
              </Link>
            ) : purchased ? (
              <Link
                to={path(`/career-classes/${course.slug}/${continueNumber}`)}
                className="flex w-full items-center justify-center rounded-control bg-primary px-grid-4 py-grid-3 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover"
              >
                {t.classes.detail.continue}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setBuyOpen(true)}
                className="w-full rounded-control bg-primary px-grid-4 py-grid-3 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover"
              >
                {format(t.classes.detail.buy, { price: formatIdr(course.priceIdr) })}
              </button>
            )}

            {!free && !purchased && (
              <p className="rounded-control bg-primary/10 p-grid-3 font-body text-body-sm text-primary">
                {t.classes.trial}. {t.classes.detail.freePreview}:{' '}
                {findChapter(course, 1)?.title[locale]}.
              </p>
            )}

            {course.highlights.length > 0 && (
              <div className="flex flex-col gap-grid-2 border-t border-outline pt-grid-4">
                <span className="font-label text-label-md text-on-surface">
                  {t.classes.detail.whatLearn}
                </span>
                <ul className="flex flex-col gap-grid-2 font-body text-body-sm text-text-secondary">
                  {course.highlights.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            )}

            <p className="border-t border-outline pt-grid-3 font-body text-meta-sm text-text-secondary">
              {t.classes.detail.verifiedNote}
            </p>
          </div>
        </aside>
      </Container>

      {!free && buyOpen && <PurchaseModal slug={course.slug} onCancel={() => setBuyOpen(false)} />}
    </div>
  );
}

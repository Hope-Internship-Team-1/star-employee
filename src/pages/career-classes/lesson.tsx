import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Container from '../../components/Container';
import PurchaseModal from '../../components/PurchaseModal';
import YouTubePlayer from '../../components/YouTubePlayer';
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  LockIcon,
  PlayIcon,
} from '../../components/Icon';
import { useCourseAccess } from '../../hooks/useCourseAccess';
import { format, useLocale, useLocalePath, useMessages } from '../../i18n';
import {
  chapterCountOf,
  completeChapter,
  completedCount,
  findChapter,
  formatClock,
  formatDuration,
  formatIdr,
  getCourse,
  isFreeCourse,
} from '../../services/courses';
import type { Course } from '../../services/courses';

type MaterialTab = 'notes' | 'transcript' | 'takeaways';

export default function ClassLessonPage() {
  const t = useMessages();
  const { locale } = useLocale();
  const path = useLocalePath();
  const { slug, chapterNumber } = useParams();

  const number = Number(chapterNumber);
  const [course, setCourse] = useState<Course | null | undefined>(undefined);
  const [buyOpen, setBuyOpen] = useState(false);
  const [seek, setSeek] = useState<{ chapter: number; t: number } | null>(null);
  const [tabState, setTabState] = useState<{ chapter: number; tab: MaterialTab } | null>(null);
  const access = useCourseAccess(course);
  const purchased = access.purchased;
  const completed = access.completed;

  const startAt = seek && seek.chapter === number ? seek.t : 0;
  const tab: MaterialTab = tabState && tabState.chapter === number ? tabState.tab : 'notes';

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

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug, number]);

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
            className="inline-flex min-h-11 items-center rounded-control bg-primary px-card-pad py-grid-2 font-label text-label-md text-on-primary hover:bg-primary-hover"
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
        <div aria-busy="true" className="flex flex-col gap-card-pad">
          <span role="status" className="sr-only">
            {t.state.loading}
          </span>
          <div className="aspect-video animate-pulse rounded-card bg-surface-subtle" />
          <div className="h-24 animate-pulse rounded-card border border-outline bg-surface-raised" />
        </div>
      </Container>
    );
  }

  const chapter = findChapter(course, number);
  if (!chapter) {
    return (
      <Container className="py-section-md">
        <div className="flex flex-col items-start gap-grid-3 rounded-card border border-outline bg-surface-raised p-section-md">
          <h1 className="font-page text-page-md text-on-surface">{t.classes.notFoundTitle}</h1>
          <Link
            to={path(`/career-classes/${course.slug}`)}
            className="inline-flex min-h-11 items-center rounded-control bg-primary px-card-pad py-grid-2 font-label text-label-md text-on-primary hover:bg-primary-hover"
          >
            {t.classes.detail.back}
          </Link>
        </div>
      </Container>
    );
  }

  const free = isFreeCourse(course);
  const unlocked = access.isUnlocked(chapter.number);
  const done = completedCount(course, completed);
  const percent = Math.round((done / chapterCountOf(course)) * 100);
  const isDone = completed.includes(chapter.id);
  const previous = course.chapters[chapter.number - 2];
  const next = course.chapters[chapter.number];
  const chapterTitle = chapter.title[locale] || chapter.title.en;
  const currentCourse = course;
  const currentNumber = chapter.number;

  function toggleComplete() {
    void completeChapter(currentCourse, currentNumber, !isDone);
  }

  function seekTo(seconds: number) {
    setSeek({ chapter: number, t: seconds });
    setTabState({ chapter: number, tab: 'transcript' });
  }

  function selectTab(next: MaterialTab) {
    setTabState({ chapter: number, tab: next });
  }

  const tabs: { key: MaterialTab; label: string }[] = [
    { key: 'notes', label: t.classes.player.notes },
    { key: 'transcript', label: t.classes.player.transcript },
    { key: 'takeaways', label: t.classes.player.takeaways },
  ];

  return (
    <div className="es-page-enter flex flex-col">
      <Container className="flex flex-col gap-grid-3 py-grid-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-grid-2">
          <Link
            to={path(`/career-classes/${course.slug}`)}
            className="inline-flex items-center gap-grid-2 font-label text-label-md text-text-secondary transition-colors duration-hover-colour ease-hover-colour hover:text-on-surface"
          >
            <ChevronLeftIcon size={16} />
            <span>{t.classes.player.back}</span>
          </Link>
          <span className="hidden text-text-muted sm:inline">/</span>
          <span className="hidden truncate font-title text-title-sm text-on-surface sm:inline">
            {course.title[locale] || course.title.en}
          </span>
        </div>

        <div className="flex items-center gap-grid-2 font-mono text-meta-sm tabular-nums text-on-surface">
          <span>
            {format(t.classes.player.progressShort, { done, total: chapterCountOf(course) })}
          </span>
          <div className="hidden h-2 w-20 overflow-hidden rounded-control border border-outline bg-surface-subtle sm:block">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </Container>

      <Container className="grid grid-cols-1 items-start gap-card-pad-lg pb-section-md lg:grid-cols-12">
        <div className="flex flex-col gap-card-pad lg:col-span-8">
          {unlocked ? (
            <YouTubePlayer
              videoId={chapter.youtubeId}
              startAt={startAt}
              title={`${chapterTitle} · ${course.title[locale] || course.title.en}`}
            />
          ) : (
            <div className="flex aspect-video flex-col items-center justify-center gap-grid-3 rounded-card border border-outline bg-deep-ink p-card-pad text-center text-on-deep-ink">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-on-deep-ink/10">
                <LockIcon size={22} />
              </span>
              <h2 className="font-title text-title-sm">{t.classes.player.unlockTitle}</h2>
              <p className="max-w-md font-body text-body-sm text-deep-ink-muted">
                {t.classes.player.unlockBody}
              </p>
              <button
                type="button"
                onClick={() => setBuyOpen(true)}
                className="rounded-control bg-primary px-card-pad py-grid-2 font-label text-label-md text-on-primary hover:bg-primary-hover"
              >
                {format(t.classes.player.unlockCta, { price: formatIdr(course.priceIdr) })}
              </button>
            </div>
          )}

          <section className="flex flex-col gap-grid-4 rounded-card border border-outline bg-surface-raised p-card-pad sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-col gap-grid-1">
              <span className="font-mono text-meta-sm text-primary">
                {String(chapter.number).padStart(2, '0')} · {t.classes.tracks[course.track]}
              </span>
              <h1 className="font-title text-title-md text-on-surface">{chapterTitle}</h1>
              <span className="font-body text-body-sm text-text-secondary">
                {format(t.classes.player.sourceNote, { channel: chapter.channel })} ·{' '}
                {formatDuration(chapter.durationSeconds, locale)}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-grid-2">
              {unlocked && (
                <button
                  type="button"
                  onClick={toggleComplete}
                  aria-pressed={isDone}
                  className={`inline-flex min-h-11 items-center gap-grid-2 whitespace-nowrap rounded-control border px-grid-4 py-grid-2 font-label text-label-md transition-colors duration-hover-colour ease-hover-colour ${
                    isDone
                      ? 'border-primary bg-primary/10 text-primary-hover'
                      : 'border-outline bg-surface-raised text-on-surface hover:bg-surface-subtle'
                  }`}
                >
                  <CheckIcon size={16} />
                  <span>{isDone ? t.classes.player.completed : t.classes.player.markComplete}</span>
                </button>
              )}
              {next && (
                <Link
                  to={path(`/career-classes/${course.slug}/${next.number}`)}
                  className="inline-flex min-h-11 items-center gap-grid-2 whitespace-nowrap rounded-control bg-primary px-grid-4 py-grid-2 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover"
                >
                  <span>{t.classes.player.next}</span>
                  <ChevronRightIcon size={16} />
                </Link>
              )}
            </div>
          </section>

          <section className="flex flex-col gap-card-pad rounded-card border border-outline bg-surface-raised p-card-pad-lg">
            <div
              role="tablist"
              aria-label={t.classes.player.tabsAria}
              className="flex items-center gap-card-pad border-b border-outline"
            >
              {tabs.map((item) => {
                const active = tab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => selectTab(item.key)}
                    className={`whitespace-nowrap pb-grid-3 text-body-md ${
                      active
                        ? 'border-b-2 border-primary font-label text-label-md text-on-surface'
                        : 'font-body text-text-secondary hover:text-on-surface'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {tab === 'notes' && (
              <div className="flex flex-col gap-grid-4">
                <h2 className="font-title text-title-sm text-on-surface">
                  {t.classes.player.notesHeading}
                </h2>
                <p className="font-body text-body-md text-on-surface">{chapter.summary}</p>
                <p className="font-body text-meta-sm text-text-secondary">
                  {t.classes.player.englishNote}
                </p>
              </div>
            )}

            {tab === 'transcript' && (
              <div className="flex flex-col gap-grid-3">
                <p className="font-body text-meta-sm text-text-secondary">
                  {t.classes.player.transcriptHint}
                </p>
                {chapter.transcript.length === 0 ? (
                  <p className="font-body text-body-sm text-text-secondary">
                    {t.classes.player.transcriptEmpty}
                  </p>
                ) : (
                  <ul className="flex flex-col divide-y divide-outline">
                    {chapter.transcript.map((cue) => (
                      <li key={`${cue.t}-${cue.text.slice(0, 12)}`}>
                        <button
                          type="button"
                          onClick={() => seekTo(cue.t)}
                          aria-label={format(t.classes.player.startAt, {
                            time: formatClock(cue.t),
                          })}
                          className="flex w-full items-start gap-grid-4 py-grid-3 text-left transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle"
                        >
                          <span className="shrink-0 font-mono text-meta-sm tabular-nums text-primary">
                            {formatClock(cue.t)}
                          </span>
                          <span className="font-body text-body-sm text-on-surface">{cue.text}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {tab === 'takeaways' && (
              <div className="flex flex-col gap-grid-3">
                <h2 className="font-title text-title-sm text-on-surface">
                  {t.classes.player.takeawaysHeading}
                </h2>
                <ul className="flex flex-col gap-grid-3 font-body text-body-sm text-on-surface">
                  {course.highlights.map((item) => (
                    <li
                      key={item}
                      className="rounded-control border border-outline bg-surface-subtle p-grid-3"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="border-t border-outline pt-grid-3 font-body text-meta-sm text-text-secondary">
                  {t.classes.detail.verifiedNote}
                </p>
              </div>
            )}
          </section>

          <div className="flex items-center justify-between gap-grid-3">
            {previous ? (
              <Link
                to={path(`/career-classes/${course.slug}/${previous.number}`)}
                className="inline-flex min-h-11 items-center gap-grid-2 rounded-control border border-outline bg-surface-raised px-card-pad py-grid-2 font-label text-label-md text-on-surface hover:bg-surface-subtle"
              >
                <ChevronLeftIcon size={16} />
                <span>{t.classes.player.previous}</span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                to={path(`/career-classes/${course.slug}/${next.number}`)}
                className="inline-flex min-h-11 items-center gap-grid-2 rounded-control border border-outline bg-surface-raised px-card-pad py-grid-2 font-label text-label-md text-on-surface hover:bg-surface-subtle"
              >
                <span>{t.classes.player.next}</span>
                <ChevronRightIcon size={16} />
              </Link>
            ) : (
              <Link
                to={path(`/career-classes/${course.slug}`)}
                className="inline-flex min-h-11 items-center gap-grid-2 rounded-control bg-primary px-card-pad py-grid-2 font-label text-label-md text-on-primary hover:bg-primary-hover"
              >
                <span>{t.classes.player.back}</span>
                <ChevronRightIcon size={16} />
              </Link>
            )}
          </div>
        </div>

        <aside className="flex flex-col gap-card-pad lg:sticky lg:top-28 lg:col-span-4">
          <section className="overflow-hidden rounded-card border border-outline bg-surface-raised">
            <div className="flex items-center justify-between border-b border-outline px-card-pad py-grid-4">
              <h2 className="font-title text-title-sm text-on-surface">
                {t.classes.player.sidebarChapters}
              </h2>
              <span className="font-mono text-meta-sm tabular-nums text-text-secondary">
                {format(t.classes.player.progressShort, { done, total: chapterCountOf(course) })}
              </span>
            </div>

            <ul className="max-h-[520px] divide-y divide-outline overflow-y-auto">
              {course.chapters.map((item) => {
                const itemUnlocked = access.isUnlocked(item.number);
                const current = item.number === chapter.number;
                const itemDone = completed.includes(item.id);
                const label = `${String(item.number).padStart(2, '0')}`;
                const title = item.title[locale] || item.title.en;

                return (
                  <li key={item.id}>
                    {itemUnlocked ? (
                      <Link
                        to={path(`/career-classes/${course.slug}/${item.number}`)}
                        aria-current={current ? 'page' : undefined}
                        className={`flex items-center justify-between gap-grid-3 px-card-pad py-grid-3 transition-colors duration-hover-colour ease-hover-colour ${
                          current ? 'bg-primary/10' : 'hover:bg-surface-subtle'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-grid-3">
                          <span
                            className={`shrink-0 ${itemDone ? 'text-primary' : 'text-primary'}`}
                          >
                            {itemDone ? <CheckIcon size={16} /> : <PlayIcon size={16} />}
                          </span>
                          <span className="font-mono text-meta-sm tabular-nums text-text-secondary">
                            {label}
                          </span>
                          <span
                            className={`truncate ${
                              current
                                ? 'font-label text-label-md text-on-surface'
                                : 'font-body text-body-sm text-on-surface'
                            }`}
                          >
                            {title}
                          </span>
                        </div>
                        <span className="shrink-0 font-mono text-meta-sm tabular-nums text-text-secondary">
                          {formatClock(item.durationSeconds)}
                        </span>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setBuyOpen(true)}
                        className="flex w-full items-center justify-between gap-grid-3 bg-surface px-card-pad py-grid-3 text-left hover:bg-surface-subtle"
                      >
                        <div className="flex min-w-0 items-center gap-grid-3">
                          <span className="shrink-0 text-text-secondary">
                            <LockIcon size={14} />
                          </span>
                          <span className="font-mono text-meta-sm tabular-nums text-text-secondary">
                            {label}
                          </span>
                          <span className="truncate font-body text-body-sm text-text-secondary">
                            {title}
                          </span>
                        </div>
                        <span className="shrink-0 font-mono text-meta-sm tabular-nums text-text-secondary">
                          {formatClock(item.durationSeconds)}
                        </span>
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          {!free && !purchased && (
            <section className="flex flex-col gap-grid-3 rounded-card border border-outline bg-surface-raised p-card-pad">
              <h2 className="font-title text-title-sm text-on-surface">
                {t.classes.player.unlockTitle}
              </h2>
              <p className="font-body text-body-sm text-text-secondary">
                {t.classes.player.unlockBody}
              </p>
              <button
                type="button"
                onClick={() => setBuyOpen(true)}
                className="w-full rounded-control bg-primary px-grid-4 py-grid-3 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover"
              >
                {format(t.classes.player.unlockCta, { price: formatIdr(course.priceIdr) })}
              </button>
            </section>
          )}
        </aside>
      </Container>

      {!free && buyOpen && <PurchaseModal slug={course.slug} onCancel={() => setBuyOpen(false)} />}
    </div>
  );
}

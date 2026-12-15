import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import FormError from '../FormError';
import { StarIcon } from '../Icon';
import { useSession } from '../../hooks/useSession';
import { format, useMessages } from '../../i18n';
import { markReviewedKey, readReviewedKeys, reviewKeyFor } from '../../lib/reviewedInterviews';
import { ApiError } from '../../services/client';
import {
  INTERVIEW_EXPERIENCE_TAGS,
  INTERVIEW_TEXT_MAX_LENGTH,
  createInterviewExperience,
  validateInterviewExperience,
} from '../../services/interviewExperiences';
import type { InterviewExperienceTag } from '../../services/interviewExperiences';
import { listCompanies } from '../../services/jobs';

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

const RATING_VALUES = [1, 2, 3, 4, 5] as const;

type Props = {
  initialCompany?: string;
  initialCompanyId?: string;
  initialPosition?: string;
  reviewKey?: string;
  lockCompany?: boolean;
  lockPosition?: boolean;
  onCancel?: () => void;
  onDone?: () => void;
  onSubmitted?: () => void;
  doneLabel?: string;
  inModal?: boolean;
};

export default function ShareExperienceForm({
  initialCompany = '',
  initialCompanyId,
  initialPosition = '',
  reviewKey,
  lockCompany = false,
  lockPosition = false,
  onCancel,
  onDone,
  onSubmitted,
  doneLabel,
  inModal = false,
}: Props) {
  const t = useMessages();
  const session = useSession();
  const userKey = session ? String(session.id ?? session.email ?? 'user') : null;

  const [company, setCompany] = useState(initialCompany);
  const [position, setPosition] = useState(initialPosition);
  const [interviewedAt, setInterviewedAt] = useState(() => todayIsoDate());
  const [rating, setRating] = useState<number>(4);
  const [tags, setTags] = useState<InterviewExperienceTag[]>(['structured']);
  const [notes, setNotes] = useState('');
  const [anonymous, setAnonymous] = useState(true);

  const [companies, setCompanies] = useState<Array<{ id: string; name: string }>>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    listCompanies()
      .then((list) => {
        if (active) setCompanies(list.map((item) => ({ id: item.id, name: item.name })));
      })
      .catch(() => {
        // Autocomplete suggestions are optional; form still accepts free text.
      });
    return () => {
      active = false;
    };
  }, []);

  function resolveCompanyId(name: string): string | undefined {
    const normalized = name.trim().toLowerCase();
    if (initialCompanyId && normalized === initialCompany.trim().toLowerCase()) {
      return initialCompanyId;
    }
    const matched = companies.find((item) => item.name.trim().toLowerCase() === normalized);
    return matched?.id;
  }

  function toggleTag(tag: InterviewExperienceTag) {
    setTags((prev) => (prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const effectiveCompany = lockCompany ? initialCompany : company;
    const effectivePosition = lockPosition ? initialPosition : position;

    const payload = {
      company: effectiveCompany,
      company_id: resolveCompanyId(effectiveCompany),
      position: effectivePosition,
      interviewed_at: interviewedAt,
      rating,
      tags,
      text: notes,
      anonymous,
    };

    const validationError = validateInterviewExperience(payload);
    if (validationError) {
      setError(t.shareExperience.validation[validationError]);
      return;
    }

    if (interviewedAt > todayIsoDate()) {
      setError(t.shareExperience.validation.dateRequired);
      return;
    }

    const effectiveReviewKey = reviewKey ?? reviewKeyFor(effectiveCompany, effectivePosition);
    if (userKey && readReviewedKeys(userKey).has(effectiveReviewKey)) {
      setError(t.shareExperience.alreadyReviewed);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await createInterviewExperience(payload);
      if (userKey) markReviewedKey(userKey, effectiveReviewKey);
      setSubmitted(true);
      onSubmitted?.();
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 409) {
        if (userKey) markReviewedKey(userKey, effectiveReviewKey);
        setError(t.shareExperience.alreadyReviewed);
      } else {
        setError(t.state.error);
      }
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setCompany(initialCompany);
    setPosition(initialPosition);
    setInterviewedAt(todayIsoDate());
    setRating(4);
    setTags(['structured']);
    setNotes('');
    setAnonymous(true);
    setError(null);
    setSubmitted(false);
  }

  const ratingKey = String(rating) as '1' | '2' | '3' | '4' | '5';

  if (submitted) {
    return (
      <section className="flex flex-col items-center gap-card-pad rounded-panel border border-outline bg-surface-raised p-section-sm text-center sm:p-section-md">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-on-primary">
          <StarIcon size={32} />
        </div>
        <h2 className="font-page text-page-md text-on-surface">{t.shareExperience.successTitle}</h2>
        <p className="font-body text-body-md text-text-secondary">
          {t.shareExperience.successBody}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-grid-3 pt-grid-2">
          {onDone && (
            <button
              type="button"
              onClick={onDone}
              className="inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-card-pad py-grid-3 font-label text-label-md text-on-primary transition-colors duration-hover-colour hover:bg-primary-hover"
            >
              {doneLabel ?? t.shareExperience.backToInbox}
            </button>
          )}
          {!inModal && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex min-h-11 items-center justify-center rounded-control border border-outline bg-surface px-card-pad py-grid-3 font-label text-label-md text-on-surface transition-colors duration-hover-colour hover:bg-surface-subtle"
            >
              {t.shareExperience.shareAnother}
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={
        inModal
          ? 'flex flex-col gap-card-pad'
          : 'flex flex-col gap-card-pad-lg rounded-panel border border-outline bg-surface-raised p-card-pad-lg sm:p-section-sm'
      }
    >
      <div className="flex flex-col gap-grid-2">
        <span className="font-mono text-mono-meta text-primary">{t.shareExperience.eyebrow}</span>
        {inModal ? (
          <h2 className="text-balance font-page text-page-md text-on-surface">
            {t.shareExperience.title}
          </h2>
        ) : (
          <h1 className="text-balance font-page text-page-lg-mobile text-on-surface sm:text-page-lg">
            {t.shareExperience.title}
          </h1>
        )}
      </div>

      <div className="flex flex-col gap-grid-2 border-y border-outline py-grid-3">
        <span className="font-label text-label-md text-on-surface">
          {t.shareExperience.ratingLabel}
        </span>
        <div
          role="radiogroup"
          aria-label={t.shareExperience.ratingAria}
          className="flex items-center gap-grid-2 sm:gap-grid-3"
        >
          {RATING_VALUES.map((value) => {
            const active = value <= rating;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={value === rating}
                aria-label={format(t.shareExperience.ratingStarAria, { n: value })}
                onClick={() => setRating(value)}
                className={[
                  'flex h-12 w-12 items-center justify-center rounded-control transition-colors duration-hover-colour',
                  active ? 'text-primary' : 'text-paper-shadow-deep hover:text-dark-tan',
                ].join(' ')}
              >
                <StarIcon size={40} />
              </button>
            );
          })}
        </div>
        <span className="font-mono text-mono-meta text-primary">
          {t.shareExperience.ratingLabels[ratingKey]}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-grid-4 sm:grid-cols-2">
        <div className="flex flex-col gap-grid-2">
          <label htmlFor="exp-company" className="font-label text-label-md text-on-surface">
            {t.shareExperience.companyLabel}
          </label>
          <input
            id="exp-company"
            type="text"
            required
            readOnly={lockCompany}
            aria-readonly={lockCompany || undefined}
            maxLength={150}
            list={lockCompany ? undefined : 'company-suggestions'}
            value={lockCompany ? initialCompany : company}
            onChange={(event) => {
              if (!lockCompany) setCompany(event.target.value);
            }}
            placeholder={t.shareExperience.companyPlaceholder}
            className={[
              'min-h-11 rounded-control border border-outline px-grid-3 font-body text-body-sm placeholder:text-text-muted focus:outline-none',
              lockCompany
                ? 'cursor-not-allowed bg-surface-subtle text-text-secondary'
                : 'bg-surface-raised text-on-surface focus:border-primary',
            ].join(' ')}
          />
          {!lockCompany && companies.length > 0 && (
            <datalist id="company-suggestions">
              {companies.map((item) => (
                <option key={item.id} value={item.name} />
              ))}
            </datalist>
          )}
        </div>

        <div className="flex flex-col gap-grid-2">
          <label htmlFor="exp-role" className="font-label text-label-md text-on-surface">
            {t.shareExperience.positionLabel}
          </label>
          <input
            id="exp-role"
            type="text"
            required
            readOnly={lockPosition}
            aria-readonly={lockPosition || undefined}
            maxLength={150}
            value={lockPosition ? initialPosition : position}
            onChange={(event) => {
              if (!lockPosition) setPosition(event.target.value);
            }}
            placeholder={t.shareExperience.positionPlaceholder}
            className={[
              'min-h-11 rounded-control border border-outline px-grid-3 font-body text-body-sm placeholder:text-text-muted focus:outline-none',
              lockPosition
                ? 'cursor-not-allowed bg-surface-subtle text-text-secondary'
                : 'bg-surface-raised text-on-surface focus:border-primary',
            ].join(' ')}
          />
        </div>
      </div>

      <div className="flex flex-col gap-grid-2">
        <label htmlFor="exp-date" className="font-label text-label-md text-on-surface">
          {t.shareExperience.dateLabel}
        </label>
        <input
          id="exp-date"
          type="date"
          required
          max={todayIsoDate()}
          value={interviewedAt}
          onChange={(event) => setInterviewedAt(event.target.value)}
          className="min-h-11 rounded-control border border-outline bg-surface-raised px-grid-3 font-mono text-mono-meta text-on-surface focus:border-primary focus:outline-none sm:w-56"
        />
      </div>

      <div className="flex flex-col gap-grid-2">
        <div className="flex flex-wrap items-baseline justify-between gap-grid-2">
          <span className="font-label text-label-md text-on-surface">
            {t.shareExperience.tagsLabel}
          </span>
          <span className="font-meta text-meta-sm text-text-secondary">
            {t.shareExperience.tagsHint}
          </span>
        </div>
        <div className="flex flex-wrap gap-grid-2">
          {INTERVIEW_EXPERIENCE_TAGS.map((tag) => {
            const selected = tags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleTag(tag)}
                className={[
                  'min-h-10 rounded-control px-grid-3 py-grid-2 font-meta text-meta-sm transition-colors duration-hover-colour',
                  selected
                    ? 'bg-primary text-on-primary'
                    : 'border border-outline bg-surface text-on-surface hover:bg-surface-subtle',
                ].join(' ')}
              >
                {t.shareExperience.tags[tag]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-grid-2">
        <div className="flex items-center justify-between gap-grid-2">
          <label htmlFor="exp-notes" className="font-label text-label-md text-on-surface">
            {t.shareExperience.notesLabel}
          </label>
          <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
            {notes.length} / {INTERVIEW_TEXT_MAX_LENGTH}
          </span>
        </div>
        <textarea
          id="exp-notes"
          rows={4}
          maxLength={INTERVIEW_TEXT_MAX_LENGTH}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder={t.shareExperience.notesPlaceholder}
          className="rounded-control border border-outline bg-surface-raised p-grid-3 font-body text-body-sm text-on-surface placeholder:text-text-muted focus:border-primary focus:outline-none"
        />
      </div>

      <label className="flex cursor-pointer items-center justify-between gap-grid-4 rounded-card border border-primary/25 bg-terracotta-soft p-card-pad">
        <div className="flex flex-col">
          <span className="font-label text-label-md text-on-surface">
            {t.shareExperience.anonymousTitle}
          </span>
          <span className="font-body text-body-sm text-text-secondary">
            {t.shareExperience.anonymousDesc}
          </span>
        </div>
        <input
          type="checkbox"
          checked={anonymous}
          onChange={(event) => setAnonymous(event.target.checked)}
          className="h-5 w-5 shrink-0 cursor-pointer rounded border-outline text-primary accent-primary"
        />
      </label>

      {error && <FormError message={error} />}

      <div className="flex flex-wrap items-center justify-end gap-grid-3 border-t border-outline pt-grid-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="min-h-11 rounded-control border border-outline bg-surface px-card-pad py-grid-3 font-label text-label-md text-on-surface transition-colors duration-hover-colour hover:bg-surface-subtle"
          >
            {t.resume.cancel}
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="min-h-11 w-full rounded-control bg-primary px-section-sm py-grid-3 font-label text-label-md text-on-primary transition-colors duration-hover-colour hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {submitting ? t.shareExperience.submitting : t.shareExperience.submit}
        </button>
      </div>
    </form>
  );
}

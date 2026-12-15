import { useState } from 'react';
import type { MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSavedJobs } from '../../hooks/useSavedJobs';
import { useSession } from '../../hooks/useSession';
import { useLocalePath, useMessages } from '../../i18n';

function BookmarkIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  );
}

type Props = {
  jobId: string;
  showLabel?: boolean;
};

export default function BookmarkButton({ jobId, showLabel = false }: Props) {
  const t = useMessages();
  const path = useLocalePath();
  const navigate = useNavigate();
  const session = useSession();
  const { isSaved, toggle } = useSavedJobs();
  const [pending, setPending] = useState(false);

  const saved = isSaved(jobId);
  const ariaLabel = saved ? t.savedJobs.removeLabel : t.savedJobs.saveLabel;

  async function handleClick(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();

    if (session === undefined || pending) return;
    if (session === null) {
      navigate(path('/login'));
      return;
    }

    setPending(true);
    try {
      await toggle(jobId);
    } catch {
      // Failed save/remove reverts inside useSavedJobs.
    } finally {
      setPending(false);
    }
  }

  if (showLabel) {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        aria-pressed={saved}
        aria-label={ariaLabel}
        className={[
          'inline-flex items-center gap-grid-2 rounded-control border px-card-pad py-grid-3 font-label text-label-md transition-colors duration-hover-colour ease-hover-colour disabled:cursor-not-allowed disabled:opacity-50',
          saved
            ? 'border-primary bg-terracotta-soft text-primary hover:bg-primary hover:text-on-primary'
            : 'border-outline bg-surface-raised text-on-surface hover:bg-surface-subtle',
        ].join(' ')}
      >
        <BookmarkIcon filled={saved} />
        <span>{saved ? t.jobDetail.saved : t.jobDetail.save}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      aria-pressed={saved}
      aria-label={ariaLabel}
      title={ariaLabel}
      className={[
        'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-control transition-colors duration-hover-colour ease-hover-colour disabled:cursor-not-allowed disabled:opacity-50',
        saved
          ? 'text-primary hover:bg-terracotta-soft'
          : 'text-text-secondary hover:bg-surface-subtle hover:text-primary',
      ].join(' ')}
    >
      <BookmarkIcon filled={saved} />
    </button>
  );
}

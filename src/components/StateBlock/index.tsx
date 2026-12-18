import type { ReactNode } from 'react';
import Container from '../Container';
import { RotateIcon } from '../Icon';
import { useMessages } from '../../i18n';

export function ListSkeleton({
  count = 3,
  className = '',
  variant = 'default',
}: {
  count?: number;
  className?: string;
  variant?: 'default' | 'job' | 'company';
}) {
  return (
    <div className={`grid gap-5 ${className}`} aria-busy="true">
      {Array.from({ length: count }, (_, index) =>
        variant === 'job' ? (
          <div
            key={index}
            className="flex animate-pulse flex-col justify-between gap-card-pad rounded-card border border-outline bg-surface-raised p-card-pad-lg"
          >
            <div className="flex items-start justify-between gap-grid-3">
              <div className="flex min-w-0 flex-1 items-center gap-grid-3">
                <div className="h-10 w-10 shrink-0 rounded-control bg-paper-shadow" />
                <div className="flex min-w-0 flex-1 flex-col gap-grid-2">
                  <div className="h-5 w-3/4 rounded-control bg-paper-shadow" />
                  <div className="h-4 w-1/2 rounded-control bg-surface-subtle" />
                </div>
              </div>
              <div className="h-6 w-16 shrink-0 rounded-control bg-surface-subtle" />
            </div>
            <div className="flex flex-col gap-grid-2 border-t border-outline pt-grid-3">
              <div className="h-4 w-2/3 rounded-control bg-surface-subtle" />
              <div className="flex items-center justify-between gap-grid-3">
                <div className="h-4 w-20 rounded-control bg-surface-subtle" />
                <div className="h-7 w-24 rounded-control bg-paper-shadow" />
              </div>
            </div>
          </div>
        ) : variant === 'company' ? (
          <div
            key={index}
            className="flex animate-pulse flex-col gap-grid-3 rounded-card border border-outline bg-surface-raised p-card-pad-lg"
          >
            <div className="h-11 w-11 rounded-control bg-paper-shadow" />
            <div className="flex flex-col gap-grid-2">
              <div className="h-5 w-3/4 rounded-control bg-paper-shadow" />
              <div className="h-4 w-1/2 rounded-control bg-surface-subtle" />
            </div>
            <div className="mt-grid-1 h-4 w-1/3 rounded-control bg-surface-subtle" />
          </div>
        ) : (
          <div
            key={index}
            className="flex animate-pulse flex-col gap-3 rounded-card border border-outline bg-surface-raised p-6"
          >
            <div className="h-5 w-56 max-w-full rounded-control bg-paper-shadow" />
            <div className="h-4 w-36 max-w-full rounded-control bg-surface-subtle" />
            <div className="h-4 w-24 max-w-full rounded-control bg-surface-subtle" />
          </div>
        ),
      )}
    </div>
  );
}

export function PageSkeleton() {
  const t = useMessages();

  return (
    <Container className="py-section-md">
      <div className="flex animate-pulse flex-col gap-section-sm" aria-busy="true">
        <span role="status" className="sr-only">
          {t.state.loading}
        </span>
        <div className="flex flex-col gap-grid-3 border-b border-outline pb-section-sm">
          <div className="h-9 w-64 max-w-full rounded-control bg-paper-shadow" />
          <div className="h-5 w-96 max-w-full rounded-control bg-surface-subtle" />
        </div>
        <div className="grid grid-cols-1 gap-grid-4 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="flex flex-col gap-grid-3 rounded-card border border-outline bg-surface-raised p-card-pad-lg"
            >
              <div className="h-5 w-3/4 rounded-control bg-paper-shadow" />
              <div className="h-4 w-1/2 rounded-control bg-surface-subtle" />
              <div className="h-4 w-2/3 rounded-control bg-surface-subtle" />
            </div>
          ))}
        </div>
      </div>
    </Container>
  );
}

export function StatePanel({
  message,
  action,
  children,
}: {
  message: string;
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div
      role="status"
      className="flex flex-col items-start gap-4 rounded-card border border-outline bg-surface-raised p-8"
    >
      <p className="font-body text-body-md text-text-secondary">
        {message}
        {children}
      </p>
      {action}
    </div>
  );
}

export function ErrorPanel({ onRetry }: { onRetry?: () => void }) {
  const t = useMessages();

  return (
    <StatePanel
      message={t.state.error}
      action={
        onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-control bg-surface-subtle px-4 py-2 font-display text-label-md text-ink transition-colors duration-150 ease-paper hover:bg-tan-soft"
          >
            <RotateIcon size={16} />
            {t.state.retry}
          </button>
        )
      }
    />
  );
}

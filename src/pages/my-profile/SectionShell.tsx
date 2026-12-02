import type { ReactNode } from 'react';
import { useMessages } from '../../i18n';

type Props = {
  title: string;
  filled: boolean;
  action?: ReactNode;
  children: ReactNode;
};

export default function SectionShell({ title, filled, action, children }: Props) {
  const t = useMessages();

  return (
    <section className="flex flex-col gap-grid-4 rounded-card border border-outline bg-surface-raised p-card-pad">
      <div className="flex flex-wrap items-center justify-between gap-grid-3">
        <div className="flex items-center gap-grid-3">
          <h2 className="font-title text-title-sm text-on-surface">{title}</h2>
          <span
            className={[
              'rounded-control px-grid-2 py-grid-1 font-meta text-meta-sm',
              filled ? 'bg-dark-tan text-on-surface' : 'bg-surface-subtle text-text-secondary',
            ].join(' ')}
          >
            {filled ? t.profile.filled : t.profile.notFilled}
          </span>
        </div>
        {action}
      </div>
      <div>{children}</div>
    </section>
  );
}

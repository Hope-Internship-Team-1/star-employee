import { StarIcon } from '../../components/Icon';
import { useMessages } from '../../i18n';
import type { User } from '../../services/types';

export interface PreviewItem {
  title: string;
  meta?: string;
  subtitle?: string;
  description?: string;
}

type Props = {
  user: User | null;
  completeness: number;
  moduleNumber: string;
  moduleTitle: string;
  items: PreviewItem[];
  overrideName?: string;
  overrideMeta?: string;
};

export default function LiveCvPreview({
  user,
  completeness,
  moduleNumber,
  moduleTitle,
  items,
  overrideName,
  overrideMeta,
}: Props) {
  const t = useMessages();
  const displayName = overrideName || user?.name || user?.email || t.profile.notFilled;
  const displayMeta =
    overrideMeta ?? ([user?.city, user?.phone].filter(Boolean).join(' · ') || user?.email || '');

  const visibleItems = items.filter((item) => item.title || item.subtitle || item.description);

  return (
    <aside className="flex flex-col gap-grid-2 lg:sticky lg:top-4">
      <div className="flex items-center justify-between gap-grid-2">
        <span className="font-mono text-mono-meta text-text-secondary">
          {t.profile.livePreview}
        </span>
        <span className="font-mono text-mono-meta text-text-secondary">{t.profile.cvSheet}</span>
      </div>

      <div className="flex min-h-[360px] flex-col gap-card-pad rounded-card border border-outline bg-surface-raised p-card-pad-lg">
        <div className="flex items-baseline justify-between gap-grid-4 border-b border-outline pb-grid-4">
          <div className="min-w-0">
            <h3 className="truncate font-title text-title-md text-on-surface">{displayName}</h3>
            {displayMeta && (
              <p className="truncate font-mono text-mono-meta text-text-secondary">{displayMeta}</p>
            )}
          </div>
          <span className="shrink-0 font-mono text-mono-meta tabular-nums text-primary">
            {Math.round(completeness)}%
          </span>
        </div>

        <div className="flex flex-col gap-grid-3">
          <div className="flex items-center gap-grid-2">
            <StarIcon size={12} className="shrink-0 text-primary" />
            <span className="font-label text-label-md text-on-surface">
              {moduleNumber} {moduleTitle}
            </span>
          </div>

          {visibleItems.length > 0 ? (
            <div className="flex flex-col gap-grid-4 border-l border-outline pl-grid-4">
              {visibleItems.map((item, idx) => (
                <div key={`${item.title}-${idx}`} className="flex flex-col gap-grid-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-grid-2">
                    <span className="font-label text-label-md text-on-surface">
                      {item.title || t.profile.notFilled}
                    </span>
                    {item.meta && (
                      <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
                        {item.meta}
                      </span>
                    )}
                  </div>
                  {item.subtitle && (
                    <span className="font-body text-body-sm text-text-secondary">
                      {item.subtitle}
                    </span>
                  )}
                  {item.description && (
                    <p className="whitespace-pre-line font-meta text-meta-sm text-text-secondary">
                      {item.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-grid-3 border-l border-dashed border-outline pl-grid-4">
              <div className="h-5 w-3/4 rounded-control border border-dashed border-outline bg-surface-subtle" />
              <div className="h-4 w-1/2 rounded-control border border-dashed border-outline bg-surface-subtle" />
              <p className="font-mono text-mono-meta text-text-secondary">
                {t.profile.previewEmpty}
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

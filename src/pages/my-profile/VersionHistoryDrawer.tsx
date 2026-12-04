import { useEffect, useState } from 'react';
import { Drawer } from 'antd';
import { ErrorPanel } from '../../components/StateBlock';
import { useMessages } from '../../i18n';
import { getResumeVersions } from '../../services/resume';
import type { ResumeVersion } from '../../services/types';

function formatVersionDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

export default function VersionHistoryDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const t = useMessages();
  const [versions, setVersions] = useState<ResumeVersion[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!open) return;
    let active = true;

    getResumeVersions()
      .then((next) => {
        if (!active) return;
        setVersions(next);
        setError(false);
      })
      .catch(() => {
        if (active) setError(true);
      });

    return () => {
      active = false;
    };
  }, [open, attempt]);

  function retry() {
    setVersions(null);
    setError(false);
    setAttempt((n) => n + 1);
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={
        <span className="font-title text-title-sm text-on-surface">
          {t.profile.modules.version_history}
        </span>
      }
      width={420}
      styles={{
        header: { background: '#FFFFFF', borderBottom: '1px solid #E7E3DD' },
        body: { background: '#FAF7F2', padding: 24 },
      }}
    >
      <div className="flex flex-col gap-card-pad">
        <p className="font-body text-body-sm text-text-secondary">{t.profile.readOnly}</p>

        {error ? (
          <ErrorPanel onRetry={retry} />
        ) : versions === null ? (
          <div aria-busy="true" className="flex animate-pulse flex-col gap-grid-3">
            {[0, 1, 2].map((row) => (
              <div
                key={row}
                className="flex flex-col gap-grid-2 rounded-card border border-outline bg-surface-raised p-card-pad"
              >
                <div className="h-4 w-32 rounded-control bg-paper-shadow" />
                <div className="h-3 w-48 rounded-control bg-surface-subtle" />
              </div>
            ))}
          </div>
        ) : versions.length === 0 ? (
          <div className="rounded-card border border-outline bg-surface-raised p-card-pad">
            <p className="font-body text-body-sm text-text-secondary">{t.profile.empty}</p>
          </div>
        ) : (
          <ul className="divide-y divide-outline overflow-hidden rounded-card border border-outline bg-surface-raised">
            {versions.map((entry, index) => (
              <li
                key={`${entry.version}-${entry.updated_at}`}
                className="flex items-start justify-between gap-grid-3 p-card-pad"
              >
                <div className="flex min-w-0 flex-col gap-grid-1">
                  <span className="font-mono text-mono-figure text-on-surface">
                    v{entry.version} · {entry.change}
                  </span>
                  <span className="font-mono text-meta-sm tabular-nums text-text-secondary">
                    {formatVersionDate(entry.updated_at)}
                  </span>
                </div>
                {index === 0 && (
                  <span className="shrink-0 rounded-control bg-dark-tan px-grid-2 py-grid-1 font-mono text-meta-sm text-on-surface">
                    {t.profile.active}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Drawer>
  );
}

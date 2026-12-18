import { useEffect, useState } from 'react';
import { Drawer } from 'antd';
import FormError from '../../components/FormError';
import { ErrorPanel } from '../../components/StateBlock';
import { format, useMessages } from '../../i18n';
import { ApiError } from '../../services/client';
import { getResumeVersions, restoreResumeVersion } from '../../services/resume';
import { refreshSession } from '../../services/session';
import type { ResumeVersion } from '../../services/types';

function formatVersionDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

export default function VersionHistoryDrawer({
  open,
  onClose,
  onRestored,
}: {
  open: boolean;
  onClose: () => void;
  onRestored?: () => void;
}) {
  const t = useMessages();
  const [versions, setVersions] = useState<ResumeVersion[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [restoredNotice, setRestoredNotice] = useState<string | null>(null);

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
    setRestoreError(null);
    setRestoredNotice(null);
    setAttempt((n) => n + 1);
  }

  function handleClose() {
    setRestoreError(null);
    setRestoredNotice(null);
    onClose();
  }

  async function handleRestore(entry: ResumeVersion) {
    if (!entry.id || !entry.restorable || restoringId !== null) return;
    if (!window.confirm(format(t.resume.restoreConfirm, { version: entry.version }))) return;

    setRestoringId(entry.id);
    setRestoreError(null);
    setRestoredNotice(null);
    try {
      await restoreResumeVersion(entry.id);
      await refreshSession();
      const next = await getResumeVersions({ force: true });
      setVersions(next);
      setRestoredNotice(format(t.resume.restoreSuccess, { version: entry.version }));
      onRestored?.();
    } catch (err) {
      setRestoreError(err instanceof ApiError && err.message ? err.message : t.state.error);
    } finally {
      setRestoringId(null);
    }
  }

  return (
    <Drawer
      open={open}
      onClose={handleClose}
      title={
        <span className="font-title text-title-sm text-on-surface">
          {t.resume.modules.version_history}
        </span>
      }
      width={420}
      styles={{
        header: { background: '#FFFFFF', borderBottom: '1px solid #E7E3DD' },
        body: { background: '#FAF7F2', padding: 24 },
      }}
    >
      <div className="flex flex-col gap-card-pad">
        <p className="font-body text-body-sm text-text-secondary">{t.resume.readOnly}</p>

        {restoreError && <FormError message={restoreError} />}

        {restoredNotice && (
          <div
            role="status"
            className="rounded-control border border-primary/40 bg-terracotta-soft px-grid-4 py-grid-3 font-body text-body-sm text-on-surface"
          >
            {restoredNotice}
          </div>
        )}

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
            <p className="font-body text-body-sm text-text-secondary">{t.resume.empty}</p>
          </div>
        ) : (
          <ul className="divide-y divide-outline overflow-hidden rounded-card border border-outline bg-surface-raised">
            {versions.map((entry, index) => (
              <li
                key={entry.id ?? `${entry.version}-${entry.updated_at}`}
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
                {index === 0 ? (
                  <span className="shrink-0 rounded-control bg-dark-tan px-grid-2 py-grid-1 font-mono text-meta-sm text-on-surface">
                    {t.resume.active}
                  </span>
                ) : (
                  entry.id &&
                  entry.restorable && (
                    <button
                      type="button"
                      disabled={restoringId !== null}
                      onClick={() => handleRestore(entry)}
                      className="min-h-8 shrink-0 rounded-control border border-outline bg-surface px-grid-3 py-grid-1 font-label text-label-sm text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:border-primary hover:bg-primary hover:text-on-primary disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {restoringId === entry.id ? t.resume.restoring : t.resume.restore}
                    </button>
                  )
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Drawer>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { ErrorPanel } from '../../components/StateBlock';
import { useMessages } from '../../i18n';
import { getResumeVersions } from '../../services/resume';
import type { ResumeVersion } from '../../services/types';
import SectionShell from './SectionShell';

function when(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
}

export default function VersionHistorySection({ filled }: { filled: boolean }) {
  const t = useMessages();
  const [versions, setVersions] = useState<ResumeVersion[] | null>(null);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    getResumeVersions()
      .then((next) => {
        setVersions(next);
        setError(false);
      })
      .catch(() => setError(true));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <SectionShell title={t.profile.modules.version_history} filled={filled}>
      <p className="mb-grid-3 font-body text-body-sm text-text-secondary">{t.profile.readOnly}</p>
      {error ? (
        <ErrorPanel onRetry={load} />
      ) : versions === null ? (
        <p className="font-body text-body-sm text-text-secondary">{t.state.loading}</p>
      ) : versions.length === 0 ? (
        <p className="font-body text-body-sm text-text-secondary">{t.profile.empty}</p>
      ) : (
        <ul className="divide-y divide-outline border-y border-outline">
          {versions.map((entry) => (
            <li
              key={`${entry.version}-${entry.updated_at}`}
              className="flex flex-wrap items-center justify-between gap-grid-2 py-grid-3"
            >
              <div className="flex min-w-0 flex-col gap-grid-1">
                <span className="font-label text-label-md text-on-surface">{entry.change}</span>
                <span className="font-meta text-meta-sm text-text-secondary">
                  {t.profile.version} {entry.version}
                </span>
              </div>
              <span className="font-mono text-mono-meta text-text-secondary">
                {when(entry.updated_at)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </SectionShell>
  );
}

import { useState } from 'react';
import { ErrorPanel } from '../../components/StateBlock';
import { primaryButtonClassName, secondaryButtonClassName } from '../../components/buttonClassName';
import { useResumeResource } from '../../hooks/useResumeResource';
import { useMessages } from '../../i18n';
import type { ListModuleConfig } from '../../lib/resumeModules';
import { buildPayload } from '../../lib/resumePayload';
import EntryFormModal from './EntryFormModal';
import SectionShell from './SectionShell';

type Entry = { id: string; created_at?: string };

function toText(value: unknown): string {
  return value === null || value === undefined ? '' : String(value);
}

export default function ModuleSection({
  config,
  filled,
  onChanged,
}: {
  config: ListModuleConfig;
  filled: boolean;
  onChanged: () => void;
}) {
  const t = useMessages();
  const { items, loading, error, create, update, remove, reload } = useResumeResource(
    config.resource,
  );

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Entry | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const title = t.profile.modules[config.key];

  function openAdd() {
    setEditing(null);
    setFormError(null);
    setOpen(true);
  }

  function openEdit(entry: Entry) {
    setEditing(entry);
    setFormError(null);
    setOpen(true);
  }

  function handleSubmit(values: Record<string, unknown>) {
    const original = editing ? (editing as unknown as Record<string, unknown>) : undefined;
    const payload = buildPayload(values, config.fields, original);
    const request = editing ? update(editing.id, payload) : create(payload);

    setSubmitting(true);
    setFormError(null);
    request
      .then(() => {
        setOpen(false);
        setEditing(null);
        onChanged();
      })
      .catch(() => setFormError(t.state.error))
      .finally(() => setSubmitting(false));
  }

  function handleDelete(id: string) {
    if (!window.confirm(t.profile.removeConfirm)) return;
    remove(id)
      .then(onChanged)
      .catch(() => setFormError(t.state.error));
  }

  return (
    <SectionShell
      title={title}
      filled={filled}
      action={
        <button type="button" className={`${primaryButtonClassName} !w-auto`} onClick={openAdd}>
          {t.profile.add}
        </button>
      }
    >
      {error ? (
        <ErrorPanel onRetry={reload} />
      ) : loading ? (
        <p className="font-body text-body-sm text-text-secondary">{t.state.loading}</p>
      ) : !items || items.length === 0 ? (
        <p className="font-body text-body-sm text-text-secondary">{t.profile.empty}</p>
      ) : (
        <ul className="divide-y divide-outline border-y border-outline">
          {items.map((entry) => {
            const record = entry as unknown as Record<string, unknown>;
            const primary = toText(record[config.primaryField]);
            const secondary = config.secondaryFields
              .map((field) => toText(record[field]))
              .filter(Boolean)
              .join(' · ');

            return (
              <li
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-grid-3 py-grid-3"
              >
                <div className="flex min-w-0 flex-col gap-grid-1">
                  <span className="font-label text-label-md text-on-surface">
                    {primary || t.profile.notFilled}
                  </span>
                  {secondary && (
                    <span className="font-body text-body-sm text-text-secondary">{secondary}</span>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-grid-3">
                  <button
                    type="button"
                    className={`${secondaryButtonClassName} !w-auto !min-h-0 !px-grid-3 !py-grid-1`}
                    onClick={() => openEdit(entry)}
                  >
                    {t.profile.edit}
                  </button>
                  <button
                    type="button"
                    className="font-label text-label-md text-primary hover:text-primary-hover"
                    onClick={() => handleDelete(entry.id)}
                  >
                    {t.profile.delete}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <EntryFormModal
        open={open}
        title={`${editing ? t.profile.edit : t.profile.add} · ${title}`}
        fields={config.fields}
        initialValues={editing ? (editing as unknown as Record<string, unknown>) : undefined}
        submitting={submitting}
        error={formError}
        onCancel={() => setOpen(false)}
        onSubmit={handleSubmit}
      />
    </SectionShell>
  );
}

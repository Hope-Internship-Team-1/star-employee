import { useCallback, useEffect, useState, useRef } from 'react';
import { Form, Modal } from 'antd';
import ErrorBanner from '../../components/ErrorBanner';
import FormError from '../../components/FormError';
import { StarIcon } from '../../components/Icon';
import { ErrorPanel } from '../../components/StateBlock';
import { useResumeResource } from '../../hooks/useResumeResource';
import { format, useMessages } from '../../i18n';
import {
  CAREER_PLAN_FIELDS,
  LIST_MODULES,
  PERSONAL_FIELDS,
  SELF_EVALUATION_FIELDS,
} from '../../lib/resumeModules';
import type { ListModuleConfig } from '../../lib/resumeModules';
import {
  careerPlan,
  clearModule,
  importResume,
  isClearable,
  selfEvaluation,
} from '../../services/resume';
import type { ImportMode, ImportResumeResult, ResumeModuleKey } from '../../services/resume';
import { buildPayload } from '../../lib/resumePayload';
import type { FieldDef } from '../../lib/resumePayload';
import { updateMe } from '../../services/auth';
import { ApiError } from '../../services/client';

import { refreshSession } from '../../services/session';
import type { UpdateUserInput, User } from '../../services/types';
import LiveCvPreview from './LiveCvPreview';
import type { PreviewItem } from './LiveCvPreview';
import ResumeFields from './ResumeFields';

type Entry = { id: string; created_at?: string };

function toText(value: unknown): string {
  if (Array.isArray(value)) return value.filter(Boolean).join(', ');
  return value === null || value === undefined ? '' : String(value);
}

function recordToPreview(record: Record<string, unknown>, config: ListModuleConfig): PreviewItem {
  const title = toText(record[config.primaryField]);
  const start = toText(record.start_year ?? record.start_date);
  const end = toText(record.end_year ?? record.end_date);
  const meta =
    start || end
      ? [start, end].filter(Boolean).join(' - ')
      : toText(record.date ?? record.expiry ?? '');

  const subtitle = config.secondaryFields
    .filter(
      (field) =>
        field !== 'start_year' &&
        field !== 'end_year' &&
        field !== 'start_date' &&
        field !== 'end_date' &&
        field !== 'date' &&
        field !== 'expiry',
    )
    .map((field) => toText(record[field]))
    .filter(Boolean)
    .join(' · ');

  const description = toText(record.description ?? record.link ?? '');

  return {
    title,
    meta: meta || undefined,
    subtitle: subtitle || undefined,
    description: description || undefined,
  };
}

function EditorFormBar({
  dirty,
  saving,
  onCancel,
}: {
  dirty: boolean;
  saving: boolean;
  onCancel: () => void;
}) {
  const t = useMessages();

  return (
    <div className="sticky bottom-0 z-10 mt-grid-4 flex flex-wrap items-center justify-between gap-grid-4 rounded-card border border-outline bg-surface-raised p-card-pad">
      <span className="font-mono text-mono-meta text-text-secondary">
        {dirty ? t.profile.unsavedStatus : t.profile.savedStatus}
      </span>
      <div className="flex items-center gap-grid-3">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-10 rounded-control border border-outline bg-surface px-grid-4 py-grid-2 font-label text-label-md text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle"
        >
          {t.profile.cancel}
        </button>
        <button
          type="submit"
          disabled={saving}
          className="min-h-10 rounded-control bg-primary px-card-pad py-grid-2 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? t.profile.saving : t.profile.save}
        </button>
      </div>
    </div>
  );
}

function PersonalEditorPane({
  user,
  completeness,
  moduleNumber,
  moduleTitle,
  filled,
  onSaved,
  onClose,
}: {
  user: User;
  completeness: number;
  moduleNumber: string;
  moduleTitle: string;
  filled: boolean;
  onSaved: () => void;
  onClose: () => void;
}) {
  const t = useMessages();
  const [form] = Form.useForm();
  const watched = Form.useWatch([], form) as Record<string, unknown> | undefined;
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const liveValues = watched ?? (user as unknown as Record<string, unknown>);
  const previewItems: PreviewItem[] = [];
  const positions = Array.isArray(liveValues.positions)
    ? liveValues.positions.filter(Boolean).join(' · ')
    : '';
  if (positions) {
    previewItems.push({ title: t.profile.fields.positions, subtitle: positions });
  }
  const highestEducation = toText(liveValues.highest_education);
  if (highestEducation) {
    previewItems.push({ title: t.profile.fields.highestEducation, subtitle: highestEducation });
  }
  const gender = toText(liveValues.gender);
  if (gender) {
    previewItems.push({ title: t.profile.fields.gender, subtitle: gender });
  }
  const address = toText(liveValues.address);
  if (address) {
    previewItems.push({ title: t.profile.fields.address, description: address });
  }

  async function handleFinish(values: Record<string, unknown>) {
    setSaving(true);
    setError(null);
    try {
      const payload = buildPayload(
        values,
        PERSONAL_FIELDS,
        user as unknown as Record<string, unknown>,
      );
      await updateMe(payload as UpdateUserInput);
      await refreshSession();
      setDirty(false);
      onSaved();
      onClose();
    } catch {
      setError(t.state.error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid grid-cols-1 items-start gap-card-pad-lg lg:grid-cols-12">
      <div className="flex flex-col gap-card-pad lg:col-span-7">
        <div className="flex flex-wrap items-baseline justify-between gap-grid-3">
          <h2 className="font-page text-page-md text-on-surface">{moduleTitle}</h2>
          <span
            className={[
              'rounded-control px-grid-3 py-grid-1 font-mono text-mono-meta',
              filled ? 'bg-primary text-on-primary' : 'bg-surface-subtle text-text-secondary',
            ].join(' ')}
          >
            {filled ? t.profile.filled : t.profile.notFilled}
          </span>
        </div>

        <Form
          form={form}
          layout="vertical"
          requiredMark={false}
          initialValues={user as unknown as Record<string, unknown>}
          onValuesChange={() => setDirty(true)}
          onFinish={handleFinish}
          className="flex flex-col gap-card-pad"
        >
          <div className="rounded-card border border-outline bg-surface-raised p-card-pad-lg">
            <ResumeFields fields={PERSONAL_FIELDS} />
          </div>
          {error && <FormError message={error} />}

          <EditorFormBar dirty={dirty} saving={saving} onCancel={onClose} />
        </Form>
      </div>

      <div className="lg:col-span-5">
        <LiveCvPreview
          user={user}
          completeness={completeness}
          moduleNumber={moduleNumber}
          moduleTitle={moduleTitle}
          items={previewItems}
          overrideName={toText(liveValues.name) || user.email}
          overrideMeta={[toText(liveValues.city), toText(liveValues.phone)]
            .filter(Boolean)
            .join(' · ')}
        />
      </div>
    </div>
  );
}

const IMPORTED_COUNTS: Array<[keyof ImportResumeResult['imported'], ResumeModuleKey]> = [
  ['educations', 'education'],
  ['work_histories', 'work_history'],
  ['project_experiences', 'project_experience'],
  ['professional_skills', 'professional_skills'],
  ['honours', 'honours'],
  ['languages', 'language_proficiency'],
  ['certificates', 'certificates'],
  ['internships', 'internship_experience'],
];

const IMPORTED_FLAGS: Array<[keyof ImportResumeResult['imported'], ResumeModuleKey]> = [
  ['personal_information', 'personal_information'],
  ['self_evaluation', 'self_evaluation'],
  ['career_plan', 'career_plan'],
];

const MAX_CV_BYTES = 5 * 1024 * 1024;

function UploadResumePane({
  moduleTitle,
  filled,
  onSaved,
  onClose,
}: {
  moduleTitle: string;
  filled: boolean;
  onSaved: () => void;
  onClose: () => void;
}) {
  const t = useMessages();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<ImportMode>('merge');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ImportResumeResult | null>(null);

  function handleFile(selected: File | undefined) {
    if (!selected) return;
    setError(null);
    setResult(null);

    const isPdf =
      selected.type === 'application/pdf' || selected.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setError(t.profile.uploadCv.notPdf);
      return;
    }
    if (selected.size > MAX_CV_BYTES) {
      setError(t.profile.uploadCv.tooLarge);
      return;
    }
    setFile(selected);
  }

  function handleClear() {
    setFile(null);
    setError(null);
    setResult(null);
    if (inputRef.current) inputRef.current.value = '';
  }

  async function handleImport() {
    if (!file) return;
    if (mode === 'replace' && !window.confirm(t.profile.uploadCv.replaceConfirm)) return;

    setUploading(true);
    setError(null);
    try {
      const data = await importResume(file, mode);
      setResult(data);
      await refreshSession(); // personal info may have changed
      onSaved(); // page refreshes status and completeness
    } catch (err) {
      setError(err instanceof ApiError && err.message ? err.message : t.state.error);
    } finally {
      setUploading(false);
    }
  }

  const importedRows = result
    ? [
        ...IMPORTED_FLAGS.filter(([k]) => result.imported[k]).map(([, moduleKey]) => ({
          moduleKey,
          value: '✓',
        })),
        ...IMPORTED_COUNTS.filter(([k]) => Number(result.imported[k]) > 0).map(
          ([k, moduleKey]) => ({ moduleKey, value: String(result.imported[k]) }),
        ),
      ]
    : [];

  return (
    <div className="flex flex-col gap-card-pad">
      {/* Title card */}
      <div className="flex flex-wrap items-center justify-between gap-grid-3 rounded-card border border-outline bg-surface-raised px-card-pad py-grid-3">
        <h2 className="font-page text-page-md text-on-surface">{moduleTitle}</h2>
        <span
          className={[
            'rounded-control px-grid-3 py-grid-1 font-mono text-mono-meta',
            filled ? 'bg-primary text-on-primary' : 'bg-surface-subtle text-text-secondary',
          ].join(' ')}
        >
          {filled ? t.profile.filled : t.profile.notFilled}
        </span>
      </div>

      {/* File card */}
      <div className="flex flex-wrap items-center justify-between gap-grid-3 rounded-card border border-outline bg-surface-raised p-card-pad">
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        <div className="flex min-w-0 flex-col gap-grid-1">
          <span className="truncate font-title text-title-sm text-on-surface">
            {file ? file.name : t.profile.uploadCv.dropTitle}
          </span>
          <span className="font-body text-body-sm text-text-secondary">
            {t.profile.uploadCv.dropHint}
          </span>
        </div>
        <div className="flex items-center gap-grid-3">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="min-h-10 rounded-control bg-primary px-grid-4 py-grid-2 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {file ? t.profile.uploadCv.replace : t.profile.uploadCv.choose}
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={!file || uploading}
            className="min-h-10 rounded-control border border-outline bg-surface px-grid-4 py-grid-2 font-label text-label-md text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t.profile.uploadCv.clear}
          </button>
        </div>
      </div>

      {/* Mode card */}
      <fieldset
        disabled={uploading}
        className="flex flex-col gap-grid-3 rounded-card border border-outline bg-surface-raised p-card-pad"
      >
        {(['merge', 'replace'] as const).map((value) => (
          <label
            key={value}
            className={[
              'flex cursor-pointer items-start gap-grid-3 rounded-control border p-grid-3',
              mode === value ? 'border-primary bg-surface-subtle' : 'border-outline bg-surface',
            ].join(' ')}
          >
            <input
              type="radio"
              name="import-mode"
              value={value}
              checked={mode === value}
              onChange={() => setMode(value)}
              className="mt-1"
            />
            <span className="flex flex-col gap-grid-1">
              <span className="font-label text-label-md text-on-surface">
                {value === 'merge' ? t.profile.uploadCv.modeMerge : t.profile.uploadCv.modeReplace}
              </span>
              <span className="font-body text-body-sm text-text-secondary">
                {value === 'merge'
                  ? t.profile.uploadCv.modeMergeHint
                  : t.profile.uploadCv.modeReplaceHint}
              </span>
            </span>
          </label>
        ))}
      </fieldset>

      {/* Result card */}
      {result && (
        <div className="flex flex-col gap-grid-3 rounded-card border border-primary/40 bg-surface-raised p-card-pad-lg">
          <span className="font-title text-title-sm text-on-surface">
            {t.profile.uploadCv.resultTitle}
          </span>
          {importedRows.length === 0 ? (
            <span className="font-body text-body-sm text-text-secondary">
              {t.profile.uploadCv.resultEmpty}
            </span>
          ) : (
            <ul className="divide-y divide-outline">
              {importedRows.map((row) => (
                <li
                  key={row.moduleKey}
                  className="flex items-center justify-between py-grid-2 font-body text-body-sm text-on-surface"
                >
                  <span>{t.profile.modules[row.moduleKey]}</span>
                  <span className="font-mono text-mono-meta tabular-nums">{row.value}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {error && <FormError message={error} />}

      {/* Action bar */}
      <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-grid-4 rounded-card border border-outline bg-surface-raised p-card-pad">
        <span className="font-mono text-mono-meta text-text-secondary">
          {uploading ? t.profile.uploadCv.importing : result ? t.profile.savedStatus : ''}
        </span>
        <div className="flex items-center gap-grid-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-10 rounded-control border border-outline bg-surface px-grid-4 py-grid-2 font-label text-label-md text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle"
          >
            {result ? t.profile.uploadCv.done : t.profile.cancel}
          </button>
          {!result && (
            <button
              type="button"
              onClick={handleImport}
              disabled={!file || uploading}
              className="min-h-10 rounded-control bg-primary px-card-pad py-grid-2 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploading ? t.profile.uploadCv.importing : t.profile.uploadCv.import}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function SingletonEditorPane<T extends object>({
  user,
  completeness,
  moduleNumber,
  moduleTitle,
  filled,
  fields,
  load,
  save,
  onSaved,
  onClose,
}: {
  user: User | null;
  completeness: number;
  moduleNumber: string;
  moduleTitle: string;
  filled: boolean;
  fields: FieldDef[];
  load: () => Promise<T>;
  save: (body: Partial<T>) => Promise<unknown>;
  onSaved: () => void;
  onClose: () => void;
}) {
  const t = useMessages();
  const [form] = Form.useForm();
  const watched = Form.useWatch([], form) as Record<string, unknown> | undefined;
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const loadData = useCallback(() => {
    load()
      .then((data) => {
        form.setFieldsValue(data as Record<string, unknown>);
        setLoadError(false);
      })
      .catch((caught: unknown) => {
        if (caught instanceof ApiError && caught.status === 404) {
          setLoadError(false);
          return;
        }
        setLoadError(true);
      })
      .finally(() => setLoading(false));
  }, [load, form]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const retry = () => {
    setLoading(true);
    loadData();
  };

  const previewItems: PreviewItem[] = fields
    .map((field): PreviewItem | null => {
      const value = toText(watched?.[field.name]);
      if (!value) return null;
      return {
        title: t.profile.fields[field.labelKey] ?? field.labelKey,
        description: value,
      };
    })
    .filter((item): item is PreviewItem => item !== null);

  async function handleFinish(values: Record<string, unknown>) {
    setSaving(true);
    setSaveError(null);
    try {
      await save(buildPayload(values, fields) as unknown as Partial<T>);
      setDirty(false);
      onSaved();
      onClose();
    } catch {
      setSaveError(t.state.error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid grid-cols-1 items-start gap-card-pad-lg lg:grid-cols-12">
      <div className="flex flex-col gap-card-pad lg:col-span-7">
        <div className="flex flex-wrap items-baseline justify-between gap-grid-3">
          <h2 className="font-page text-page-md text-on-surface">{moduleTitle}</h2>
          <span
            className={[
              'rounded-control px-grid-3 py-grid-1 font-mono text-mono-meta',
              filled ? 'bg-primary text-on-primary' : 'bg-surface-subtle text-text-secondary',
            ].join(' ')}
          >
            {filled ? t.profile.filled : t.profile.notFilled}
          </span>
        </div>

        {loadError && <ErrorBanner message={t.state.error} onRetry={retry} />}

        {loading ? (
          <div
            aria-busy="true"
            className="animate-pulse rounded-card border border-outline bg-surface-raised p-card-pad-lg"
          >
            <div className="flex flex-col gap-grid-3">
              <div className="h-5 w-40 rounded-control bg-paper-shadow" />
              <div className="h-24 w-full rounded-control bg-surface-subtle" />
            </div>
          </div>
        ) : (
          <Form
            form={form}
            layout="vertical"
            requiredMark={false}
            onValuesChange={() => setDirty(true)}
            onFinish={handleFinish}
            className="flex flex-col gap-card-pad"
          >
            <div className="rounded-card border border-outline bg-surface-raised p-card-pad-lg">
              <ResumeFields fields={fields} />
            </div>
            {saveError && <FormError message={saveError} />}
            <EditorFormBar dirty={dirty} saving={saving} onCancel={onClose} />
          </Form>
        )}
      </div>

      <div className="lg:col-span-5">
        <LiveCvPreview
          user={user}
          completeness={completeness}
          moduleNumber={moduleNumber}
          moduleTitle={moduleTitle}
          items={previewItems}
        />
      </div>
    </div>
  );
}

function ListModuleEditorPane({
  user,
  completeness,
  moduleNumber,
  moduleTitle,
  filled,
  config,
  onChanged,
  onClose,
}: {
  user: User | null;
  completeness: number;
  moduleNumber: string;
  moduleTitle: string;
  filled: boolean;
  config: ListModuleConfig;
  onChanged: () => void;
  onClose: () => void;
}) {
  const t = useMessages();
  const { items, loading, error, create, update, remove, reload } = useResumeResource(
    config.resource,
  );
  const [form] = Form.useForm();
  const watched = Form.useWatch([], form) as Record<string, unknown> | undefined;

  const [mode, setMode] = useState<'list' | 'add' | 'edit'>('list');
  const [editing, setEditing] = useState<Entry | null>(null);
  const [dirty, setDirty] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const effectiveMode = mode === 'list' && !loading && items && items.length === 0 ? 'add' : mode;

  function startAdd() {
    setEditing(null);
    setFormError(null);
    setDirty(false);
    form.resetFields();
    setMode('add');
  }

  function startEdit(entry: Entry) {
    setEditing(entry);
    setFormError(null);
    setDirty(false);
    form.resetFields();
    form.setFieldsValue(entry as unknown as Record<string, unknown>);
    setMode('edit');
  }

  function cancelForm() {
    setFormError(null);
    setDirty(false);
    setEditing(null);
    if (items && items.length > 0) {
      setMode('list');
    } else {
      onClose();
    }
  }

  function handleSubmit(values: Record<string, unknown>) {
    const original = editing ? (editing as unknown as Record<string, unknown>) : undefined;
    const payload = buildPayload(values, config.fields, original);
    const request = editing ? update(editing.id, payload) : create(payload);

    setSubmitting(true);
    setFormError(null);
    request
      .then(() => {
        setDirty(false);
        setEditing(null);
        setMode('list');
        onChanged();
      })
      .catch(() => setFormError(t.state.error))
      .finally(() => setSubmitting(false));
  }

  function handleDelete(id: string) {
    if (!window.confirm(t.profile.removeConfirm)) return;
    remove(id)
      .then(() => {
        if (editing?.id === id) {
          setEditing(null);
          setMode('list');
        }
        onChanged();
      })
      .catch(() => setFormError(t.state.error));
  }

  const savedPreview = (items ?? []).map((entry) => {
    if (effectiveMode === 'edit' && editing?.id === entry.id && watched) {
      return recordToPreview(watched, config);
    }
    return recordToPreview(entry as unknown as Record<string, unknown>, config);
  });

  const liveDraftPreview =
    effectiveMode === 'add' && watched ? [recordToPreview(watched, config)] : [];
  const previewItems = [...savedPreview, ...liveDraftPreview];

  const isFormOpen = effectiveMode === 'add' || effectiveMode === 'edit';

  return (
    <div className="grid grid-cols-1 items-start gap-card-pad-lg lg:grid-cols-12">
      <div className="flex flex-col gap-card-pad lg:col-span-7">
        <div className="flex flex-wrap items-baseline justify-between gap-grid-3">
          <h2 className="font-page text-page-md text-on-surface">{moduleTitle}</h2>
          <span
            className={[
              'rounded-control px-grid-3 py-grid-1 font-mono text-mono-meta',
              filled ? 'bg-primary text-on-primary' : 'bg-surface-subtle text-text-secondary',
            ].join(' ')}
          >
            {filled ? t.profile.filled : t.profile.notFilled}
          </span>
        </div>

        {error ? (
          <ErrorPanel onRetry={reload} />
        ) : loading ? (
          <div aria-busy="true" className="flex animate-pulse flex-col gap-grid-3">
            {[0, 1].map((row) => (
              <div
                key={row}
                className="flex flex-col gap-grid-2 rounded-card border border-outline bg-surface-raised p-card-pad"
              >
                <div className="h-5 w-48 rounded-control bg-paper-shadow" />
                <div className="h-4 w-64 rounded-control bg-surface-subtle" />
              </div>
            ))}
          </div>
        ) : (
          <>
            {items && items.length > 0 && (
              <div className="flex flex-col gap-grid-3">
                {items.map((entry, idx) => {
                  const record = entry as unknown as Record<string, unknown>;
                  const preview = recordToPreview(record, config);
                  const isEditingThis = effectiveMode === 'edit' && editing?.id === entry.id;

                  return (
                    <div
                      key={entry.id}
                      className={[
                        'flex flex-col gap-grid-3 rounded-card border bg-surface-raised p-card-pad',
                        isEditingThis ? 'border-primary' : 'border-outline',
                      ].join(' ')}
                    >
                      <div className="flex items-center justify-between gap-grid-3 border-b border-outline pb-grid-2">
                        <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
                          {format(t.profile.entryLabel, {
                            n: String(idx + 1).padStart(2, '0'),
                          })}
                        </span>
                        <div className="flex items-center gap-grid-3">
                          <button
                            type="button"
                            onClick={() => startEdit(entry)}
                            className="font-label text-meta-md text-on-surface underline underline-offset-4 hover:text-primary"
                          >
                            {t.profile.edit}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(entry.id)}
                            className="font-meta text-meta-sm text-text-secondary underline underline-offset-4 hover:text-primary"
                          >
                            {t.profile.delete}
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col gap-grid-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-grid-2">
                          <span className="font-title text-title-sm text-on-surface">
                            {preview.title || t.profile.notFilled}
                          </span>
                          {preview.meta && (
                            <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
                              {preview.meta}
                            </span>
                          )}
                        </div>
                        {preview.subtitle && (
                          <span className="font-body text-body-sm text-text-secondary">
                            {preview.subtitle}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {isFormOpen ? (
              <Form
                form={form}
                layout="vertical"
                requiredMark={false}
                onValuesChange={() => setDirty(true)}
                onFinish={handleSubmit}
                className="flex flex-col gap-card-pad"
              >
                <div className="flex flex-col gap-grid-4 rounded-card border border-primary/40 bg-surface-raised p-card-pad-lg">
                  <div className="flex items-center justify-between border-b border-outline pb-grid-3">
                    <span className="font-mono text-mono-meta text-on-surface">
                      {effectiveMode === 'edit' ? t.profile.edit : t.profile.add} · {moduleTitle}
                    </span>
                  </div>
                  <ResumeFields fields={config.fields} />
                </div>
                {formError && <FormError message={formError} />}
                <EditorFormBar dirty={dirty} saving={submitting} onCancel={cancelForm} />
              </Form>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-grid-3">
                <button
                  type="button"
                  onClick={startAdd}
                  className="inline-flex min-h-11 items-center gap-grid-2 rounded-control border border-outline bg-surface-raised px-grid-4 py-grid-2 font-label text-label-md text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle"
                >
                  <span>+</span>
                  <span>{format(t.profile.addEntry, { module: moduleTitle })}</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-11 rounded-control bg-primary px-card-pad py-grid-2 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover"
                >
                  {t.profile.close}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <div className="lg:col-span-5">
        <LiveCvPreview
          user={user}
          completeness={completeness}
          moduleNumber={moduleNumber}
          moduleTitle={moduleTitle}
          items={previewItems}
        />
      </div>
    </div>
  );
}

export default function ModuleEditorModal({
  moduleKey,
  moduleNumber,
  filled,
  user,
  completeness,
  onChanged,
  onOpenVersions,
  onClose,
}: {
  moduleKey: ResumeModuleKey | null;
  moduleNumber: string;
  filled: boolean;
  user: User | null;
  completeness: number;
  onChanged: () => void;
  onOpenVersions: () => void;
  onClose: () => void;
}) {
  const t = useMessages();
  const listByKey = new Map(LIST_MODULES.map((config) => [config.key, config]));

  // Hooks must stay above the early return below.
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  if (!moduleKey || moduleKey === 'version_history') return null;

  const currentKey = moduleKey;
  const moduleTitle = t.profile.modules[currentKey];

  async function handleDeleteModule() {
    if (!window.confirm(t.profile.removeConfirm)) return;
    setDeleting(true);
    setDeleteError(false);
    try {
      await clearModule(currentKey);
      onChanged(); // page refreshes status and completeness
      setRefreshKey((k) => k + 1); // remounts the pane so it refetches its list
    } catch (err) {
      console.error('Delete failed:', err);
      setDeleteError(true);
      onChanged();
      setRefreshKey((k) => k + 1); // some deletes may have succeeded, so resync
    } finally {
      setDeleting(false);
    }
  }

  function renderBody() {
    if (currentKey === 'personal_information') {
      return user ? (
        <PersonalEditorPane
          user={user}
          completeness={completeness}
          moduleNumber={moduleNumber}
          moduleTitle={moduleTitle}
          filled={filled}
          onSaved={onChanged}
          onClose={onClose}
        />
      ) : null;
    }

    if (currentKey === 'self_evaluation') {
      return (
        <SingletonEditorPane
          user={user}
          completeness={completeness}
          moduleNumber={moduleNumber}
          moduleTitle={moduleTitle}
          filled={filled}
          fields={SELF_EVALUATION_FIELDS}
          load={() => selfEvaluation.get()}
          save={(body) => selfEvaluation.save(body)}
          onSaved={onChanged}
          onClose={onClose}
        />
      );
    }

    if (currentKey === 'upload_resume') {
      return (
        <UploadResumePane
          moduleTitle={moduleTitle}
          filled={filled}
          onSaved={onChanged}
          onClose={onClose}
        />
      );
    }

    if (currentKey === 'career_plan') {
      return (
        <SingletonEditorPane
          user={user}
          completeness={completeness}
          moduleNumber={moduleNumber}
          moduleTitle={moduleTitle}
          filled={filled}
          fields={CAREER_PLAN_FIELDS}
          load={() => careerPlan.get()}
          save={(body) => careerPlan.save(body)}
          onSaved={onChanged}
          onClose={onClose}
        />
      );
    }

    const config = listByKey.get(currentKey);
    return config ? (
      <ListModuleEditorPane
        key={refreshKey}
        user={user}
        completeness={completeness}
        moduleNumber={moduleNumber}
        moduleTitle={moduleTitle}
        filled={filled}
        config={config}
        onChanged={onChanged}
        onClose={onClose}
      />
    ) : null;
  }

  return (
    <Modal
      open
      onCancel={onClose}
      footer={null}
      closable={false}
      width={1080}
      centered
      destroyOnClose
      styles={{
        content: {
          padding: 0,
          overflow: 'hidden',
          background: '#FAF7F2',
          borderRadius: 16,
          border: '1px solid #E7E3DD',
        },
        body: { padding: 0 },
      }}
    >
      <div className="flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-grid-3 border-b border-outline bg-surface px-card-pad-lg py-grid-4">
          <div className="flex min-w-0 items-center gap-grid-3">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-primary text-on-primary">
              <StarIcon size={15} />
            </span>
            <nav
              aria-label="Breadcrumb"
              className="flex min-w-0 items-center gap-grid-2 truncate font-mono text-mono-meta text-text-secondary"
            >
              <span>{t.profile.pageTitle}</span>
              <span>/</span>
              <span className="truncate text-on-surface">
                {moduleNumber} {moduleTitle}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-grid-3">
            {deleteError && (
              <span role="alert" className="font-meta text-meta-sm text-primary">
                {t.state.error}
              </span>
            )}

            {filled && isClearable(currentKey) && (
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteModule}
                className="inline-flex min-h-10 items-center rounded-control border border-outline bg-surface-raised px-grid-3 py-grid-2 font-mono text-mono-meta text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:border-primary hover:bg-primary hover:text-on-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                {t.profile.deleteAll}
              </button>
            )}

            <button
              type="button"
              onClick={onOpenVersions}
              className="inline-flex min-h-10 items-center gap-grid-2 rounded-control bg-dark-tan px-grid-3 py-grid-2 font-mono text-mono-meta text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:bg-primary hover:text-on-primary"
            >
              <span>{t.profile.modules.version_history}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.profile.close}
              className="inline-flex min-h-10 items-center justify-center rounded-control border border-outline bg-surface-raised px-grid-3 py-grid-2 font-label text-label-md text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle"
            >
              {t.profile.close}
            </button>
          </div>
        </div>

        <div className="max-h-[78vh] overflow-y-auto p-card-pad-lg">{renderBody()}</div>
      </div>
    </Modal>
  );
}

/** 
function uploadCV(){
  return 
}
*/

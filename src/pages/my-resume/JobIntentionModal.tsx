import { useState } from 'react';
import { Form, Input, InputNumber, Modal, Select } from 'antd';
import FormError from '../../components/FormError';
import { StarIcon } from '../../components/Icon';
import { bodyFieldClassName } from '../../components/fieldClassName';
import { useMessages } from '../../i18n';
import { DESIRED_POSITIONS } from '../../lib/resumeModules';
import { updateMe } from '../../services/auth';
import { refreshSession } from '../../services/session';
import { JOB_INTENT_STATUSES } from '../../services/types';
import type { JobIntentStatus, UpdateUserInput, User } from '../../services/types';
import LiveCvPreview from './LiveCvPreview';
import type { PreviewItem } from './LiveCvPreview';

interface JobIntentionModalProps {
  open: boolean;
  user: User | null;
  completeness: number;
  onSaved: () => void;
  onOpenVersions: () => void;
  onClose: () => void;
}

interface IntentionValues {
  positions?: string[];
  expected_salary?: number | null;
  city?: string;
  job_status?: JobIntentStatus;
}

function toText(value: unknown): string {
  if (Array.isArray(value)) return value.filter(Boolean).join(', ');
  return value === null || value === undefined ? '' : String(value);
}

export default function JobIntentionModal({
  open,
  user,
  completeness,
  onSaved,
  onOpenVersions,
  onClose,
}: JobIntentionModalProps) {
  const t = useMessages();
  const [form] = Form.useForm<IntentionValues>();
  const watched = Form.useWatch([], form) as IntentionValues | undefined;
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const live = watched ?? (user as IntentionValues | null) ?? {};

  const previewItems: PreviewItem[] = [];
  const positions = Array.isArray(live.positions) ? live.positions.filter(Boolean).join(' · ') : '';
  if (positions) previewItems.push({ title: t.resume.intentionRole, subtitle: positions });
  if (live.expected_salary) {
    previewItems.push({
      title: t.resume.intentionSalaryMonth,
      meta: new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(
        live.expected_salary,
      ),
    });
  }
  if (toText(live.city)) {
    previewItems.push({ title: t.resume.intentionCity, subtitle: toText(live.city) });
  }
  if (live.job_status) {
    previewItems.push({
      title: t.resume.intentionStatus,
      subtitle: t.resume.jobStatusLabels[live.job_status] ?? live.job_status,
    });
  }

  async function handleFinish(values: IntentionValues) {
    setSaving(true);
    setError(null);
    try {
      await updateMe(values as UpdateUserInput);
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
    <Modal
      open={open}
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
              <span>{t.resume.pageTitle}</span>
              <span>/</span>
              <span className="truncate text-on-surface">{t.resume.intentionTitle}</span>
            </nav>
          </div>

          <div className="flex items-center gap-grid-3">
            <button
              type="button"
              onClick={onOpenVersions}
              className="inline-flex min-h-10 items-center gap-grid-2 rounded-control bg-dark-tan px-grid-3 py-grid-2 font-mono text-mono-meta text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:bg-primary hover:text-on-primary"
            >
              <span>{t.resume.modules.version_history}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.resume.close}
              className="inline-flex min-h-10 items-center justify-center rounded-control border border-outline bg-surface-raised px-grid-3 py-grid-2 font-label text-label-md text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle"
            >
              {t.resume.close}
            </button>
          </div>
        </div>

        <div className="max-h-[78vh] overflow-y-auto p-card-pad-lg">
          <div className="grid grid-cols-1 items-start gap-card-pad-lg lg:grid-cols-12">
            <div className="flex flex-col gap-card-pad lg:col-span-7">
              <div className="flex flex-wrap items-baseline justify-between gap-grid-3">
                <h2 className="font-page text-page-md text-on-surface">
                  {t.resume.intentionTitle}
                </h2>
                <span className="font-mono text-mono-meta tabular-nums text-text-secondary">
                  {t.resume.jobIntention}
                </span>
              </div>

              <Form
                form={form}
                layout="vertical"
                requiredMark={false}
                initialValues={{
                  positions: user?.positions ?? [],
                  expected_salary: user?.expected_salary ?? null,
                  city: user?.city ?? '',
                  job_status: user?.job_status ?? undefined,
                }}
                onValuesChange={() => setDirty(true)}
                onFinish={handleFinish}
                className="flex flex-col gap-card-pad"
              >
                <div className="flex flex-col gap-card-pad rounded-card border border-outline bg-surface-raised p-card-pad-lg">
                  <Form.Item name="positions" label={t.resume.fields.positions}>
                    <Select
                      mode="tags"
                      tokenSeparators={[',']}
                      placeholder={t.resume.tagsPlaceholder}
                      options={DESIRED_POSITIONS.map((value) => ({ value, label: value }))}
                    />
                  </Form.Item>

                  <div className="grid grid-cols-1 gap-grid-4 sm:grid-cols-2">
                    <Form.Item name="expected_salary" label={t.resume.fields.expectedSalary}>
                      <InputNumber<number>
                        min={0}
                        max={1_000_000_000}
                        step={500_000}
                        className="w-full"
                        formatter={(value) =>
                          value ? `Rp ${String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}` : ''
                        }
                        parser={(value) => Number(String(value ?? '').replace(/[^\d]/g, ''))}
                      />
                    </Form.Item>

                    <Form.Item name="city" label={t.resume.fields.city}>
                      <Input className={bodyFieldClassName} />
                    </Form.Item>
                  </div>

                  <Form.Item name="job_status" label={t.resume.fields.jobStatus}>
                    <Select
                      placeholder={t.resume.intentionNotSet}
                      options={JOB_INTENT_STATUSES.map((value) => ({
                        value,
                        label: t.resume.jobStatusLabels[value] ?? value,
                      }))}
                    />
                  </Form.Item>
                </div>

                {error && <FormError message={error} />}

                <div className="sticky bottom-0 z-10 mt-grid-4 flex flex-wrap items-center justify-between gap-grid-4 rounded-card border border-outline bg-surface-raised p-card-pad">
                  <span className="font-mono text-mono-meta text-text-secondary">
                    {dirty ? t.resume.unsavedStatus : t.resume.savedStatus}
                  </span>
                  <div className="flex items-center gap-grid-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="min-h-10 rounded-control border border-outline bg-surface px-grid-4 py-grid-2 font-label text-label-md text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle"
                    >
                      {t.resume.cancel}
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="min-h-10 rounded-control bg-primary px-card-pad py-grid-2 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saving ? t.resume.saving : t.resume.save}
                    </button>
                  </div>
                </div>
              </Form>
            </div>

            <div className="lg:col-span-5">
              <LiveCvPreview
                user={user}
                completeness={completeness}
                moduleNumber="02"
                moduleTitle={t.resume.intentionTitle}
                items={previewItems}
                overrideMeta={[toText(live.city), toText(live.expected_salary) && 'Rp']
                  .filter(Boolean)
                  .join(' · ')}
              />
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { Form } from 'antd';
import ErrorBanner from '../../components/ErrorBanner';
import FormError from '../../components/FormError';
import { primaryButtonClassName } from '../../components/buttonClassName';
import { ApiError } from '../../services/client';
import { useMessages } from '../../i18n';
import type { FieldDef } from '../../lib/resumePayload';
import { buildPayload } from '../../lib/resumePayload';
import ResumeFields from './ResumeFields';
import SectionShell from './SectionShell';

type Props<T extends object> = {
  title: string;
  filled: boolean;
  fields: FieldDef[];
  load: () => Promise<T>;
  save: (body: Partial<T>) => Promise<unknown>;
  onSaved: () => void;
};

export default function SingletonSection<T extends object>({
  title,
  filled,
  fields,
  load,
  save,
  onSaved,
}: Props<T>) {
  const t = useMessages();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const loadData = useCallback(() => {
    load()
      .then((data) => {
        form.setFieldsValue(data as Record<string, unknown>);
        setError(false);
      })
      .catch((caught: unknown) => {
        if (caught instanceof ApiError && caught.status === 404) {
          setError(false);
          return;
        }
        setError(true);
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

  async function onFinish(values: Record<string, unknown>) {
    setSaving(true);
    setSaveError(null);
    try {
      await save(buildPayload(values, fields) as unknown as Partial<T>);
      onSaved();
    } catch {
      setSaveError(t.state.error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <SectionShell title={title} filled={filled}>
      {error && <ErrorBanner message={t.state.error} onRetry={retry} />}
      {loading ? (
        <p className="font-body text-body-sm text-text-secondary">{t.state.loading}</p>
      ) : (
        <Form form={form} layout="vertical" requiredMark={false} onFinish={onFinish}>
          <ResumeFields fields={fields} />
          {saveError && <FormError message={saveError} />}
          <button type="submit" disabled={saving} className={`${primaryButtonClassName} !w-auto`}>
            {saving ? t.profile.saving : t.profile.save}
          </button>
        </Form>
      )}
    </SectionShell>
  );
}

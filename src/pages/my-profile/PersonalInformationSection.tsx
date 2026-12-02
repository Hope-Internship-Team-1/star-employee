import { useState } from 'react';
import { Form } from 'antd';
import FormError from '../../components/FormError';
import { primaryButtonClassName } from '../../components/buttonClassName';
import { useMessages } from '../../i18n';
import { PERSONAL_FIELDS } from '../../lib/resumeModules';
import { buildPayload } from '../../lib/resumePayload';
import { updateMe } from '../../services/auth';
import { refreshSession } from '../../services/session';
import type { UpdateUserInput, User } from '../../services/types';
import ResumeFields from './ResumeFields';
import SectionShell from './SectionShell';

export default function PersonalInformationSection({
  user,
  filled,
  onSaved,
}: {
  user: User;
  filled: boolean;
  onSaved: () => void;
}) {
  const t = useMessages();
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFinish(values: Record<string, unknown>) {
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
      onSaved();
    } catch {
      setError(t.state.error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <SectionShell title={t.profile.modules.personal_information} filled={filled}>
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        initialValues={user as unknown as Record<string, unknown>}
        onFinish={onFinish}
      >
        <ResumeFields fields={PERSONAL_FIELDS} />
        {error && <FormError message={error} />}
        <button type="submit" disabled={saving} className={`${primaryButtonClassName} !w-auto`}>
          {saving ? t.profile.saving : t.profile.save}
        </button>
      </Form>
    </SectionShell>
  );
}

import { useEffect } from 'react';
import { Form, Modal } from 'antd';
import FormError from '../../components/FormError';
import { useMessages } from '../../i18n';
import type { FieldDef } from '../../lib/resumePayload';
import ResumeFields from './ResumeFields';

type Props = {
  open: boolean;
  title: string;
  fields: FieldDef[];
  initialValues?: Record<string, unknown>;
  submitting: boolean;
  error: string | null;
  onCancel: () => void;
  onSubmit: (values: Record<string, unknown>) => void;
};

export default function EntryFormModal({
  open,
  title,
  fields,
  initialValues,
  submitting,
  error,
  onCancel,
  onSubmit,
}: Props) {
  const t = useMessages();
  const [form] = Form.useForm();

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (initialValues) form.setFieldsValue(initialValues);
  }, [open, initialValues, form]);

  return (
    <Modal
      open={open}
      title={title}
      onCancel={onCancel}
      onOk={() => form.submit()}
      okText={t.profile.save}
      cancelText={t.profile.cancel}
      confirmLoading={submitting}
      destroyOnClose
    >
      <Form form={form} layout="vertical" requiredMark={false} onFinish={onSubmit} preserve={false}>
        <ResumeFields fields={fields} />
        {error && <FormError message={error} />}
      </Form>
    </Modal>
  );
}

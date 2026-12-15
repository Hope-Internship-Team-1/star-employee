import type { ReactElement } from 'react';
import { Form, Input, InputNumber, Select } from 'antd';
import SchoolSelect from '../../components/SchoolSelect';
import { bodyFieldClassName } from '../../components/fieldClassName';
import { useMessages } from '../../i18n';
import type { FieldDef } from '../../lib/resumePayload';
import UploadField from './UploadField';

function optionLabel(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

// Returns the control element itself so Form.Item can inject value/onChange directly.
function controlFor(field: FieldDef, tagsPlaceholder: string): ReactElement {
  switch (field.type) {
    case 'textarea':
      return <Input.TextArea rows={3} className={bodyFieldClassName} />;
    case 'number':
      return <InputNumber min={field.min} max={field.max} className="w-full" />;
    case 'date':
      return <Input type="date" className={bodyFieldClassName} />;
    case 'select':
      return (
        <Select
          options={field.options?.map((option) => ({ value: option, label: optionLabel(option) }))}
        />
      );
    case 'tags':
      return (
        <Select
          mode="tags"
          tokenSeparators={[',']}
          placeholder={tagsPlaceholder}
          options={field.options?.map((option) => ({ value: option, label: option }))}
          filterOption={(input, option) =>
            String(option?.label ?? '')
              .toLowerCase()
              .includes(input.toLowerCase())
          }
        />
      );
    case 'school':
      return <SchoolSelect />;
    case 'upload':
      return <UploadField />;
    case 'url':
      return <Input type="url" className={bodyFieldClassName} />;
    default:
      return <Input className={bodyFieldClassName} />;
  }
}

function isFullWidth(field: FieldDef): boolean {
  return (
    field.type === 'textarea' ||
    field.type === 'upload' ||
    field.type === 'tags' ||
    field.type === 'url'
  );
}

export default function ResumeFields({ fields }: { fields: FieldDef[] }) {
  const t = useMessages();

  return (
    <div className="grid grid-cols-1 gap-x-grid-4 gap-y-grid-4 sm:grid-cols-2">
      {fields.map((field) => (
        <div key={field.name} className={isFullWidth(field) ? 'sm:col-span-2' : undefined}>
          <Form.Item
            name={field.name}
            label={t.resume.fields[field.labelKey] ?? field.labelKey}
            rules={[
              ...(field.required ? [{ required: true, message: t.errors.generic }] : []),
              ...(field.type === 'url'
                ? [{ type: 'url' as const, message: t.errors.generic }]
                : []),
            ]}
          >
            {controlFor(field, t.resume.tagsPlaceholder)}
          </Form.Item>
        </div>
      ))}
    </div>
  );
}

import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { useMessages } from '../../i18n';
import { uploadAttachment } from '../../services/uploads';

const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const MAX_SIZE = 5 * 1024 * 1024;

export default function UploadField({
  value,
  onChange,
}: {
  value?: string;
  onChange?: (value: string) => void;
}) {
  const t = useMessages();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(false);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type) || file.size > MAX_SIZE) {
      setError(true);
      return;
    }

    setUploading(true);
    setError(false);
    try {
      const result = await uploadAttachment(file);
      onChange?.(result.url ?? result.key);
    } catch {
      setError(true);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-grid-2">
      <input
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        onChange={handleFile}
        disabled={uploading}
        className="font-body text-body-sm"
      />
      <span className="font-meta text-meta-sm text-text-muted">{t.profile.uploadHint}</span>
      {uploading && <span className="font-meta text-meta-sm">{t.profile.saving}</span>}
      {error && <span className="font-meta text-meta-sm text-primary">{t.state.error}</span>}
      {value && (
        <span className="font-meta text-meta-sm text-text-secondary">{t.profile.uploadedFile}</span>
      )}
    </div>
  );
}

import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { useMessages } from '../../i18n';
import { uploadAttachment } from '../../services/uploads';

//const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
//const MAX_SIZE = 5 * 1024 * 1024;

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

    /** 
    if (!ALLOWED_TYPES.includes(file.type) || file.size > MAX_SIZE) {
      setError(true);
      return;
    }
      */

    setUploading(true);
    setError(false);
    try {
      console.log('Upload processed');
      const result = await uploadAttachment(file);
      onChange?.(result.url ?? result.key);
    } catch {
      console.log('Upload failed');
      setError(true);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-grid-2 rounded-control border border-dashed border-outline bg-surface p-grid-3">
      <div className="flex flex-wrap items-center gap-grid-3">
        
        
        <label className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-control border border-outline bg-surface-raised px-grid-3 py-grid-2 font-label text-label-md text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle">
          <span>{uploading ? t.profile.saving : t.profile.uploadCta}</span>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleFile}
            disabled={uploading}
            className="sr-only"
          />
        </label>



        {value && (
          <span className="rounded-control bg-dark-tan px-grid-2 py-grid-1 font-mono text-meta-sm text-on-surface">
            {t.profile.uploadedFile}
          </span>
        )}
      </div>
      <span className="font-meta text-meta-sm text-text-secondary">{t.profile.uploadHint}</span>
      {error && <span className="font-meta text-meta-sm text-primary">{t.state.error}</span>}
    </div>
  );
}

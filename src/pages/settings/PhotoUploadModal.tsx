import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import { CloseIcon, StarIcon, UploadIcon, ZoomInIcon, ZoomOutIcon } from '../../components/Icon';
import { useMessages } from '../../i18n';
import { initialsOf } from '../../lib/initials';
import { uploadAttachment } from '../../services/uploads';

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

type UploadPhase = 'crop' | 'uploading' | 'success' | 'too-large' | 'invalid-type' | 'error';

export default function PhotoUploadModal({
  name,
  email,
  currentImage,
  onClose,
  onSaved,
  onRemove,
}: {
  name?: string;
  email?: string;
  currentImage?: string;
  onClose: () => void;
  onSaved: (url: string) => void;
  onRemove: () => void;
}) {
  const t = useMessages();
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [preview, setPreview] = useState<string | null>(currentImage ?? null);
  const [zoom, setZoom] = useState(1);
  const [phase, setPhase] = useState<UploadPhase>('crop');
  const [dragging, setDragging] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  async function handleFile(file: File) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      setPhase('invalid-type');
      return;
    }
    if (file.size > MAX_BYTES) {
      setPhase('too-large');
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    setPhase('uploading');

    try {
      const result = await uploadAttachment(file);
      setUploadedUrl(result.url ?? result.key);
      setPhase('success');
    } catch {
      setPhase('error');
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }

  function onPick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) void handleFile(file);
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  }

  const canSave = phase === 'success' && uploadedUrl !== null;
  const initials = initialsOf(name, email);
  const message =
    phase === 'uploading'
      ? t.settings.photo.uploading
      : phase === 'success'
        ? t.settings.photo.success
        : phase === 'too-large'
          ? t.settings.photo.tooLarge
          : phase === 'invalid-type'
            ? t.settings.photo.invalidType
            : phase === 'error'
              ? t.state.error
              : t.settings.photo.dropHint;
  const messageTone = phase === 'crop' || phase === 'success' ? 'secondary' : 'error';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-deep-ink/60 p-page-edge"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="photo-modal-title"
        tabIndex={-1}
        className="flex w-full max-w-[520px] flex-col gap-card-pad rounded-panel border border-outline bg-surface-raised p-card-pad-lg shadow-xl outline-none"
      >
        <div className="flex items-center justify-between gap-grid-4 border-b border-outline pb-grid-3">
          <div className="flex items-center gap-grid-2">
            <StarIcon size={14} className="shrink-0 text-primary" />
            <h2 id="photo-modal-title" className="font-title text-title-sm text-on-surface">
              {t.settings.photo.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.settings.photo.close}
            className="flex h-8 w-8 items-center justify-center rounded-control text-text-secondary transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle hover:text-on-surface"
          >
            <CloseIcon size={16} />
          </button>
        </div>

        <div className="flex flex-col items-center gap-grid-4 rounded-card bg-deep-ink p-card-pad">
          <div className="relative h-40 w-40 overflow-hidden rounded-full border-2 border-dashed border-dark-tan bg-surface">
            {preview ? (
              <img
                src={preview}
                alt=""
                style={{ transform: `scale(${zoom})` }}
                className="h-full w-full object-cover transition-transform duration-150"
              />
            ) : (
              <span className="flex h-full w-full select-none items-center justify-center font-display text-display-lg text-primary">
                {initials}
              </span>
            )}
          </div>

          <div className="flex w-full max-w-[280px] items-center gap-grid-3">
            <ZoomOutIcon size={16} className="shrink-0 text-deep-ink-muted" />
            <input
              type="range"
              min={1}
              max={2.4}
              step={0.1}
              value={zoom}
              onChange={(event) => setZoom(Number(event.target.value))}
              aria-label={t.settings.photo.zoom}
              className="w-full cursor-pointer accent-primary"
            />
            <ZoomInIcon size={16} className="shrink-0 text-deep-ink-muted" />
            <span className="w-10 shrink-0 text-right font-mono text-meta-sm tabular-nums text-on-deep-ink">
              {zoom.toFixed(1)}×
            </span>
          </div>
        </div>

        <label
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={[
            'flex cursor-pointer items-center justify-between gap-grid-3 rounded-card border border-dashed p-card-pad transition-colors duration-hover-colour ease-hover-colour',
            dragging
              ? 'border-primary bg-primary/5'
              : 'border-outline bg-surface-subtle/60 hover:border-primary hover:bg-primary/5',
          ].join(' ')}
        >
          <div className="flex min-w-0 items-center gap-grid-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-outline bg-surface-raised text-primary">
              <UploadIcon size={16} />
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="font-label text-body-sm font-medium text-on-surface">
                {t.settings.photo.dropTitle}
              </span>
              <span className="font-mono text-meta-sm text-text-secondary">
                {t.settings.photo.dropHint}
              </span>
            </div>
          </div>
          <span className="shrink-0 rounded-control border border-outline bg-surface-raised px-grid-3 py-grid-1 font-label text-body-sm text-on-surface">
            {t.settings.photo.browse}
          </span>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={onPick}
          />
        </label>

        {phase === 'uploading' && (
          <div className="h-2 w-full overflow-hidden rounded-control bg-surface-subtle">
            <div className="h-full w-2/3 animate-pulse rounded-control bg-primary" />
          </div>
        )}

        <p
          role={messageTone === 'error' ? 'alert' : undefined}
          className={[
            'text-center font-mono text-meta-sm',
            messageTone === 'error' ? 'text-primary-hover' : 'text-text-secondary',
          ].join(' ')}
        >
          {message}
        </p>

        <div className="flex items-center justify-between gap-grid-3 border-t border-outline pt-grid-3">
          <button
            type="button"
            onClick={onRemove}
            className="font-label text-body-sm text-text-secondary transition-colors duration-hover-colour ease-hover-colour hover:text-primary-hover"
          >
            {t.settings.photo.remove}
          </button>
          <div className="flex items-center gap-grid-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-control border border-outline px-grid-4 py-grid-2 font-label text-body-sm text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle"
            >
              {t.settings.photo.cancel}
            </button>
            <button
              type="button"
              disabled={!canSave}
              onClick={() => {
                if (uploadedUrl) {
                  onSaved(uploadedUrl);
                  onClose();
                }
              }}
              className="rounded-control bg-primary px-grid-4 py-grid-2 font-label text-body-sm text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {t.settings.photo.save}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

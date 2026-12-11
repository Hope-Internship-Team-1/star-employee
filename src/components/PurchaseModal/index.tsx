import { useEffect, useState } from 'react';
import { Modal } from 'antd';
import { CheckIcon } from '../Icon';
import { AlertCircleIcon } from '../Icons';
import { useMessages } from '../../i18n';
import { purchaseCourse } from '../../services/courses';

type Phase = 'processing' | 'done' | 'error';

export default function PurchaseModal({ slug, onCancel }: { slug: string; onCancel: () => void }) {
  const t = useMessages();
  const [phase, setPhase] = useState<Phase>('processing');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    purchaseCourse(slug)
      .then(() => {
        if (active) setPhase('done');
      })
      .catch(() => {
        if (active) setPhase('error');
      });

    return () => {
      active = false;
    };
  }, [slug, attempt]);

  function retry() {
    setPhase('processing');
    setAttempt((value) => value + 1);
  }

  const closable = phase !== 'processing';

  return (
    <Modal
      open
      onCancel={onCancel}
      footer={null}
      closable={closable}
      maskClosable={closable}
      centered
      width={420}
      title={null}
      styles={{ body: { padding: 0 } }}
    >
      <div className="flex flex-col items-center gap-card-pad px-card-pad-lg py-section-sm text-center">
        {phase === 'processing' && (
          <>
            <span
              aria-hidden="true"
              className="h-12 w-12 animate-spin rounded-full border-2 border-outline border-t-primary"
            />
            <div className="flex flex-col gap-grid-1">
              <h2 role="status" className="font-title text-title-sm text-on-surface">
                {t.classes.purchase.processing}
              </h2>
              <p className="font-body text-body-sm text-text-secondary">
                {t.classes.purchase.processingBody}
              </p>
            </div>
          </>
        )}

        {phase === 'done' && (
          <>
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-terracotta-soft text-primary">
              <CheckIcon size={22} />
            </span>
            <div className="flex flex-col gap-grid-1">
              <h2 className="font-title text-title-sm text-on-surface">
                {t.classes.purchase.successTitle}
              </h2>
              <p className="font-body text-body-sm text-text-secondary">
                {t.classes.purchase.successBody}
              </p>
            </div>
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-control bg-primary px-card-pad py-grid-2 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover"
            >
              {t.classes.purchase.done}
            </button>
          </>
        )}

        {phase === 'error' && (
          <>
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-terracotta-soft text-primary">
              <AlertCircleIcon size={24} />
            </span>
            <div className="flex flex-col gap-grid-1">
              <h2 role="alert" className="font-title text-title-sm text-on-surface">
                {t.classes.purchase.errorTitle}
              </h2>
              <p className="font-body text-body-sm text-text-secondary">
                {t.classes.purchase.errorBody}
              </p>
            </div>
            <div className="flex w-full flex-col gap-grid-2">
              <button
                type="button"
                onClick={retry}
                className="inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-card-pad py-grid-2 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover"
              >
                {t.classes.purchase.retry}
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="inline-flex min-h-11 items-center justify-center rounded-control border border-outline bg-surface-raised px-card-pad py-grid-2 font-label text-label-md text-on-surface hover:bg-surface-subtle"
              >
                {t.classes.purchase.cancel}
              </button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}

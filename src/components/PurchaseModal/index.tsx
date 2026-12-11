import { useEffect, useState } from 'react';
import { Modal } from 'antd';
import { CheckIcon } from '../Icon';
import { useMessages } from '../../i18n';
import { purchaseCourse } from '../../services/courses';

export default function PurchaseModal({ slug, onCancel }: { slug: string; onCancel: () => void }) {
  const t = useMessages();
  const [phase, setPhase] = useState<'processing' | 'done'>('processing');

  useEffect(() => {
    let active = true;
    purchaseCourse(slug).then(() => {
      if (active) setPhase('done');
    });
    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <Modal
      open
      onCancel={onCancel}
      footer={null}
      closable={phase === 'done'}
      maskClosable={phase === 'done'}
      centered
      width={420}
      title={null}
      styles={{ body: { padding: 0 } }}
    >
      <div className="flex flex-col items-center gap-card-pad px-card-pad-lg py-section-sm text-center">
        {phase === 'processing' ? (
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
        ) : (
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
      </div>
    </Modal>
  );
}

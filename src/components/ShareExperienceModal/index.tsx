import { Modal } from 'antd';
import { StarIcon } from '../Icon';
import ShareExperienceForm from '../ShareExperienceForm';
import { useMessages } from '../../i18n';

export interface ReviewTarget {
  company: string;
  companyId?: string;
  position: string;
  reviewKey?: string;
  lockCompany?: boolean;
  lockPosition?: boolean;
}

export default function ShareExperienceModal({
  target,
  onSubmitted,
  onClose,
}: {
  target: ReviewTarget | null;
  onSubmitted?: () => void;
  onClose: () => void;
}) {
  const t = useMessages();

  return (
    <Modal
      open={Boolean(target)}
      onCancel={onClose}
      footer={null}
      closable={false}
      width={680}
      centered
      destroyOnHidden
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
      {target && (
        <div className="flex flex-col">
          <div className="flex items-center justify-between gap-grid-3 border-b border-outline bg-surface px-card-pad-lg py-grid-4">
            <div className="flex items-center gap-grid-3">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-primary text-on-primary">
                <StarIcon size={15} />
              </span>
              <span className="font-mono text-mono-meta text-text-secondary">
                {t.shareExperience.badge}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-10 items-center justify-center rounded-control border border-outline bg-surface-raised px-grid-3 py-grid-2 font-label text-label-md text-on-surface transition-colors duration-hover-colour hover:bg-surface-subtle"
            >
              {t.resume.close}
            </button>
          </div>

          <div className="max-h-[78vh] overflow-y-auto bg-surface-raised p-card-pad-lg">
            <ShareExperienceForm
              key={`${target.reviewKey ?? ''}-${target.companyId ?? ''}-${target.company}-${target.position}`}
              initialCompany={target.company}
              initialCompanyId={target.companyId}
              initialPosition={target.position}
              reviewKey={target.reviewKey}
              lockCompany={target.lockCompany}
              lockPosition={target.lockPosition}
              onCancel={onClose}
              onDone={onClose}
              onSubmitted={onSubmitted}
              doneLabel={t.resume.close}
              inModal
            />
          </div>
        </div>
      )}
    </Modal>
  );
}

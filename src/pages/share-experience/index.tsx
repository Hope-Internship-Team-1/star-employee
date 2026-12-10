import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Container from '../../components/Container';
import { ChevronLeftIcon } from '../../components/Icon';
import ShareExperienceForm from '../../components/ShareExperienceForm';
import { useLocalePath, useMessages } from '../../i18n';

export default function ShareExperiencePage() {
  const t = useMessages();
  const path = useLocalePath();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  return (
    <div className="es-page-enter flex flex-col">
      <div className="border-b border-outline bg-surface">
        <Container className="flex h-16 items-center justify-between gap-grid-4">
          <Link
            to={path('/messages')}
            className="inline-flex min-h-11 items-center gap-grid-2 font-label text-label-md text-text-secondary transition-colors duration-hover-colour hover:text-on-surface"
          >
            <ChevronLeftIcon size={16} />
            <span>{t.shareExperience.backToMessages}</span>
          </Link>
          <span className="font-mono text-mono-meta text-text-secondary">
            {t.shareExperience.badge}
          </span>
        </Container>
      </div>

      <Container className="py-section-md">
        <div className="mx-auto flex max-w-[640px] flex-col gap-card-pad-lg">
          <ShareExperienceForm
            initialCompany={searchParams.get('company') ?? ''}
            initialPosition={searchParams.get('position') ?? ''}
            onDone={() => navigate(path('/messages'))}
          />
        </div>
      </Container>
    </div>
  );
}

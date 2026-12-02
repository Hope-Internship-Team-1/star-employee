import { Fragment } from 'react';
import Container from '../../components/Container';
import CompletenessMeter from '../../components/CompletenessMeter';
import { useResumeStatus } from '../../hooks/useResumeStatus';
import { useSession } from '../../hooks/useSession';
import { useMessages } from '../../i18n';
import {
  CAREER_PLAN_FIELDS,
  LIST_MODULES,
  RESUME_MODULE_ORDER,
  SELF_EVALUATION_FIELDS,
} from '../../lib/resumeModules';
import { careerPlan, selfEvaluation } from '../../services/resume';
import type { ResumeModuleKey } from '../../services/resume';
import ModuleSection from './ModuleSection';
import PersonalInformationSection from './PersonalInformationSection';
import SingletonSection from './SingletonSection';
import VersionHistorySection from './VersionHistorySection';

export default function MyProfilePage() {
  const t = useMessages();
  const session = useSession();
  const { status, reload } = useResumeStatus();

  const filled = new Map(status.modules.map((module) => [module.key, module.status === 'filled']));
  const listByKey = new Map(LIST_MODULES.map((config) => [config.key, config]));

  function renderSection(key: ResumeModuleKey) {
    const isFilled = filled.get(key) ?? false;

    switch (key) {
      case 'personal_information':
        return session ? (
          <PersonalInformationSection user={session} filled={isFilled} onSaved={reload} />
        ) : null;
      case 'self_evaluation':
        return (
          <SingletonSection
            title={t.profile.modules.self_evaluation}
            filled={isFilled}
            fields={SELF_EVALUATION_FIELDS}
            load={() => selfEvaluation.get()}
            save={(body) => selfEvaluation.save(body)}
            onSaved={reload}
          />
        );
      case 'career_plan':
        return (
          <SingletonSection
            title={t.profile.modules.career_plan}
            filled={isFilled}
            fields={CAREER_PLAN_FIELDS}
            load={() => careerPlan.get()}
            save={(body) => careerPlan.save(body)}
            onSaved={reload}
          />
        );
      case 'version_history':
        return <VersionHistorySection filled={isFilled} />;
      default: {
        const config = listByKey.get(key);
        return config ? (
          <ModuleSection config={config} filled={isFilled} onChanged={reload} />
        ) : null;
      }
    }
  }

  return (
    <Container className="flex flex-col gap-section-sm py-section-md">
      <header className="flex flex-col gap-grid-3 border-b border-outline pb-section-sm">
        <h1 className="font-page text-page-md text-on-surface">{t.profile.title}</h1>
        <p className="max-w-2xl font-body text-body-md text-text-secondary">{t.profile.lead}</p>
        <div className="max-w-sm">
          <CompletenessMeter percent={status.completeness} />
        </div>
      </header>

      <div className="flex flex-col gap-card-pad">
        {RESUME_MODULE_ORDER.map((key) => (
          <Fragment key={key}>{renderSection(key)}</Fragment>
        ))}
      </div>
    </Container>
  );
}

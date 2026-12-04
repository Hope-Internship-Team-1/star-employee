import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import Footer from '../../components/Footer';
import Header from '../../components/Header';
import ResumeWelcomeModal from '../../components/ResumeWelcomeModal';
import { PageSkeleton } from '../../components/StateBlock';
import { useSession } from '../../hooks/useSession';
import { useLocalePath } from '../../i18n';

export default function SiteLayout() {
  const session = useSession();
  const path = useLocalePath();

  // Session is the User itself: undefined while checking, null for guests.
  // CHANGE `email` to whichever User field uniquely identifies the user.
  const userKey = session ? String(session.email) : null;

  return (
    <div className="flex min-h-dvh flex-col bg-surface text-ink">
      <Header />
      <main className="flex-1 page-enter">
        <Suspense fallback={<PageSkeleton />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <ResumeWelcomeModal
        userKey={userKey}
        resumeHref={path('/my-profile')}
        jobsHref={path('/jobs')}
      />
    </div>
  );
}

import { createBrowserRouter } from 'react-router-dom';
import SiteLayout from '../layouts/SiteLayout';
import { LocaleProvider } from '../i18n/LocaleProvider';
import ErrorPage from '../pages/error';
import { localeLoader } from './localeLoader';
import {
  ApplyPage,
  CareerClassDetailPage,
  CareerClassLessonPage,
  CareerClassesPage,
  CompaniesPage,
  CompanyPage,
  GrowthPage,
  HomePage,
  InstitutionsPage,
  JobDetailPage,
  JobsPage,
  LegalPage,
  LoginPage,
  MessagesPage,
  MyResumePage,
  PublicProfilePage,
  RegisterCodePage,
  RegisterPage,
  RegisterSetupPage,
  SavedJobsPage,
  SettingsPage,
  ShareExperiencePage,
  SmartMatchingPage,
  WelcomePage,
} from './pages';
import { requireAuth } from './requireAuth';

const router = createBrowserRouter([
  { path: '/', loader: localeLoader },
  {
    path: '/:locale',
    loader: localeLoader,
    element: <LocaleProvider />,
    children: [
      {
        element: <SiteLayout />,
        children: [
          {
            errorElement: <ErrorPage />,
            children: [
              { index: true, element: <HomePage /> },
              { path: 'jobs', element: <JobsPage /> },
              { path: 'companies', element: <CompaniesPage /> },
              { path: 'institutions', element: <InstitutionsPage /> },
              { path: 'career-classes', element: <CareerClassesPage /> },
              { path: 'career-classes/:slug', element: <CareerClassDetailPage /> },
              {
                path: 'career-classes/:slug/:chapterNumber',
                element: <CareerClassLessonPage />,
              },
              { path: 'about', element: <LegalPage page="about" /> },
              { path: 'terms', element: <LegalPage page="terms" /> },
              { path: 'privacy', element: <LegalPage page="privacy" /> },
              { path: 'faq', element: <LegalPage page="faq" /> },
              { path: 'help', element: <LegalPage page="help" /> },
              { path: 'partners', element: <LegalPage page="partners" /> },
              {
                loader: requireAuth,
                children: [
                  { path: 'my-resume', element: <MyResumePage /> },
                  { path: 'saved-jobs', element: <SavedJobsPage /> },
                  { path: 'smart-matching', element: <SmartMatchingPage /> },
                  { path: 'growth', element: <GrowthPage /> },
                  { path: 'messages', element: <MessagesPage /> },
                  { path: 'share-experience', element: <ShareExperiencePage /> },
                  { path: 'settings', element: <SettingsPage /> },
                  { path: 'jobs/:jobId', element: <JobDetailPage /> },
                  { path: 'apply/:jobToken', element: <ApplyPage /> },
                  { path: 'companies/:companyId', element: <CompanyPage /> },
                ],
              },
              { path: 'u/:handle', element: <PublicProfilePage /> },
              { path: '*', element: <ErrorPage /> },
            ],
          },
        ],
      },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'register/code', element: <RegisterCodePage /> },
      { path: 'register/setup', element: <RegisterSetupPage /> },
      {
        loader: requireAuth,
        children: [{ path: 'welcome', element: <WelcomePage /> }],
      },
    ],
  },
]);

export default router;

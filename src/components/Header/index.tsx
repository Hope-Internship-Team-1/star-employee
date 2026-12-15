import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import Brand from '../Brand';
import Container from '../Container';
import {
  BookOpenIcon,
  BriefcaseIcon,
  BuildingIcon,
  ChevronDownIcon,
  FileTextIcon,
  HomeIcon,
  MessageSquareIcon,
} from '../Icon';
import { StarIcon } from '../Icons';
import LocaleSwitch from '../LocaleSwitch';
import { useLocalePath, useMessages } from '../../i18n';
import { useSession } from '../../hooks/useSession';
import { logout } from '../../services/auth';

function initialsOf(name?: string, email?: string): string {
  const source = (name || email || '').trim();
  if (!source) return 'ES';
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

const menuItemClass =
  'flex w-full items-center rounded-control px-grid-3 py-grid-2 text-left font-body text-body-md text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary';

export default function Header() {
  const t = useMessages();
  const path = useLocalePath();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const session = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavPath, setMobileNavPath] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const mobileNavRef = useRef<HTMLDivElement>(null);
  const mobileNavOpen = mobileNavPath === pathname;

  useEffect(() => {
    if (!menuOpen) return;

    function onPointerDown(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMenuOpen(false);
    }

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!mobileNavOpen) return;

    function onPointerDown(event: MouseEvent) {
      if (!mobileNavRef.current?.contains(event.target as Node)) setMobileNavPath(null);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMobileNavPath(null);
    }

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileNavOpen]);

  async function onLogout() {
    setMenuOpen(false);
    setMobileNavPath(null);
    await logout();
    navigate(path(), { replace: true });
  }

  const links = [
    { to: path(), label: t.nav.home, end: true, icon: HomeIcon },
    { to: path('/jobs'), label: t.nav.jobs, icon: BriefcaseIcon },
    { to: path('/companies'), label: t.nav.companies, icon: BuildingIcon },
    { to: path('/career-classes'), label: t.nav.classes, icon: BookOpenIcon },
    { to: path('/messages'), label: t.nav.messages, icon: MessageSquareIcon },
    { to: path('/my-resume'), label: t.nav.resume, icon: FileTextIcon },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-outline bg-surface">
      <Container className="flex h-[72px] items-center justify-between gap-grid-4 lg:h-24 lg:gap-card-pad-lg">
        <div className="hidden lg:inline-flex">
          <Brand compact />
        </div>

        <div ref={mobileNavRef} className="relative lg:hidden">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setMobileNavPath((current) => (current === pathname ? null : pathname));
            }}
            aria-expanded={mobileNavOpen}
            aria-controls="mobile-nav"
            aria-label={mobileNavOpen ? t.nav.closeMenu : t.nav.openMenu}
            className="group inline-flex items-center gap-grid-3 rounded-control text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="flex flex-col items-center gap-0.5 pt-1">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-primary text-on-primary transition-colors duration-hover-colour ease-hover-colour group-hover:bg-primary-hover">
                <StarIcon size={18} />
              </span>
              <ChevronDownIcon
                size={12}
                strokeWidth={2}
                className={`transition-transform duration-hover-colour ease-hover-colour ${
                  mobileNavOpen
                    ? 'rotate-180 text-primary'
                    : 'text-text-secondary group-hover:text-on-surface'
                }`}
              />
            </span>
            <span className="hidden whitespace-nowrap font-title text-title-md text-on-surface sm:inline">
              {t.brand.name}
            </span>
          </button>

          {mobileNavOpen && (
            <nav
              id="mobile-nav"
              aria-label="Primary"
              className="page-enter absolute left-0 top-[calc(100%+10px)] z-40 w-60 rounded-card border border-outline bg-surface-raised p-grid-2 shadow-[0_12px_32px_-8px_rgba(36,33,29,0.14)]"
            >
              <div className="mb-grid-1 border-b border-outline px-grid-3 pb-grid-2 pt-grid-1 font-mono text-meta-sm text-text-muted sm:hidden">
                {t.brand.name}
              </div>
              <div className="flex flex-col gap-0.5">
                {links.map((link) => {
                  const Icon = link.icon;
                  return (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      end={link.end}
                      onClick={() => setMobileNavPath(null)}
                      className={({ isActive }) =>
                        [
                          'flex w-full items-center gap-grid-3 rounded-control px-grid-3 py-2.5 text-label-md transition-colors duration-hover-colour ease-hover-colour focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                          isActive
                            ? 'bg-terracotta-soft/75 font-label text-primary'
                            : 'font-body text-on-surface hover:bg-surface-subtle',
                        ].join(' ')
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            size={16}
                            className={isActive ? 'text-primary' : 'text-text-secondary'}
                          />
                          <span>{link.label}</span>
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </nav>
          )}
        </div>

        <nav aria-label="Primary" className="hidden items-center gap-section-sm lg:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                [
                  'whitespace-nowrap py-grid-1 transition-colors duration-hover-colour ease-hover-colour',
                  isActive
                    ? 'border-b-2 border-primary font-lead text-lead-title text-primary'
                    : 'font-body text-body-md text-text-secondary hover:text-on-surface',
                ].join(' ')
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-grid-4 lg:gap-card-pad-lg">
          <LocaleSwitch />
          {session === null && (
            <Link
              to={path('/login')}
              className="whitespace-nowrap rounded-control bg-dark-tan px-grid-4 py-grid-2 font-label text-label-md text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:bg-primary hover:text-on-primary"
            >
              {t.nav.login}
            </Link>
          )}
          {session && (
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setMobileNavPath(null);
                  setMenuOpen((open) => !open);
                }}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label={t.nav.profile}
                className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-outline bg-surface-raised transition-colors duration-hover-colour ease-hover-colour hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {session.image ? (
                  <img
                    src={session.image}
                    alt={session.name || session.email}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="font-title text-title-sm text-primary">
                    {initialsOf(session.name, session.email)}
                  </span>
                )}
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  aria-label={t.nav.profile}
                  className="absolute right-0 top-[calc(100%+12px)] z-40 flex w-56 flex-col gap-grid-1 rounded-card border border-outline bg-surface-raised p-grid-2 shadow-lg"
                >
                  <Link
                    role="menuitem"
                    to={session.handle ? path(`/u/${session.handle}`) : path('/settings')}
                    onClick={() => setMenuOpen(false)}
                    className={menuItemClass}
                  >
                    {t.nav.profile}
                  </Link>
                  <Link
                    role="menuitem"
                    to={path('/saved-jobs')}
                    onClick={() => setMenuOpen(false)}
                    className={menuItemClass}
                  >
                    {t.nav.savedJobs}
                  </Link>
                  <Link
                    role="menuitem"
                    to={path('/settings')}
                    onClick={() => setMenuOpen(false)}
                    className={menuItemClass}
                  >
                    {t.nav.settings}
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={onLogout}
                    className={menuItemClass}
                  >
                    {t.nav.logout}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </Container>
    </header>
  );
}

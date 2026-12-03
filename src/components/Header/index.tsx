import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import Brand from '../Brand';
import Container from '../Container';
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
  const navigate = useNavigate();
  const session = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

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

  async function onLogout() {
    setMenuOpen(false);
    await logout();
    navigate(path(), { replace: true });
  }

  const links = [
    { to: path(), label: t.nav.home, end: true },
    { to: path('/jobs'), label: t.nav.jobs },
    { to: path('/companies'), label: t.nav.companies },
    { to: path('/career-classes'), label: t.nav.classes },
    { to: path('/messages'), label: t.nav.messages },
    { to: path('/my-profile'), label: t.nav.profile },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-outline bg-surface">
      <Container className="flex h-24 items-center justify-between gap-card-pad-lg">
        <Brand compact />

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

        <div className="flex items-center gap-card-pad-lg">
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
                onClick={() => setMenuOpen((open) => !open)}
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
                    to={path('/my-profile')}
                    onClick={() => setMenuOpen(false)}
                    className={menuItemClass}
                  >
                    {t.nav.profile}
                  </Link>
                  <Link
                    role="menuitem"
                    to={path('/my-profile/settings')}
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

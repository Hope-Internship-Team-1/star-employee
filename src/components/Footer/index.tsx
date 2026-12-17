import { Link } from 'react-router-dom';
import Container from '../Container';
import { useLocalePath, useMessages } from '../../i18n';

export default function Footer() {
  const t = useMessages();
  const path = useLocalePath();

  const columns = [
    {
      title: t.footer.platform,
      links: [
        { to: path('/jobs'), label: t.nav.jobs },
        { to: path('/companies'), label: t.nav.companies },
        { to: path('/institutions'), label: t.footer.institutions },
        { to: path('/career-classes'), label: t.nav.classes },
      ],
    },
    {
      title: t.footer.company,
      links: [
        { to: path('/about'), label: t.footer.about },
        { to: path('/partners'), label: t.footer.partners },
        { to: path('/terms'), label: t.footer.terms },
      ],
    },
    {
      title: t.footer.resources,
      links: [
        { to: path('/faq'), label: t.footer.faq },
        { to: path('/help'), label: t.footer.help },
        { to: path('/privacy'), label: t.footer.privacy },
      ],
    },
  ];

  return (
    <footer className="mt-section-lg overflow-hidden bg-primary text-on-primary">
      <Container className="flex flex-col gap-section-md pb-section-md pt-section-lg">
        <div aria-hidden="true" className="pointer-events-none select-none overflow-hidden">
          <div className="whitespace-nowrap pb-[0.2em] pt-[0.1em] font-display text-[clamp(2rem,11.4vw,10rem)] font-semibold leading-[0.95] tracking-[-0.03em] text-on-primary">
            {t.brand.name}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-section-md lg:grid-cols-12">
          <p className="max-w-2xl text-justify font-body text-lead-md text-on-primary lg:col-span-6">
            {t.footer.tagline}
          </p>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-card-pad-lg sm:grid-cols-3 lg:col-span-6"
          >
            {columns.map((column) => (
              <div key={column.title} className="flex flex-col gap-grid-3">
                <h2 className="border-b border-on-primary/30 pb-grid-2 font-label text-meta-sm font-semibold uppercase tracking-[0.14em] text-on-primary">
                  {column.title}
                </h2>
                {column.links.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="font-body text-body-md text-on-primary underline-offset-4 hover:underline"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
        </div>
      </Container>
    </footer>
  );
}

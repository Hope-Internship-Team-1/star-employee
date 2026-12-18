import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CompanyCard from '../../components/CompanyCard';
import Container from '../../components/Container';
import { ArrowRightIcon, ChevronDownIcon } from '../../components/Icon';
import { ErrorPanel } from '../../components/StateBlock';
import { useLocalePath, useMessages } from '../../i18n';
import { listCompanies, peekCompanies } from '../../services/jobs';
import type { Company } from '../../services/types';

export type LegalPageKey = 'about' | 'terms' | 'privacy' | 'help' | 'faq' | 'partners';

export default function LegalPage({ page }: { page: LegalPageKey }) {
  const t = useMessages();
  const path = useLocalePath();

  const [companies, setCompanies] = useState<Company[] | null>(() => peekCompanies() ?? null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (page !== 'partners') return;
    let active = true;

    listCompanies()
      .then((items) => {
        if (!active) return;
        setCompanies(items);
        setError(false);
      })
      .catch(() => {
        if (active) setError(true);
      });

    return () => {
      active = false;
    };
  }, [page, attempt]);

  const doc = page === 'faq' || page === 'partners' ? null : t.legal[page];
  const title = doc ? doc.title : page === 'faq' ? t.legal.faq.title : t.legal.partners.title;
  const intro = doc ? doc.intro : page === 'faq' ? t.legal.faq.intro : t.legal.partners.intro;

  return (
    <div className="es-page-enter flex flex-col">
      <Container className="py-section-sm sm:py-section-md">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-section-sm">
          <header className="flex flex-col gap-grid-3 border-b border-outline pb-card-pad">
            <h1 className="font-page text-page-lg-mobile text-on-surface sm:text-page-md">
              {title}
            </h1>
            <p className="font-lead text-lead-md text-text-secondary">{intro}</p>
          </header>

          {doc && (
            <div className="flex flex-col gap-section-sm">
              {doc.sections.map((section) => (
                <section key={section.id} id={section.id} className="flex flex-col gap-grid-2">
                  <h2 className="font-title text-title-sm text-on-surface">{section.heading}</h2>
                  {section.paragraphs.map((paragraph, index) => (
                    <p key={index} className="font-body text-body-md leading-7 text-text-secondary">
                      {paragraph}
                    </p>
                  ))}
                </section>
              ))}
            </div>
          )}

          {page === 'faq' && (
            <div className="divide-y divide-outline border-y border-outline">
              {t.legal.faq.items.map((item, index) => (
                <details key={item.q} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-grid-4 py-card-pad font-body text-body-md font-medium text-on-surface [&::-webkit-details-marker]:hidden">
                    <span className="flex items-baseline gap-grid-3">
                      <span className="shrink-0 font-mono text-mono-meta tabular-nums text-text-muted">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span>{item.q}</span>
                    </span>
                    <span className="shrink-0 text-primary transition-transform duration-hover-colour group-open:rotate-180">
                      <ChevronDownIcon size={16} />
                    </span>
                  </summary>
                  <p className="pb-card-pad pl-[26px] font-body text-body-sm leading-6 text-text-secondary">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          )}

          {page === 'partners' &&
            (error ? (
              <ErrorPanel
                onRetry={() => {
                  setError(false);
                  setAttempt((n) => n + 1);
                }}
              />
            ) : !companies ? (
              <div aria-busy="true" className="grid grid-cols-1 gap-grid-4 sm:grid-cols-2">
                {[0, 1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-40 animate-pulse rounded-card border border-outline bg-surface-raised"
                  />
                ))}
              </div>
            ) : companies.length === 0 ? (
              <p className="font-body text-body-md text-text-secondary">{t.legal.partners.empty}</p>
            ) : (
              <div className="grid grid-cols-1 gap-grid-4 sm:grid-cols-2">
                {companies.map((company) => (
                  <CompanyCard key={company.id} company={company} />
                ))}
              </div>
            ))}

          <footer className="flex flex-wrap items-center gap-card-pad border-t border-outline pt-card-pad">
            {page !== 'faq' && (
              <Link
                to={path('/faq')}
                className="inline-flex min-h-10 items-center gap-grid-2 font-label text-label-md text-primary-hover underline-offset-4 hover:underline"
              >
                <span>{t.legal.readFaq}</span>
                <ArrowRightIcon size={14} />
              </Link>
            )}
            {page !== 'help' && (
              <Link
                to={path('/help')}
                className="inline-flex min-h-10 items-center gap-grid-2 font-label text-label-md text-text-secondary underline-offset-4 transition-colors duration-hover-colour hover:text-on-surface hover:underline"
              >
                <span>{t.legal.contactHelp}</span>
                <ArrowRightIcon size={14} />
              </Link>
            )}
          </footer>
        </div>
      </Container>
    </div>
  );
}

import { useState } from 'react';
import type { CompanySummary } from '../../services/types';

type CompanyLogoSize = 'sm' | 'md' | 'lg';

const SIZE_CLASSES: Record<CompanyLogoSize, { img: string; fallback: string }> = {
  sm: {
    img: 'h-10 w-10',
    fallback: 'h-10 w-10 font-title text-title-sm',
  },
  md: {
    img: 'h-12 w-12',
    fallback: 'h-12 w-12 font-display text-title-md',
  },
  lg: {
    img: 'h-16 w-16',
    fallback: 'h-16 w-16 font-title text-title-md',
  },
};

export default function CompanyLogo({
  company,
  size = 'sm',
}: {
  company: Pick<CompanySummary, 'initials' | 'logoUrl'>;
  size?: CompanyLogoSize;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const styles = SIZE_CLASSES[size];

  if (company.logoUrl && failedUrl !== company.logoUrl) {
    return (
      <img
        src={company.logoUrl}
        alt=""
        loading="lazy"
        onError={() => setFailedUrl(company.logoUrl)}
        className={`${styles.img} shrink-0 rounded-control object-contain`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-control bg-primary text-on-primary ${styles.fallback}`}
    >
      {company.initials}
    </span>
  );
}

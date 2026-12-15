import { useState } from 'react';
import { institutionInitials } from '../../services/institutions';

type InstitutionLogoSize = 'xs' | 'sm' | 'md' | 'lg';

const SIZE_CLASSES: Record<InstitutionLogoSize, { img: string; fallback: string }> = {
  xs: {
    img: 'h-5 w-5 rounded',
    fallback: 'h-5 w-5 rounded font-mono text-[10px] leading-none',
  },
  sm: {
    img: 'h-10 w-10 rounded-control',
    fallback: 'h-10 w-10 rounded-control font-title text-title-sm',
  },
  md: {
    img: 'h-12 w-12 rounded-control',
    fallback: 'h-12 w-12 rounded-control font-display text-title-md',
  },
  lg: {
    img: 'h-16 w-16 rounded-control',
    fallback: 'h-16 w-16 rounded-control font-title text-title-md',
  },
};

export default function InstitutionLogo({
  institution,
  size = 'sm',
}: {
  institution: { name: string; short_name?: string; logo_url?: string };
  size?: InstitutionLogoSize;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const styles = SIZE_CLASSES[size];
  const logoUrl = institution.logo_url;

  if (logoUrl && failedUrl !== logoUrl) {
    return (
      <img
        src={logoUrl}
        alt=""
        loading="lazy"
        onError={() => setFailedUrl(logoUrl)}
        className={`${styles.img} shrink-0 object-contain`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center bg-primary text-on-primary ${styles.fallback}`}
    >
      {institutionInitials(institution)}
    </span>
  );
}

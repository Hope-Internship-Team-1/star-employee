import { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowRightIcon } from '../Icon';
import { useMessages } from '../../i18n';
import {
  hasCoordinates,
  peekGoogleMapsAccess,
  probeGoogleMaps,
  resolveMapEmbed,
} from '../../lib/mapEmbed';

const LeafletMap = lazy(() => import('./LeafletMap'));

interface CompanyMapProps {
  latitude?: number | null;
  longitude?: number | null;
  label?: string;
  title: string;
  className?: string;
}

export default function CompanyMap({
  latitude,
  longitude,
  label,
  title,
  className,
}: CompanyMapProps) {
  const t = useMessages();
  const coords = { latitude, longitude };
  const validCoords = hasCoordinates(coords);

  const [canAccessGoogle, setCanAccessGoogle] = useState<boolean | null>(() =>
    validCoords ? peekGoogleMapsAccess() : null,
  );

  useEffect(() => {
    if (!validCoords || canAccessGoogle !== null) return;
    let active = true;

    probeGoogleMaps().then((reachable) => {
      if (active) setCanAccessGoogle(reachable);
    });

    return () => {
      active = false;
    };
  }, [validCoords, canAccessGoogle]);

  if (!hasCoordinates(coords)) return null;

  const resolved = resolveMapEmbed(coords, canAccessGoogle, {
    label: label ?? title,
  });
  const wrapperClass = className
    ? `flex flex-col gap-grid-2 ${className}`
    : 'flex flex-col gap-grid-2';

  const skeleton = (
    <div
      aria-busy="true"
      className="h-60 w-full animate-pulse overflow-hidden rounded-control border border-outline bg-surface-subtle"
    />
  );

  if (!resolved) {
    return <div className={wrapperClass}>{skeleton}</div>;
  }

  return (
    <div className={wrapperClass}>
      <div className="h-60 w-full overflow-hidden rounded-control border border-outline bg-surface-subtle">
        {resolved.provider === 'gmaps' && resolved.embedUrl ? (
          <iframe
            src={resolved.embedUrl}
            title={title}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-60 w-full border-0"
          />
        ) : (
          <Suspense fallback={skeleton}>
            <LeafletMap
              latitude={coords.latitude}
              longitude={coords.longitude}
              label={label}
              title={title}
            />
          </Suspense>
        )}
      </div>
      <a
        href={resolved.externalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-grid-1 self-start font-label text-meta-sm text-primary transition-colors duration-hover-colour ease-hover-colour hover:text-primary-hover"
      >
        <span>{t.jobDetail.openMap}</span>
        <ArrowRightIcon size={12} className="shrink-0" />
      </a>
    </div>
  );
}

const GOOGLE_MAPS_PROBE_URL = 'https://maps.google.com/favicon.ico';
const DEFAULT_PROBE_TIMEOUT_MS = 2500;
const DEFAULT_ZOOM = 15;

let cachedAccess: boolean | null = null;
let inflightProbe: Promise<boolean> | null = null;

export function peekGoogleMapsAccess(): boolean | null {
  return cachedAccess;
}

export function probeGoogleMaps(timeoutMs = DEFAULT_PROBE_TIMEOUT_MS): Promise<boolean> {
  if (cachedAccess !== null) return Promise.resolve(cachedAccess);
  if (inflightProbe) return inflightProbe;

  // Direct reachability check handles mainland China blocks and VPN users alike.
  inflightProbe = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      await fetch(GOOGLE_MAPS_PROBE_URL, {
        mode: 'no-cors',
        cache: 'no-store',
        signal: controller.signal,
      });
      cachedAccess = true;
      return true;
    } catch {
      cachedAccess = false;
      return false;
    } finally {
      clearTimeout(timer);
      inflightProbe = null;
    }
  })();

  return inflightProbe;
}

export function resetGoogleMapsProbe(): void {
  cachedAccess = null;
  inflightProbe = null;
}

export type MapProvider = 'gmaps' | 'leaflet';

export interface Coordinates {
  latitude?: number | null;
  longitude?: number | null;
}

export interface MapEmbedOptions {
  zoom?: number;
  label?: string;
}

export interface ResolvedMapEmbed {
  provider: MapProvider;
  embedUrl: string | null;
  externalUrl: string;
}

export function hasCoordinates(
  coords: Coordinates,
): coords is { latitude: number; longitude: number } {
  return (
    typeof coords.latitude === 'number' &&
    typeof coords.longitude === 'number' &&
    Number.isFinite(coords.latitude) &&
    Number.isFinite(coords.longitude)
  );
}

export function buildGoogleMapsEmbedUrl(
  latitude: number,
  longitude: number,
  zoom = DEFAULT_ZOOM,
): string {
  return `https://maps.google.com/maps?q=${latitude},${longitude}&z=${zoom}&output=embed`;
}

export function buildGoogleMapsExternalUrl(
  latitude: number,
  longitude: number,
  zoom = DEFAULT_ZOOM,
): string {
  return `https://maps.google.com/maps?q=${latitude},${longitude}&z=${zoom}`;
}

export function buildBingMapsExternalUrl(
  latitude: number,
  longitude: number,
  { label, zoom = DEFAULT_ZOOM }: MapEmbedOptions = {},
): string {
  const url = new URL('https://cn.bing.com/maps');
  url.searchParams.set('cp', `${latitude}~${longitude}`);
  url.searchParams.set('lvl', String(zoom));
  const suffix = label?.trim() ? `_${label.trim()}` : '';
  url.searchParams.set('sp', `point.${latitude}_${longitude}${suffix}`);
  return url.toString();
}

export function resolveMapEmbed(
  coords: Coordinates,
  canAccessGoogleMaps: boolean | null,
  options: MapEmbedOptions = {},
): ResolvedMapEmbed | null {
  if (!hasCoordinates(coords) || canAccessGoogleMaps === null) return null;

  const { latitude, longitude } = coords;
  if (canAccessGoogleMaps) {
    return {
      provider: 'gmaps',
      embedUrl: buildGoogleMapsEmbedUrl(latitude, longitude, options.zoom),
      externalUrl: buildGoogleMapsExternalUrl(latitude, longitude, options.zoom),
    };
  }

  return {
    provider: 'leaflet',
    embedUrl: null,
    externalUrl: buildBingMapsExternalUrl(latitude, longitude, options),
  };
}

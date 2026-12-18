import { afterEach, describe, expect, test, vi } from 'vitest';
import {
  buildBingMapsExternalUrl,
  buildGoogleMapsEmbedUrl,
  buildGoogleMapsExternalUrl,
  hasCoordinates,
  peekGoogleMapsAccess,
  probeGoogleMaps,
  resetGoogleMapsProbe,
  resolveMapEmbed,
} from '../lib/mapEmbed';

const LAT = -7.237887;
const LNG = 112.743396;

afterEach(() => {
  resetGoogleMapsProbe();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('hasCoordinates', () => {
  test('accepts finite numbers including zero', () => {
    expect(hasCoordinates({ latitude: LAT, longitude: LNG })).toBe(true);
    expect(hasCoordinates({ latitude: 0, longitude: 0 })).toBe(true);
  });

  test('rejects missing, null, or non-finite values', () => {
    expect(hasCoordinates({})).toBe(false);
    expect(hasCoordinates({ latitude: LAT, longitude: null })).toBe(false);
    expect(hasCoordinates({ latitude: Number.NaN, longitude: LNG })).toBe(false);
  });
});

describe('URL builders', () => {
  test('builds Google Maps embed and external URLs from coordinates', () => {
    expect(buildGoogleMapsEmbedUrl(LAT, LNG)).toBe(
      `https://maps.google.com/maps?q=${LAT},${LNG}&z=15&output=embed`,
    );
    expect(buildGoogleMapsExternalUrl(LAT, LNG)).toBe(
      `https://maps.google.com/maps?q=${LAT},${LNG}&z=15`,
    );
  });

  test('builds full Bing Maps external URL with labeled pushpin', () => {
    const url = new URL(buildBingMapsExternalUrl(LAT, LNG, { label: 'Angkasa Pura' }));
    expect(url.origin).toBe('https://cn.bing.com');
    expect(url.pathname).toBe('/maps');
    expect(url.searchParams.get('cp')).toBe(`${LAT}~${LNG}`);
    expect(url.searchParams.get('sp')).toBe(`point.${LAT}_${LNG}_Angkasa Pura`);
  });
});

describe('resolveMapEmbed', () => {
  test('returns null when coordinates are missing or probe is pending', () => {
    expect(resolveMapEmbed({}, true)).toBeNull();
    expect(resolveMapEmbed({ latitude: LAT, longitude: LNG }, null)).toBeNull();
  });

  test('picks Google Maps when reachable and Leaflet fallback when blocked', () => {
    const gmaps = resolveMapEmbed({ latitude: LAT, longitude: LNG }, true, { label: 'BCA' });
    expect(gmaps?.provider).toBe('gmaps');
    expect(gmaps?.embedUrl).toContain('maps.google.com/maps');
    expect(gmaps?.externalUrl).not.toContain('output=embed');

    const fallback = resolveMapEmbed({ latitude: LAT, longitude: LNG }, false, { label: 'BCA' });
    expect(fallback?.provider).toBe('leaflet');
    expect(fallback?.embedUrl).toBeNull();
    expect(fallback?.externalUrl).toContain('cn.bing.com/maps?');
  });
});

describe('probeGoogleMaps', () => {
  test('returns true and caches result when fetch succeeds', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response());

    expect(peekGoogleMapsAccess()).toBeNull();
    await expect(probeGoogleMaps()).resolves.toBe(true);
    expect(peekGoogleMapsAccess()).toBe(true);

    await expect(probeGoogleMaps()).resolves.toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  test('returns false when fetch rejects (blocked network)', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(probeGoogleMaps()).resolves.toBe(false);
    expect(peekGoogleMapsAccess()).toBe(false);
  });

  test('returns false when probe times out', async () => {
    vi.useFakeTimers();
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      (_input, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'));
          });
        }),
    );

    const pending = probeGoogleMaps(2000);
    await vi.advanceTimersByTimeAsync(2000);

    await expect(pending).resolves.toBe(false);
    expect(peekGoogleMapsAccess()).toBe(false);
  });

  test('deduplicates concurrent probe calls', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response());

    const [first, second] = await Promise.all([probeGoogleMaps(), probeGoogleMaps()]);
    expect(first).toBe(true);
    expect(second).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

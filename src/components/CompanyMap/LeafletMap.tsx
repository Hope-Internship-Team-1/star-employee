import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// ArcGIS World Street Map uses WGS-84, has full Indonesia street detail, and works in mainland China.
const TILE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}';
const TILE_ATTRIBUTION = 'Tiles &copy; Esri';
const DEFAULT_ZOOM = 15;

const PIN_ICON = L.divIcon({
  className: '',
  iconSize: [28, 34],
  iconAnchor: [14, 34],
  popupAnchor: [0, -34],
  html: `<svg width="28" height="34" viewBox="0 0 24 30" aria-hidden="true" class="drop-shadow">
    <path d="M12 1C6.48 1 2 5.48 2 11c0 7.25 10 17.5 10 17.5S22 18.25 22 11c0-5.52-4.48-10-10-10Z" class="fill-primary stroke-surface-raised" stroke-width="1.75" />
    <circle cx="12" cy="11" r="3.5" class="fill-surface-raised" />
  </svg>`,
});

interface LeafletMapProps {
  latitude: number;
  longitude: number;
  label?: string;
  title: string;
}

export default function LeafletMap({ latitude, longitude, label, title }: LeafletMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const map = L.map(node, {
      center: [latitude, longitude],
      zoom: DEFAULT_ZOOM,
    });

    L.tileLayer(TILE_URL, {
      attribution: TILE_ATTRIBUTION,
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker([latitude, longitude], { icon: PIN_ICON }).addTo(map);
    if (label?.trim()) {
      const text = document.createElement('span');
      text.textContent = label.trim();
      marker.bindPopup(text);
    }

    return () => {
      map.remove();
    };
  }, [latitude, longitude, label]);

  return (
    <div ref={containerRef} role="region" aria-label={title} className="relative z-0 h-60 w-full" />
  );
}

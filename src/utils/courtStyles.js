import L from 'leaflet';

export const SURFACE_CONFIG = {
  tartan: {
    color: '#ea580c',
    label: 'Tartan / poliuretan',
  },
  asphalt: {
    color: '#334155',
    label: 'Asfalt',
  },
  concrete: {
    color: '#0d9488',
    label: 'Beton / kostka',
  },
  wood: {
    color: '#b45309',
    label: 'Drewno / parkiet',
  },
  other: {
    color: '#7c3aed',
    label: 'Inna',
  },
  unknown: {
    color: '#3b82f6',
    label: 'Brak danych',
  },
};

export const PRIMARY_SURFACES = [
  'tartan',
  'asphalt',
  'concrete',
  'other',
  'unknown',
];

export const LIT_LABELS = {
  yes: 'Tak',
  no: 'Nie',
  unknown: 'Brak danych',
};

export const ACCESS_LABELS = {
  public: 'Ogólnodostępne',
  restricted: 'Ograniczony dostęp',
  unknown: 'Brak danych',
};

const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char]);
}

export function getSurfaceKey(surface) {
  return Object.prototype.hasOwnProperty.call(SURFACE_CONFIG, surface)
    ? surface
    : 'unknown';
}

export function formatSurface(surface) {
  return SURFACE_CONFIG[getSurfaceKey(surface)].label;
}

export function formatLit(lit) {
  return LIT_LABELS[lit] ?? LIT_LABELS.unknown;
}

export function formatAccess(access) {
  return ACCESS_LABELS[access] ?? ACCESS_LABELS.unknown;
}

const markerIconCache = new Map();

export function createCourtMarkerIcon(properties = {}) {
  const surfaceKey = getSurfaceKey(properties.surface);
  const isLit = properties.lit === 'yes';
  const cacheKey = `${surfaceKey}:${isLit ? 'lit' : 'unlit'}`;

  const cached = markerIconCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const litClass = isLit ? ' court-marker--lit' : '';
  const icon = L.divIcon({
    className: 'court-marker-wrapper',
    html: `<span class="court-marker-dot court-marker--${surfaceKey}${litClass}"></span>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -10],
    tooltipAnchor: [0, -10],
  });

  markerIconCache.set(cacheKey, icon);
  return icon;
}

export function createClusterIcon(cluster) {
  const count = cluster.getChildCount();
  let tierClass = 'court-cluster--small';
  let size = 36;

  if (count >= 100) {
    tierClass = 'court-cluster--large';
    size = count >= 1000 ? 50 : 46;
  } else if (count >= 20) {
    tierClass = 'court-cluster--medium';
    size = 41;
  }

  const label = count.toLocaleString('pl-PL');

  return L.divIcon({
    html: `<div class="court-cluster-inner"><span>${escapeHtml(label)}</span></div>`,
    className: `court-cluster ${tierClass}`,
    iconSize: [size, size],
  });
}

export function buildCourtTooltipText(properties = {}) {
  const title = properties.name ? properties.name.trim() : '';
  const safeTitle = escapeHtml(title || 'Boisko do koszykówki');
  const safeSurface = escapeHtml(formatSurface(properties.surface));
  return `${safeTitle} — ${safeSurface}`;
}

export function buildCourtPopupHtml(properties = {}, lat, lng) {
  const rawName = typeof properties.name === 'string' ? properties.name.trim() : '';
  const rawCity = typeof properties.city === 'string' ? properties.city.trim() : '';

  const safeTitle = escapeHtml(rawName || 'Boisko do koszykówki');
  const safeCity = rawCity ? escapeHtml(rawCity) : '';

  const surfaceKey = getSurfaceKey(properties.surface);
  const surfaceMeta = SURFACE_CONFIG[surfaceKey];
  const safeSurfaceLabel = escapeHtml(surfaceMeta.label);
  const safeLitLabel = escapeHtml(formatLit(properties.lit));
  const safeAccessLabel = escapeHtml(formatAccess(properties.access));
  const safeTypeLabel = properties.multiSport ? 'Wielofunkcyjne' : 'Koszykówka';

  const hasHoops =
    properties.hoops !== null &&
    properties.hoops !== undefined &&
    Number.isInteger(properties.hoops);

  const safeLat = Number(lat).toFixed(5);
  const safeLng = Number(lng).toFixed(5);
  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${safeLat},${safeLng}`;

  const rawId = typeof properties.id === 'string' ? properties.id.trim() : '';
  const isValidOsmId = /^(node|way|relation)\/\d+$/.test(rawId);
  const osmUrl = isValidOsmId
    ? `https://www.openstreetmap.org/${rawId}`
    : `https://www.openstreetmap.org/#map=18/${safeLat}/${safeLng}`;

  return `
    <div class="court-popup-card">
      <div class="court-popup-header">
        <h3 class="court-popup-title">${safeTitle}</h3>
        ${safeCity ? `<p class="court-popup-city">${safeCity}</p>` : ''}
      </div>
      <dl class="court-popup-attrs">
        <div class="court-popup-row">
          <dt>Nawierzchnia</dt>
          <dd>
            <span class="court-popup-swatch" style="background-color: ${surfaceMeta.color};"></span>
            ${safeSurfaceLabel}
          </dd>
        </div>
        <div class="court-popup-row">
          <dt>Oświetlenie</dt>
          <dd>${safeLitLabel}</dd>
        </div>
        <div class="court-popup-row">
          <dt>Dostępność</dt>
          <dd>${safeAccessLabel}</dd>
        </div>
        <div class="court-popup-row">
          <dt>Typ</dt>
          <dd>${safeTypeLabel}</dd>
        </div>
        ${
          hasHoops
            ? `<div class="court-popup-row">
          <dt>Liczba koszy</dt>
          <dd>${escapeHtml(properties.hoops)}</dd>
        </div>`
            : ''
        }
      </dl>
      <div class="court-popup-actions">
        <a
          class="court-popup-btn court-popup-btn--primary"
          href="${escapeHtml(googleMapsUrl)}"
          target="_blank"
          rel="noopener noreferrer"
        >Nawiguj w Google Maps</a>
        <a
          class="court-popup-btn court-popup-btn--secondary"
          href="${escapeHtml(osmUrl)}"
          target="_blank"
          rel="noopener noreferrer"
        >Zobacz w OSM</a>
      </div>
    </div>
  `;
}

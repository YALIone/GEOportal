import { PRIMARY_SURFACES } from './courtStyles.js';

export const DEFAULT_FILTERS = Object.freeze({
  query: '',
  surfaces: Object.freeze([...PRIMARY_SURFACES]),
  onlyLit: false,
  onlyPublic: false,
  courtType: 'all',
});

export function createDefaultFilters() {
  return {
    query: '',
    surfaces: [...PRIMARY_SURFACES],
    onlyLit: false,
    onlyPublic: false,
    courtType: 'all',
  };
}

export function hasActiveFilters(filters) {
  if (!filters) return false;

  if ((filters.query ?? '').trim() !== '') return true;
  if (filters.onlyLit) return true;
  if (filters.onlyPublic) return true;
  if (filters.courtType && filters.courtType !== 'all') return true;

  const selected = new Set(filters.surfaces ?? []);
  if (selected.size !== PRIMARY_SURFACES.length) return true;

  return PRIMARY_SURFACES.some((surfaceKey) => !selected.has(surfaceKey));
}

export function filterCourts(courts, filters) {
  if (!Array.isArray(courts) || courts.length === 0) {
    return [];
  }

  if (!filters || !hasActiveFilters(filters)) {
    return courts;
  }

  const allowedSurfaces = new Set(filters.surfaces ?? []);
  if (allowedSurfaces.size === 0) {
    return [];
  }

  const normalizedQuery = (filters.query ?? '').trim().toLowerCase();

  return courts.filter((feature) => {
    const props = feature?.properties ?? {};
    const surfaceKey = PRIMARY_SURFACES.includes(props.surface)
      ? props.surface
      : 'other';

    if (!allowedSurfaces.has(surfaceKey)) {
      return false;
    }

    if (filters.onlyLit && props.lit !== 'yes') {
      return false;
    }

    if (filters.onlyPublic && props.access !== 'public') {
      return false;
    }

    if (filters.courtType === 'dedicated' && props.multiSport === true) {
      return false;
    }

    if (filters.courtType === 'multisport' && props.multiSport !== true) {
      return false;
    }

    if (normalizedQuery) {
      const nameMatch =
        typeof props.name === 'string' &&
        props.name.toLowerCase().includes(normalizedQuery);
      const cityMatch =
        typeof props.city === 'string' &&
        props.city.toLowerCase().includes(normalizedQuery);

      if (!nameMatch && !cityMatch) {
        return false;
      }
    }

    return true;
  });
}

export function countCourtsBySurface(courts) {
  const counts = {
    tartan: 0,
    asphalt: 0,
    concrete: 0,
    other: 0,
    unknown: 0,
  };

  if (!Array.isArray(courts)) {
    return counts;
  }

  for (const feature of courts) {
    const rawSurface = feature?.properties?.surface;
    const key = PRIMARY_SURFACES.includes(rawSurface) ? rawSurface : 'other';
    counts[key] += 1;
  }

  return counts;
}

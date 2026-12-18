import { describe, expect, it } from 'vitest';
import {
  countCourtsBySurface,
  createDefaultFilters,
  DEFAULT_FILTERS,
  filterCourts,
  hasActiveFilters,
} from '../filterCourts.js';

const SAMPLE_COURTS = [
  {
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [21.01223, 52.22968] },
    properties: {
      id: 'way/1',
      name: 'Boisko Orlik Mokotów',
      city: 'Warszawa',
      surface: 'tartan',
      lit: 'yes',
      access: 'public',
      multiSport: true,
      hoops: 2,
    },
  },
  {
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [19.94498, 50.06465] },
    properties: {
      id: 'way/2',
      name: 'Boisko SP nr 5',
      city: 'Kraków',
      surface: 'asphalt',
      lit: 'no',
      access: 'restricted',
      multiSport: false,
      hoops: 4,
    },
  },
  {
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [18.64664, 54.35203] },
    properties: {
      id: 'node/3',
      name: 'Streetball Arena',
      city: 'Gdańsk',
      surface: 'concrete',
      lit: 'yes',
      access: 'public',
      multiSport: false,
      hoops: 2,
    },
  },
  {
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [16.92517, 52.40637] },
    properties: {
      id: 'way/4',
      name: null,
      city: 'Poznań',
      surface: 'other',
      lit: 'unknown',
      access: 'public',
      multiSport: true,
      hoops: null,
    },
  },
  {
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [17.03854, 51.10788] },
    properties: {
      id: 'way/5',
      name: null,
      city: null,
      surface: 'unknown',
      lit: 'unknown',
      access: 'unknown',
      multiSport: false,
      hoops: null,
    },
  },
];

describe('hasActiveFilters', () => {
  it('returns false for default or null filters', () => {
    expect(hasActiveFilters(DEFAULT_FILTERS)).toBe(false);
    expect(hasActiveFilters(createDefaultFilters())).toBe(false);
    expect(hasActiveFilters(null)).toBe(false);
    expect(
      hasActiveFilters({ ...createDefaultFilters(), query: '   ' }),
    ).toBe(false);
  });

  it('returns true when any filter condition is active', () => {
    expect(
      hasActiveFilters({ ...createDefaultFilters(), query: 'orlik' }),
    ).toBe(true);
    expect(
      hasActiveFilters({ ...createDefaultFilters(), onlyLit: true }),
    ).toBe(true);
    expect(
      hasActiveFilters({ ...createDefaultFilters(), onlyPublic: true }),
    ).toBe(true);
    expect(
      hasActiveFilters({
        ...createDefaultFilters(),
        surfaces: ['tartan', 'asphalt'],
      }),
    ).toBe(true);
  });
});

describe('filterCourts', () => {
  it('returns empty array for empty or invalid court lists', () => {
    expect(filterCourts([], createDefaultFilters())).toEqual([]);
    expect(filterCourts(null, createDefaultFilters())).toEqual([]);
  });

  it('returns all courts when default filters are applied', () => {
    const result = filterCourts(SAMPLE_COURTS, createDefaultFilters());
    expect(result).toHaveLength(SAMPLE_COURTS.length);
  });

  it('matches case-insensitively on court name and city including Polish characters', () => {
    const byName = filterCourts(SAMPLE_COURTS, {
      ...createDefaultFilters(),
      query: '  MOKOTÓW ',
    });
    expect(byName.map((f) => f.properties.id)).toEqual(['way/1']);

    const byCity = filterCourts(SAMPLE_COURTS, {
      ...createDefaultFilters(),
      query: 'kraków',
    });
    expect(byCity.map((f) => f.properties.id)).toEqual(['way/2']);
  });

  it('filters by multiple selected surface types and returns empty when none selected', () => {
    const tartanOrAsphalt = filterCourts(SAMPLE_COURTS, {
      ...createDefaultFilters(),
      surfaces: ['tartan', 'asphalt'],
    });
    expect(tartanOrAsphalt.map((f) => f.properties.id)).toEqual([
      'way/1',
      'way/2',
    ]);

    const noneSelected = filterCourts(SAMPLE_COURTS, {
      ...createDefaultFilters(),
      surfaces: [],
    });
    expect(noneSelected).toEqual([]);
  });

  it('filters by onlyLit and onlyPublic toggles', () => {
    const litOnly = filterCourts(SAMPLE_COURTS, {
      ...createDefaultFilters(),
      onlyLit: true,
    });
    expect(litOnly.map((f) => f.properties.id)).toEqual(['way/1', 'node/3']);

    const publicOnly = filterCourts(SAMPLE_COURTS, {
      ...createDefaultFilters(),
      onlyPublic: true,
    });
    expect(publicOnly.map((f) => f.properties.id)).toEqual([
      'way/1',
      'node/3',
      'way/4',
    ]);
  });

  it('applies combined filters and handles zero-match cases', () => {
    const combined = filterCourts(SAMPLE_COURTS, {
      query: 'gdańsk',
      surfaces: ['tartan', 'concrete'],
      onlyLit: true,
      onlyPublic: true,
    });
    expect(combined.map((f) => f.properties.id)).toEqual(['node/3']);

    const noMatch = filterCourts(SAMPLE_COURTS, {
      query: 'kraków',
      surfaces: ['asphalt'],
      onlyLit: true,
      onlyPublic: true,
    });
    expect(noMatch).toEqual([]);
  });
});

describe('countCourtsBySurface', () => {
  it('tallies all five primary surface categories accurately', () => {
    expect(countCourtsBySurface(SAMPLE_COURTS)).toEqual({
      tartan: 1,
      asphalt: 1,
      concrete: 1,
      other: 1,
      unknown: 1,
    });
  });

  it('returns zeroed counts for invalid inputs', () => {
    expect(countCourtsBySurface(null)).toEqual({
      tartan: 0,
      asphalt: 0,
      concrete: 0,
      other: 0,
      unknown: 0,
    });
  });
});

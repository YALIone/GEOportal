import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATASET_PATH = path.resolve(
  __dirname,
  '../../../public/data/courts.geojson',
);

const VALID_SURFACES = new Set([
  'tartan',
  'asphalt',
  'concrete',
  'wood',
  'other',
  'unknown',
]);
const VALID_LIT = new Set(['yes', 'no', 'unknown']);
const VALID_ACCESS = new Set(['public', 'restricted', 'unknown']);
const OSM_ID_PATTERN = /^(node|way|relation)\/\d+$/;

describe('public/data/courts.geojson integrity', () => {
  it('is a non-empty valid GeoJSON FeatureCollection with normalized Poland court features', async () => {
    const raw = await readFile(DATASET_PATH, 'utf8');
    const geojson = JSON.parse(raw);

    expect(geojson.type).toBe('FeatureCollection');
    expect(Array.isArray(geojson.features)).toBe(true);
    expect(geojson.features.length).toBeGreaterThan(1000);

    const seenIds = new Set();

    for (const feature of geojson.features) {
      expect(feature.type).toBe('Feature');
      expect(feature.geometry?.type).toBe('Point');
      expect(Array.isArray(feature.geometry?.coordinates)).toBe(true);
      expect(feature.geometry.coordinates).toHaveLength(2);

      const [lon, lat] = feature.geometry.coordinates;
      expect(Number.isFinite(lon)).toBe(true);
      expect(Number.isFinite(lat)).toBe(true);
      expect(lat).toBeGreaterThanOrEqual(48.9);
      expect(lat).toBeLessThanOrEqual(55.0);
      expect(lon).toBeGreaterThanOrEqual(14.0);
      expect(lon).toBeLessThanOrEqual(24.3);

      const props = feature.properties;
      expect(props).toBeTruthy();
      expect(OSM_ID_PATTERN.test(props.id)).toBe(true);
      expect(seenIds.has(props.id)).toBe(false);
      seenIds.add(props.id);

      expect(VALID_SURFACES.has(props.surface)).toBe(true);
      expect(VALID_LIT.has(props.lit)).toBe(true);
      expect(VALID_ACCESS.has(props.access)).toBe(true);
      expect(typeof props.multiSport).toBe('boolean');
      expect(props.name === null || typeof props.name === 'string').toBe(true);
      expect(props.city === null || typeof props.city === 'string').toBe(true);
      expect(
        props.hoops === null ||
          (Number.isInteger(props.hoops) && props.hoops >= 0),
      ).toBe(true);
    }
  });
});

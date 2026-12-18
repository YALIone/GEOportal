import { mkdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUTPUT_PATH = path.resolve(__dirname, '../public/data/courts.geojson');

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];

const POLAND_BBOX = {
  minLat: 48.9,
  maxLat: 55.0,
  minLon: 14.0,
  maxLon: 24.3,
};

// All 16 Polish voivodeships (admin_level=4) used as fallback if a country-wide query fails
const VOIVODESHIPS = [
  'PL-02',
  'PL-04',
  'PL-06',
  'PL-08',
  'PL-10',
  'PL-12',
  'PL-14',
  'PL-16',
  'PL-18',
  'PL-20',
  'PL-22',
  'PL-24',
  'PL-26',
  'PL-28',
  'PL-30',
  'PL-32',
];

const USER_AGENT =
  'BoiskaKoszykowkaPolska-Geoportal/0.1 (OSM geoportal static build script)';
const REQUEST_TIMEOUT_MS = 195_000;
const VOIVODESHIP_DELAY_MS = 1_800;
const LOCAL_NETWORK_ERROR_CODES = new Set(['ENOTFOUND', 'EACCES', 'EPERM']);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildPolandQuery() {
  return [
    '[out:json][timeout:180];',
    'area["ISO3166-1"="PL"]["admin_level"="2"]->.searchArea;',
    'nwr["leisure"="pitch"]["sport"~"basketball"](area.searchArea);',
    'out tags center;',
  ].join('\n');
}

function buildVoivodeshipQuery(isoCode) {
  return [
    '[out:json][timeout:180];',
    `area["ISO3166-2"="${isoCode}"]["admin_level"="4"]->.searchArea;`,
    'nwr["leisure"="pitch"]["sport"~"basketball"](area.searchArea);',
    'out tags center;',
  ].join('\n');
}

function isLocalNetworkBlock(err) {
  const code = err?.cause?.code ?? err?.code;
  return typeof code === 'string' && LOCAL_NETWORK_ERROR_CODES.has(code);
}

async function fetchFromEndpoint(endpoint, query, { expectNonEmpty = false } = {}) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      Accept: 'application/json',
      'User-Agent': USER_AGENT,
    },
    body: `data=${encodeURIComponent(query)}`,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText}`);
  }

  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    const snippet = text.slice(0, 140).replace(/\s+/g, ' ').trim();
    throw new Error(`Non-JSON response from Overpass: "${snippet}"`);
  }

  if (
    typeof data.remark === 'string' &&
    /error|timed out|out of memory/i.test(data.remark)
  ) {
    throw new Error(`Overpass runtime remark: ${data.remark}`);
  }

  if (!Array.isArray(data.elements)) {
    throw new Error('Overpass JSON response is missing an elements array');
  }

  if (expectNonEmpty && data.elements.length === 0) {
    throw new Error('Overpass returned 0 elements for country-wide query');
  }

  return data.elements;
}

async function queryOverpass(query, label, { expectNonEmpty = false } = {}) {
  const maxRounds = 2;
  let lastError = null;

  for (let round = 1; round <= maxRounds; round += 1) {
    let localNetworkBlocksInRound = 0;

    for (const endpoint of OVERPASS_ENDPOINTS) {
      const attemptIndex = (round - 1) * OVERPASS_ENDPOINTS.length + 1;
      console.log(`[${label}] Querying ${endpoint} (round ${round}/${maxRounds})...`);

      try {
        const elements = await fetchFromEndpoint(endpoint, query, {
          expectNonEmpty,
        });
        console.log(
          `[${label}] Success from ${endpoint}: ${elements.length} elements.`,
        );
        return elements;
      } catch (err) {
        lastError = err;
        const causeCode = err?.cause?.code ? ` (${err.cause.code})` : '';
        console.warn(
          `[${label}] Failed on ${endpoint}: ${err.message}${causeCode}`,
        );

        if (isLocalNetworkBlock(err)) {
          localNetworkBlocksInRound += 1;
        } else {
          const backoffMs = 2000 * attemptIndex;
          console.log(`[${label}] Waiting ${backoffMs}ms before next attempt...`);
          await sleep(backoffMs);
        }
      }
    }

    if (localNetworkBlocksInRound === OVERPASS_ENDPOINTS.length) {
      const netErr = new Error(
        'Local network access is unavailable (DNS/socket blocked on all mirrors)',
      );
      netErr.isLocalNetworkBlock = true;
      throw netErr;
    }
  }

  throw lastError ?? new Error(`All Overpass mirrors failed for ${label}`);
}

async function fetchAllElements() {
  try {
    return await queryOverpass(buildPolandQuery(), 'Poland (country-wide)', {
      expectNonEmpty: true,
    });
  } catch (err) {
    if (err?.isLocalNetworkBlock) {
      throw err;
    }

    console.warn(
      `Country-wide query failed across all mirrors (${err.message}). Falling back to 16 Polish voivodeships (admin_level=4)...`,
    );

    const allElements = [];
    for (let i = 0; i < VOIVODESHIPS.length; i += 1) {
      const code = VOIVODESHIPS[i];
      const elements = await queryOverpass(
        buildVoivodeshipQuery(code),
        `Voivodeship ${code} (${i + 1}/${VOIVODESHIPS.length})`,
      );
      allElements.push(...elements);

      if (i < VOIVODESHIPS.length - 1) {
        await sleep(VOIVODESHIP_DELAY_MS);
      }
    }
    return allElements;
  }
}

function round5(value) {
  return Math.round(value * 1e5) / 1e5;
}

function normalizeSurface(raw) {
  if (typeof raw !== 'string') return 'unknown';
  const trimmed = raw.trim();
  if (!trimmed) return 'unknown';

  const primary = trimmed.toLowerCase().split(';')[0].trim();
  if (!primary) return 'unknown';

  if (
    ['tartan', 'rubber', 'polyurethane', 'acrylic'].includes(primary) ||
    /tartan|rubber|polyurethane|acrylic/.test(primary)
  ) {
    return 'tartan';
  }

  if (primary === 'asphalt' || primary.startsWith('asphalt:')) {
    return 'asphalt';
  }

  if (
    ['concrete', 'paving_stones', 'cement'].includes(primary) ||
    primary.startsWith('concrete:') ||
    primary.startsWith('paving_stones:')
  ) {
    return 'concrete';
  }

  if (['wood', 'parquet'].includes(primary)) {
    return 'wood';
  }

  return 'other';
}

function normalizeLit(raw) {
  if (typeof raw !== 'string') return 'unknown';
  const value = raw.trim().toLowerCase();
  if (value === 'yes' || value === '24/7') return 'yes';
  if (value === 'no') return 'no';
  return 'unknown';
}

function normalizeAccess(raw) {
  if (typeof raw !== 'string') return 'public';
  const value = raw.trim().toLowerCase();
  if (!value || ['yes', 'public', 'permissive'].includes(value)) {
    return 'public';
  }
  if (['private', 'customers', 'no', 'students', 'members'].includes(value)) {
    return 'restricted';
  }
  return 'unknown';
}

function parseHoops(raw) {
  if (raw === undefined || raw === null) return null;
  const str = String(raw).trim();
  if (!/^\d+$/.test(str)) return null;
  const parsed = Number.parseInt(str, 10);
  return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : null;
}

function transformElements(elements) {
  const seenIds = new Set();
  const features = [];
  let skippedInvalidCoords = 0;
  let skippedOutOfBounds = 0;
  let skippedDuplicates = 0;

  for (const el of elements) {
    if (!el || !el.type || el.id === undefined || el.id === null) {
      skippedInvalidCoords += 1;
      continue;
    }

    const lon = typeof el.lon === 'number' ? el.lon : el.center?.lon;
    const lat = typeof el.lat === 'number' ? el.lat : el.center?.lat;

    if (!Number.isFinite(lon) || !Number.isFinite(lat)) {
      skippedInvalidCoords += 1;
      continue;
    }

    if (
      lat < POLAND_BBOX.minLat ||
      lat > POLAND_BBOX.maxLat ||
      lon < POLAND_BBOX.minLon ||
      lon > POLAND_BBOX.maxLon
    ) {
      skippedOutOfBounds += 1;
      continue;
    }

    const featureId = `${el.type}/${el.id}`;
    if (seenIds.has(featureId)) {
      skippedDuplicates += 1;
      continue;
    }
    seenIds.add(featureId);

    const tags = el.tags ?? {};
    const name = typeof tags.name === 'string' ? tags.name.trim() || null : null;
    const city =
      typeof tags['addr:city'] === 'string'
        ? tags['addr:city'].trim() || null
        : null;

    features.push({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [round5(lon), round5(lat)],
      },
      properties: {
        id: featureId,
        name,
        city,
        surface: normalizeSurface(tags.surface),
        lit: normalizeLit(tags.lit),
        access: normalizeAccess(tags.access),
        multiSport: typeof tags.sport === 'string' && tags.sport.includes(';'),
        hoops: parseHoops(tags.hoops),
      },
    });
  }

  features.sort((a, b) => a.properties.id.localeCompare(b.properties.id));

  return {
    featureCollection: {
      type: 'FeatureCollection',
      features,
    },
    stats: {
      rawCount: elements.length,
      skippedInvalidCoords,
      skippedOutOfBounds,
      skippedDuplicates,
    },
  };
}

function summarizeDataset(features) {
  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLon = Infinity;
  let maxLon = -Infinity;

  const surfaceCounts = {
    tartan: 0,
    asphalt: 0,
    concrete: 0,
    wood: 0,
    other: 0,
    unknown: 0,
  };
  const litCounts = { yes: 0, no: 0, unknown: 0 };
  const accessCounts = { public: 0, restricted: 0, unknown: 0 };
  let multiSportCount = 0;

  for (const feature of features) {
    const [lon, lat] = feature.geometry.coordinates;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
    if (lon < minLon) minLon = lon;
    if (lon > maxLon) maxLon = lon;

    const { surface, lit, access, multiSport } = feature.properties;
    surfaceCounts[surface] = (surfaceCounts[surface] ?? 0) + 1;
    litCounts[lit] = (litCounts[lit] ?? 0) + 1;
    accessCounts[access] = (accessCounts[access] ?? 0) + 1;
    if (multiSport) multiSportCount += 1;
  }

  return {
    bounds: { minLat, maxLat, minLon, maxLon },
    surfaceCounts,
    litCounts,
    accessCounts,
    multiSportCount,
  };
}

async function main() {
  console.log('Fetching basketball courts in Poland from OpenStreetMap Overpass API...');
  const rawElements = await fetchAllElements();

  const { featureCollection, stats } = transformElements(rawElements);
  const { features } = featureCollection;

  if (features.length === 0) {
    throw new Error('No valid basketball court features remained after cleaning.');
  }

  await mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, JSON.stringify(featureCollection), 'utf8');

  const fileStat = await stat(OUTPUT_PATH);
  const fileSizeMb = (fileStat.size / (1024 * 1024)).toFixed(2);
  const summary = summarizeDataset(features);

  console.log('\n=== Basketball Courts GeoJSON Summary ===');
  console.log(`Output file:        ${OUTPUT_PATH}`);
  console.log(`Raw OSM elements:   ${stats.rawCount}`);
  console.log(`Skipped (invalid):  ${stats.skippedInvalidCoords}`);
  console.log(`Skipped (outside):  ${stats.skippedOutOfBounds}`);
  console.log(`Skipped (dups):     ${stats.skippedDuplicates}`);
  console.log(`Total features:     ${features.length}`);
  console.log(`File size:          ${fileStat.size} bytes (${fileSizeMb} MB)`);
  console.log(
    `Coordinate bounds:  lat [${summary.bounds.minLat}, ${summary.bounds.maxLat}], lon [${summary.bounds.minLon}, ${summary.bounds.maxLon}]`,
  );
  console.log(`Multi-sport courts: ${summary.multiSportCount}`);
  console.log('Surface breakdown:', summary.surfaceCounts);
  console.log('Lit breakdown:    ', summary.litCounts);
  console.log('Access breakdown: ', summary.accessCounts);
}

main().catch((err) => {
  console.error(`\nFailed to fetch basketball courts: ${err.message}`);
  process.exitCode = 1;
});

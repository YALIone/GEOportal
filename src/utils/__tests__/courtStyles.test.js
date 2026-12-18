import { describe, expect, it } from 'vitest';
import {
  buildCourtPopupHtml,
  buildCourtTooltipText,
  createClusterIcon,
  createCourtMarkerIcon,
  escapeHtml,
  formatAccess,
  formatLit,
  formatSurface,
} from '../courtStyles.js';

describe('escapeHtml', () => {
  it('escapes HTML tags, quotes, and ampersands against XSS', () => {
    const payload = `<script>alert("xss" & 'test')</script>`;
    const escaped = escapeHtml(payload);

    expect(escaped).toBe(
      '&lt;script&gt;alert(&quot;xss&quot; &amp; &#39;test&#39;)&lt;/script&gt;',
    );
    expect(escaped).not.toContain('<script>');
  });

  it('handles null, undefined, and numbers safely', () => {
    expect(escapeHtml(null)).toBe('');
    expect(escapeHtml(undefined)).toBe('');
    expect(escapeHtml(42)).toBe('42');
  });
});

describe('localized court attribute formatters', () => {
  it('formats surface labels in Polish and English with unknown fallback', () => {
    expect(formatSurface('tartan', 'pl')).toBe('Tartan / poliuretan');
    expect(formatSurface('tartan', 'en')).toBe('Tartan / polyurethane');
    expect(formatSurface('concrete', 'pl')).toBe('Beton / kostka');
    expect(formatSurface('concrete', 'en')).toBe('Concrete / paving');
    expect(formatSurface('nonexistent', 'en')).toBe('Unknown');
  });

  it('formats lighting and access labels in Polish and English', () => {
    expect(formatLit('yes', 'pl')).toBe('Tak');
    expect(formatLit('yes', 'en')).toBe('Yes');
    expect(formatLit('no', 'pl')).toBe('Nie');
    expect(formatLit('no', 'en')).toBe('No');

    expect(formatAccess('public', 'pl')).toBe('Ogólnodostępne');
    expect(formatAccess('public', 'en')).toBe('Public');
    expect(formatAccess('restricted', 'pl')).toBe('Ograniczony dostęp');
    expect(formatAccess('restricted', 'en')).toBe('Restricted access');
  });
});

describe('buildCourtTooltipText and buildCourtPopupHtml', () => {
  it('builds localized tooltips with fallback title and XSS escaping', () => {
    expect(
      buildCourtTooltipText({ name: null, surface: 'asphalt' }, 'pl'),
    ).toBe('Boisko do koszykówki — Asfalt');

    expect(
      buildCourtTooltipText({ name: '   ', surface: 'asphalt' }, 'en'),
    ).toBe('Basketball court — Asphalt');

    const maliciousTooltip = buildCourtTooltipText(
      { name: '<img src=x onerror=alert(1)>', surface: 'tartan' },
      'en',
    );
    expect(maliciousTooltip).not.toContain('<img');
    expect(maliciousTooltip).toContain('&lt;img src=x onerror=alert(1)&gt;');
  });

  it('builds localized popup HTML with safe links, attributes, and conditional hoops', () => {
    const props = {
      id: 'way/123456',
      name: 'Orlik "Mokotów" <1>',
      city: 'Warszawa & okolice',
      surface: 'tartan',
      lit: 'yes',
      access: 'public',
      multiSport: true,
      hoops: 2,
    };

    const plHtml = buildCourtPopupHtml(props, 52.229681, 21.012228, 'pl');
    expect(plHtml).toContain('Orlik &quot;Mokotów&quot; &lt;1&gt;');
    expect(plHtml).toContain('Warszawa &amp; okolice');
    expect(plHtml).toContain('Nawierzchnia');
    expect(plHtml).toContain('Tartan / poliuretan');
    expect(plHtml).toContain('Wielofunkcyjne');
    expect(plHtml).toContain('Liczba koszy');
    expect(plHtml).toContain('Nawiguj w Google Maps');
    expect(plHtml).toContain('Zobacz w OSM');
    expect(plHtml).toContain(
      'https://www.google.com/maps/dir/?api=1&amp;destination=52.22968,21.01223',
    );
    expect(plHtml).toContain('https://www.openstreetmap.org/way/123456');
    expect(plHtml).toContain('target="_blank"');
    expect(plHtml).toContain('rel="noopener noreferrer"');

    const enHtml = buildCourtPopupHtml(
      { ...props, multiSport: false, hoops: null, id: 'javascript:alert(1)' },
      52.22968,
      21.01223,
      'en',
    );
    expect(enHtml).toContain('Surface');
    expect(enHtml).toContain('Tartan / polyurethane');
    expect(enHtml).toContain('Basketball');
    expect(enHtml).not.toContain('Hoops');
    expect(enHtml).toContain('Directions in Google Maps');
    expect(enHtml).toContain('View on OSM');
    expect(enHtml).not.toContain('javascript:');
    expect(enHtml).toContain(
      'https://www.openstreetmap.org/#map=18/52.22968/21.01223',
    );
  });
});

describe('marker and cluster icons', () => {
  it('reuses cached marker icons and marks lit courts', () => {
    const litIconA = createCourtMarkerIcon({ surface: 'tartan', lit: 'yes' });
    const litIconB = createCourtMarkerIcon({ surface: 'tartan', lit: 'yes' });
    const unlitIcon = createCourtMarkerIcon({ surface: 'tartan', lit: 'no' });

    expect(litIconA).toBe(litIconB);
    expect(litIconA.options.html).toContain('court-marker--tartan');
    expect(litIconA.options.html).toContain('court-marker--lit');
    expect(unlitIcon.options.html).not.toContain('court-marker--lit');
  });

  it('assigns cluster tiers and locale-formatted counts', () => {
    const small = createClusterIcon({ getChildCount: () => 12 }, 'pl');
    const medium = createClusterIcon({ getChildCount: () => 45 }, 'pl');
    const large = createClusterIcon({ getChildCount: () => 1250 }, 'en');

    expect(small.options.className).toContain('court-cluster--small');
    expect(medium.options.className).toContain('court-cluster--medium');
    expect(large.options.className).toContain('court-cluster--large');
    expect(large.options.html).toContain('1,250');
  });
});

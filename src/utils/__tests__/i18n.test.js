import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_LANG,
  formatNumber,
  getInitialLang,
  getTranslations,
  normalizeLang,
  persistLang,
  TRANSLATIONS,
} from '../i18n.js';

function collectKeyPaths(obj, prefix = '') {
  const paths = [];
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      paths.push(...collectKeyPaths(value, fullKey));
    } else {
      paths.push(fullKey);
    }
  }
  return paths.sort();
}

function getValueByPath(obj, path) {
  return path.split('.').reduce((acc, part) => acc?.[part], obj);
}

describe('i18n dictionary parity and integrity', () => {
  it('has identical key parity between pl and en dictionaries', () => {
    const plKeys = collectKeyPaths(TRANSLATIONS.pl);
    const enKeys = collectKeyPaths(TRANSLATIONS.en);

    expect(plKeys).toEqual(enKeys);
    expect(plKeys.length).toBeGreaterThan(30);
  });

  it('has non-empty strings for every translation key in both locales', () => {
    for (const lang of ['pl', 'en']) {
      const keys = collectKeyPaths(TRANSLATIONS[lang]);
      for (const key of keys) {
        const value = getValueByPath(TRANSLATIONS[lang], key);
        expect(typeof value, `${lang}.${key} must be a string`).toBe('string');
        expect(value.trim().length, `${lang}.${key} must not be empty`).toBeGreaterThan(0);
      }
    }
  });
});

describe('language normalization, persistence, and formatting', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('defaults to pl on unsupported or missing language values', () => {
    expect(DEFAULT_LANG).toBe('pl');
    expect(normalizeLang('pl')).toBe('pl');
    expect(normalizeLang('en')).toBe('en');
    expect(normalizeLang('de')).toBe('pl');
    expect(normalizeLang(null)).toBe('pl');
    expect(normalizeLang(undefined)).toBe('pl');
    expect(getTranslations('fr')).toBe(TRANSLATIONS.pl);
  });

  it('reads and persists language safely via localStorage', () => {
    expect(getInitialLang()).toBe('pl');

    const store = new Map();
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k) => store.get(k) ?? null,
        setItem: (k, v) => store.set(k, v),
      },
    });

    expect(getInitialLang()).toBe('pl');

    persistLang('en');
    expect(store.get('geoportal-lang')).toBe('en');
    expect(getInitialLang()).toBe('en');

    store.set('geoportal-lang', 'es');
    expect(getInitialLang()).toBe('pl');
  });

  it('falls back gracefully when localStorage throws', () => {
    vi.stubGlobal('window', {
      localStorage: {
        getItem: () => {
          throw new Error('Blocked');
        },
        setItem: () => {
          throw new Error('Blocked');
        },
      },
    });

    expect(getInitialLang()).toBe('pl');
    expect(() => persistLang('en')).not.toThrow();
  });

  it('formats numbers according to pl-PL and en-US locales', () => {
    expect(formatNumber(8121, 'en')).toBe('8,121');
    expect(formatNumber(18121, 'en')).toBe('18,121');
    expect(formatNumber(8121, 'pl')).toBe((8121).toLocaleString('pl-PL'));
    expect(formatNumber(18121, 'pl')).toBe((18121).toLocaleString('pl-PL'));
    expect(formatNumber(18121, 'pl')).not.toBe('18,121');
  });
});

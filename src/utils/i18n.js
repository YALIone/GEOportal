export const SUPPORTED_LANGS = ['pl', 'en'];
export const DEFAULT_LANG = 'pl';
const STORAGE_KEY = 'geoportal-lang';

export const TRANSLATIONS = {
  pl: {
    documentTitle: 'Boiska do koszykówki w Polsce — Geoportal',
    numberLocale: 'pl-PL',
    header: {
      title: 'Boiska do koszykówki w Polsce',
      langSwitcherAria: 'Wybór języka interfejsu',
      langPlAria: 'Język polski',
      langEnAria: 'Język angielski',
    },
    sidebar: {
      panelAria: 'Panel filtrów i statystyk',
      heading: 'Filtry i statystyki',
      collapseBtn: '« Zwiń',
      collapseAria: 'Ukryj panel filtrów',
      expandBtn: 'Filtry',
      expandAria: 'Pokaż panel filtrów',
      activeFiltersAria: 'Aktywne filtry',
      statsAria: 'Statystyki boisk',
      inViewport: 'W widocznym obszarze',
      matchingCourts: 'Pasujące boiska',
      searchLabel: 'Wyszukiwarka',
      searchPlaceholder: 'Szukaj po nazwie lub mieście...',
      clearSearchAria: 'Wyczyść wyszukiwanie',
      clearSearchTitle: 'Wyczyść',
      surfaceHeading: 'Nawierzchnia',
      amenitiesHeading: 'Udogodnienia i dostęp',
      onlyLit: 'Tylko z oświetleniem',
      onlyPublic: 'Tylko ogólnodostępne',
      resetFilters: 'Resetuj filtry',
    },
    surfaces: {
      tartan: 'Tartan / poliuretan',
      asphalt: 'Asfalt',
      concrete: 'Beton / kostka',
      wood: 'Drewno / parkiet',
      other: 'Inna',
      unknown: 'Brak danych',
    },
    lit: {
      yes: 'Tak',
      no: 'Nie',
      unknown: 'Brak danych',
    },
    access: {
      public: 'Ogólnodostępne',
      restricted: 'Ograniczony dostęp',
      unknown: 'Brak danych',
    },
    popup: {
      fallbackTitle: 'Boisko do koszykówki',
      surface: 'Nawierzchnia',
      lighting: 'Oświetlenie',
      access: 'Dostępność',
      type: 'Typ',
      typeMultiSport: 'Wielofunkcyjne',
      typeDedicated: 'Koszykówka',
      hoops: 'Liczba koszy',
      googleMaps: 'Nawiguj w Google Maps',
      viewOsm: 'Zobacz w OSM',
    },
    map: {
      mapAria: 'Interaktywna mapa boisk do koszykówki w Polsce',
      navToolsAria: 'Narzędzia nawigacji mapy',
      zoomIn: 'Przybliż mapę',
      zoomOut: 'Oddal mapę',
      myLocation: 'Moja lokalizacja',
      locating: 'Lokalizowanie...',
      allPoland: 'Cała Polska',
      allPolandAria: 'Cała Polska — resetuj widok',
      userLocationTooltip: 'Twoja lokalizacja',
      dismissNoticeAria: 'Zamknij komunikat',
      dismissNoticeTitle: 'Zamknij',
    },
    layers: {
      osm: 'OpenStreetMap',
      gugikOrto: 'Ortofotomapa (GUGiK WMS)',
      courtsOverlay: 'Boiska do koszykówki',
    },
    geo: {
      unsupported: 'Twoja przeglądarka nie obsługuje geolokalizacji.',
      outsidePoland: 'Twoja lokalizacja znajduje się poza obszarem Polski.',
      denied:
        'Brak dostępu do lokalizacji. Zezwól na dostęp w ustawieniach przeglądarki.',
      timeout:
        'Nie udało się ustalić lokalizacji — przekroczono czas oczekiwania.',
      unavailable: 'Nie udało się ustalić lokalizacji urządzenia.',
    },
    legend: {
      regionAria: 'Legenda mapy boisk do koszykówki',
      title: 'Legenda',
      showAria: 'Pokaż legendę mapy',
      hideAria: 'Zwiń legendę mapy',
      hideTitle: 'Zwiń legendę',
      surfaceGroup: 'Nawierzchnia',
      markersGroup: 'Oznaczenia',
      litCourt: 'Boisko z oświetleniem',
      clustersGroup: 'Klastry',
    },
    status: {
      loading: 'Ładowanie boisk...',
      loadError: 'Nie udało się wczytać danych boisk z pliku GeoJSON.',
      retry: 'Spróbuj ponownie',
      emptyFilters: 'Brak boisk spełniających wybrane kryteria',
      resetFilters: 'Resetuj filtry',
    },
  },
  en: {
    documentTitle: 'Basketball Courts in Poland — Geoportal',
    numberLocale: 'en-US',
    header: {
      title: 'Basketball Courts in Poland',
      langSwitcherAria: 'Interface language selector',
      langPlAria: 'Polish language',
      langEnAria: 'English language',
    },
    sidebar: {
      panelAria: 'Filters and statistics panel',
      heading: 'Filters & statistics',
      collapseBtn: '« Hide',
      collapseAria: 'Hide filters panel',
      expandBtn: 'Filters',
      expandAria: 'Show filters panel',
      activeFiltersAria: 'Active filters',
      statsAria: 'Court statistics',
      inViewport: 'In current view',
      matchingCourts: 'Matching courts',
      searchLabel: 'Search',
      searchPlaceholder: 'Search by name or city...',
      clearSearchAria: 'Clear search',
      clearSearchTitle: 'Clear',
      surfaceHeading: 'Surface',
      amenitiesHeading: 'Amenities & access',
      onlyLit: 'Lit courts only',
      onlyPublic: 'Public access only',
      resetFilters: 'Reset filters',
    },
    surfaces: {
      tartan: 'Tartan / polyurethane',
      asphalt: 'Asphalt',
      concrete: 'Concrete / paving',
      wood: 'Wood / parquet',
      other: 'Other',
      unknown: 'Unknown',
    },
    lit: {
      yes: 'Yes',
      no: 'No',
      unknown: 'Unknown',
    },
    access: {
      public: 'Public',
      restricted: 'Restricted access',
      unknown: 'Unknown',
    },
    popup: {
      fallbackTitle: 'Basketball court',
      surface: 'Surface',
      lighting: 'Lighting',
      access: 'Access',
      type: 'Type',
      typeMultiSport: 'Multi-sport',
      typeDedicated: 'Basketball',
      hoops: 'Hoops',
      googleMaps: 'Directions in Google Maps',
      viewOsm: 'View on OSM',
    },
    map: {
      mapAria: 'Interactive map of basketball courts in Poland',
      navToolsAria: 'Map navigation tools',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      myLocation: 'My location',
      locating: 'Locating...',
      allPoland: 'All of Poland',
      allPolandAria: 'All of Poland — reset view',
      userLocationTooltip: 'Your location',
      dismissNoticeAria: 'Dismiss notice',
      dismissNoticeTitle: 'Close',
    },
    layers: {
      osm: 'OpenStreetMap',
      gugikOrto: 'Orthophoto (GUGiK WMS)',
      courtsOverlay: 'Basketball courts',
    },
    geo: {
      unsupported: 'Your browser does not support geolocation.',
      outsidePoland: 'Your location is outside Poland.',
      denied:
        'Location access denied. Please allow location access in your browser settings.',
      timeout: 'Could not determine your location — request timed out.',
      unavailable: 'Could not determine device location.',
    },
    legend: {
      regionAria: 'Basketball courts map legend',
      title: 'Legend',
      showAria: 'Show map legend',
      hideAria: 'Collapse map legend',
      hideTitle: 'Collapse legend',
      surfaceGroup: 'Surface',
      markersGroup: 'Indicators',
      litCourt: 'Lit court',
      clustersGroup: 'Clusters',
    },
    status: {
      loading: 'Loading courts...',
      loadError: 'Failed to load court data from the GeoJSON file.',
      retry: 'Try again',
      emptyFilters: 'No courts match the selected filters',
      resetFilters: 'Reset filters',
    },
  },
};

export function normalizeLang(lang) {
  return lang === 'en' ? 'en' : DEFAULT_LANG;
}

export function getInitialLang() {
  if (typeof window === 'undefined') {
    return DEFAULT_LANG;
  }
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return normalizeLang(stored);
  } catch {
    return DEFAULT_LANG;
  }
}

export function persistLang(lang) {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, normalizeLang(lang));
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

export function getTranslations(lang) {
  return TRANSLATIONS[normalizeLang(lang)];
}

export function formatNumber(value, lang) {
  const t = getTranslations(lang);
  return Number(value ?? 0).toLocaleString(t.numberLocale);
}

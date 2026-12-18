import { useCallback, useEffect, useMemo, useState } from 'react';
import FilterSidebar from './components/FilterSidebar.jsx';
import MapLegend from './components/MapLegend.jsx';
import MapView from './components/MapView.jsx';
import {
  countCourtsBySurface,
  createDefaultFilters,
  filterCourts,
} from './utils/filterCourts.js';
import {
  getInitialLang,
  getTranslations,
  persistLang,
} from './utils/i18n.js';
import './styles/App.css';

function App() {
  const [lang, setLang] = useState(getInitialLang);
  const [courts, setCourts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);
  const [filters, setFilters] = useState(createDefaultFilters);
  const [viewportCount, setViewportCount] = useState(0);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false,
  );

  const t = getTranslations(lang);

  useEffect(() => {
    const activeTranslations = getTranslations(lang);
    document.title = activeTranslations.documentTitle;
    document.documentElement.lang = lang;
    persistLang(lang);
  }, [lang]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCourts() {
      setIsLoading(true);
      setHasLoadError(false);

      try {
        const response = await fetch(
          `${import.meta.env.BASE_URL}data/courts.geojson`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        if (!Array.isArray(data?.features)) {
          throw new Error('Invalid GeoJSON structure');
        }

        if (controller.signal.aborted) {
          return;
        }

        setCourts(data.features);
        setHasLoadError(false);
        setIsLoading(false);
      } catch (err) {
        if (err.name === 'AbortError' || controller.signal.aborted) {
          return;
        }
        console.error('Failed to load courts.geojson:', err);
        setHasLoadError(true);
        setIsLoading(false);
      }
    }

    loadCourts();

    return () => {
      controller.abort();
    };
  }, [reloadTick]);

  const surfaceCounts = useMemo(() => countCourtsBySurface(courts), [courts]);

  const filteredCourts = useMemo(
    () => filterCourts(courts, filters),
    [courts, filters],
  );

  const handleResetFilters = useCallback(() => {
    setFilters(createDefaultFilters());
  }, []);

  const handleToggleSidebar = useCallback(() => {
    setIsSidebarCollapsed((prev) => !prev);
  }, []);

  const handleRetryLoad = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  const isEmptyFilterResult =
    !isLoading &&
    !hasLoadError &&
    courts.length > 0 &&
    filteredCourts.length === 0;

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="app-header-brand">
          <h1 className="app-title">{t.header.title}</h1>
        </div>

        <div
          className="lang-switcher"
          role="group"
          aria-label={t.header.langSwitcherAria}
        >
          <button
            type="button"
            className={`lang-btn${lang === 'pl' ? ' lang-btn--active' : ''}`}
            onClick={() => setLang('pl')}
            aria-pressed={lang === 'pl'}
            aria-label={t.header.langPlAria}
          >
            PL
          </button>
          <button
            type="button"
            className={`lang-btn${lang === 'en' ? ' lang-btn--active' : ''}`}
            onClick={() => setLang('en')}
            aria-pressed={lang === 'en'}
            aria-label={t.header.langEnAria}
          >
            EN
          </button>
        </div>
      </header>

      <main className="app-main">
        <FilterSidebar
          lang={lang}
          filters={filters}
          onFiltersChange={setFilters}
          onResetFilters={handleResetFilters}
          totalCount={courts.length}
          filteredCount={filteredCourts.length}
          viewportCount={viewportCount}
          surfaceCounts={surfaceCounts}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={handleToggleSidebar}
        />

        <div className="map-stage">
          <MapView
            lang={lang}
            courts={filteredCourts}
            onViewportCountChange={setViewportCount}
            isSidebarCollapsed={isSidebarCollapsed}
          />

          <MapLegend lang={lang} />

          {(isLoading || hasLoadError || isEmptyFilterResult) && (
            <div className="map-status-overlay">
              {isLoading && (
                <div
                  className="map-status-pill map-status-pill--loading"
                  role="status"
                  aria-live="polite"
                >
                  <span className="status-spinner" aria-hidden="true" />
                  <span>{t.status.loading}</span>
                </div>
              )}

              {!isLoading && hasLoadError && (
                <div
                  className="map-status-pill map-status-pill--error"
                  role="alert"
                >
                  <span>{t.status.loadError}</span>
                  <button
                    type="button"
                    className="status-action-btn status-action-btn--error"
                    onClick={handleRetryLoad}
                  >
                    {t.status.retry}
                  </button>
                </div>
              )}

              {isEmptyFilterResult && (
                <div
                  className="map-status-pill map-status-pill--empty"
                  role="status"
                  aria-live="polite"
                >
                  <span>{t.status.emptyFilters}</span>
                  <button
                    type="button"
                    className="status-action-btn status-action-btn--primary"
                    onClick={handleResetFilters}
                  >
                    {t.status.resetFilters}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;

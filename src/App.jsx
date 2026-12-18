import { useCallback, useEffect, useMemo, useState } from 'react';
import FilterSidebar from './components/FilterSidebar.jsx';
import MapLegend from './components/MapLegend.jsx';
import MapView from './components/MapView.jsx';
import {
  countCourtsBySurface,
  createDefaultFilters,
  filterCourts,
} from './utils/filterCourts.js';
import './styles/App.css';

function App() {
  const [courts, setCourts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [filters, setFilters] = useState(createDefaultFilters);
  const [viewportCount, setViewportCount] = useState(0);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false,
  );

  useEffect(() => {
    const controller = new AbortController();

    async function loadCourts() {
      setIsLoading(true);
      setLoadError(null);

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
          throw new Error('Nieprawidłowa struktura pliku GeoJSON');
        }

        if (controller.signal.aborted) {
          return;
        }

        setCourts(data.features);
        setLoadError(null);
        setIsLoading(false);
      } catch (err) {
        if (err.name === 'AbortError' || controller.signal.aborted) {
          return;
        }
        console.error('Failed to load courts.geojson:', err);
        setLoadError('Nie udało się wczytać danych boisk z pliku GeoJSON.');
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
    !isLoading && !loadError && courts.length > 0 && filteredCourts.length === 0;

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="app-header-brand">
          <h1 className="app-title">Boiska do koszykówki w Polsce</h1>
          <p className="app-subtitle">
            Geoportal tematyczny • OpenStreetMap + GUGiK
          </p>
        </div>
      </header>

      <main className="app-main">
        <FilterSidebar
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
            courts={filteredCourts}
            onViewportCountChange={setViewportCount}
            isSidebarCollapsed={isSidebarCollapsed}
          />

          <MapLegend />

          {(isLoading || loadError || isEmptyFilterResult) && (
            <div className="map-status-overlay">
              {isLoading && (
                <div
                  className="map-status-pill map-status-pill--loading"
                  role="status"
                  aria-live="polite"
                >
                  <span className="status-spinner" aria-hidden="true" />
                  <span>Ładowanie boisk...</span>
                </div>
              )}

              {!isLoading && loadError && (
                <div
                  className="map-status-pill map-status-pill--error"
                  role="alert"
                >
                  <span>{loadError}</span>
                  <button
                    type="button"
                    className="status-action-btn status-action-btn--error"
                    onClick={handleRetryLoad}
                  >
                    Spróbuj ponownie
                  </button>
                </div>
              )}

              {isEmptyFilterResult && (
                <div
                  className="map-status-pill map-status-pill--empty"
                  role="status"
                  aria-live="polite"
                >
                  <span>Brak boisk spełniających wybrane kryteria</span>
                  <button
                    type="button"
                    className="status-action-btn status-action-btn--primary"
                    onClick={handleResetFilters}
                  >
                    Resetuj filtry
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

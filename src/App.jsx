import { useEffect, useMemo, useState } from 'react';
import FilterSidebar from './components/FilterSidebar.jsx';
import MapView from './components/MapView.jsx';
import {
  countCourtsBySurface,
  createDefaultFilters,
  filterCourts,
} from './utils/filterCourts.js';
import './styles/App.css';

function App() {
  const [courts, setCourts] = useState([]);
  const [loadError, setLoadError] = useState(null);
  const [filters, setFilters] = useState(createDefaultFilters);
  const [viewportCount, setViewportCount] = useState(0);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCourts() {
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

        setCourts(data.features);
        setLoadError(null);
      } catch (err) {
        if (err.name === 'AbortError') {
          return;
        }
        console.error('Failed to load courts.geojson:', err);
        setLoadError('Nie udało się wczytać danych boisk z pliku GeoJSON.');
      }
    }

    loadCourts();

    return () => {
      controller.abort();
    };
  }, []);

  const surfaceCounts = useMemo(() => countCourtsBySurface(courts), [courts]);

  const filteredCourts = useMemo(
    () => filterCourts(courts, filters),
    [courts, filters],
  );

  const handleResetFilters = () => {
    setFilters(createDefaultFilters());
  };

  const handleToggleSidebar = () => {
    setIsSidebarCollapsed((prev) => !prev);
  };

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
          {loadError && (
            <div className="map-error-banner" role="alert">
              {loadError}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;

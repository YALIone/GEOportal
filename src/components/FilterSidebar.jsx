import { useEffect } from 'react';
import { PRIMARY_SURFACES, SURFACE_CONFIG } from '../utils/courtStyles.js';
import { hasActiveFilters } from '../utils/filterCourts.js';
import '../styles/sidebar.css';

const COURT_TYPE_OPTIONS = [
  { value: 'all', label: 'Wszystkie' },
  { value: 'dedicated', label: 'Koszykówka' },
  { value: 'multisport', label: 'Wielofunkcyjne' },
];

function FilterSidebar({
  filters,
  onFiltersChange,
  onResetFilters,
  totalCount,
  filteredCount,
  viewportCount,
  surfaceCounts,
  isCollapsed,
  onToggleCollapse,
}) {
  const isFiltered = hasActiveFilters(filters);

  useEffect(() => {
    if (isCollapsed) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && window.innerWidth <= 768) {
        onToggleCollapse();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCollapsed, onToggleCollapse]);

  const handleQueryChange = (event) => {
    onFiltersChange({
      ...filters,
      query: event.target.value,
    });
  };

  const handleClearQuery = () => {
    onFiltersChange({
      ...filters,
      query: '',
    });
  };

  const handleSurfaceToggle = (surfaceKey) => {
    const exists = filters.surfaces.includes(surfaceKey);
    const nextSurfaces = exists
      ? filters.surfaces.filter((key) => key !== surfaceKey)
      : [...filters.surfaces, surfaceKey];

    onFiltersChange({
      ...filters,
      surfaces: nextSurfaces,
    });
  };

  const handleCheckboxToggle = (field) => (event) => {
    onFiltersChange({
      ...filters,
      [field]: event.target.checked,
    });
  };

  const handleCourtTypeChange = (nextType) => {
    onFiltersChange({
      ...filters,
      courtType: nextType,
    });
  };

  return (
    <>
      {isCollapsed && (
        <button
          type="button"
          className="sidebar-expand-btn"
          onClick={onToggleCollapse}
          aria-expanded="false"
          aria-label="Pokaż panel filtrów"
        >
          <span>Filtry</span>
          {isFiltered && (
            <span className="sidebar-expand-badge" aria-label="Aktywne filtry">
              {filteredCount.toLocaleString('pl-PL')}
            </span>
          )}
        </button>
      )}

      <div
        className={`sidebar-backdrop${!isCollapsed ? ' sidebar-backdrop--visible' : ''}`}
        onClick={onToggleCollapse}
        aria-hidden="true"
      />

      <aside
        className={`filter-sidebar${isCollapsed ? ' filter-sidebar--collapsed' : ''}`}
        aria-label="Panel filtrów i statystyk"
        aria-hidden={isCollapsed}
      >
        <div className="sidebar-header">
          <h2 className="sidebar-title">Filtry i statystyki</h2>
          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={onToggleCollapse}
            aria-expanded={!isCollapsed}
            aria-label="Ukryj panel filtrów"
            title="Ukryj panel filtrów"
          >
            « Zwiń
          </button>
        </div>

        <div className="sidebar-body">
          <section className="stats-card" aria-label="Statystyki boisk">
            <div className="stats-item stats-item--highlight">
              <span className="stats-label">W widocznym obszarze</span>
              <strong className="stats-value">
                {viewportCount.toLocaleString('pl-PL')}
              </strong>
            </div>
            <div className="stats-divider" />
            <div className="stats-item">
              <span className="stats-label">Pasujące boiska</span>
              <strong className="stats-value stats-value--secondary">
                {filteredCount.toLocaleString('pl-PL')}{' '}
                <span className="stats-total">
                  / {totalCount.toLocaleString('pl-PL')}
                </span>
              </strong>
            </div>
          </section>

          <section className="filter-section">
            <label
              className="filter-section-label"
              htmlFor="court-search-input"
            >
              Wyszukiwarka
            </label>
            <div className="search-input-wrapper">
              <input
                id="court-search-input"
                type="text"
                className="search-input"
                placeholder="Szukaj po nazwie lub mieście..."
                value={filters.query}
                onChange={handleQueryChange}
                autoComplete="off"
              />
              {filters.query.length > 0 && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={handleClearQuery}
                  aria-label="Wyczyść wyszukiwanie"
                  title="Wyczyść"
                >
                  ×
                </button>
              )}
            </div>
          </section>

          <section className="filter-section">
            <span className="filter-section-label">Nawierzchnia</span>
            <div className="surface-list">
              {PRIMARY_SURFACES.map((surfaceKey) => {
                const meta = SURFACE_CONFIG[surfaceKey];
                const checked = filters.surfaces.includes(surfaceKey);
                const count = surfaceCounts[surfaceKey] ?? 0;

                return (
                  <label key={surfaceKey} className="checkbox-row">
                    <span className="checkbox-row-left">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleSurfaceToggle(surfaceKey)}
                      />
                      <span
                        className="surface-swatch"
                        style={{ backgroundColor: meta.color }}
                      />
                      <span className="checkbox-text">{meta.label}</span>
                    </span>
                    <span className="surface-count">
                      {count.toLocaleString('pl-PL')}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          <section className="filter-section">
            <span className="filter-section-label">Udogodnienia i dostęp</span>
            <div className="quick-toggles">
              <label className="checkbox-row">
                <span className="checkbox-row-left">
                  <input
                    type="checkbox"
                    checked={filters.onlyLit}
                    onChange={handleCheckboxToggle('onlyLit')}
                  />
                  <span className="checkbox-text">Tylko z oświetleniem</span>
                </span>
              </label>

              <label className="checkbox-row">
                <span className="checkbox-row-left">
                  <input
                    type="checkbox"
                    checked={filters.onlyPublic}
                    onChange={handleCheckboxToggle('onlyPublic')}
                  />
                  <span className="checkbox-text">Tylko ogólnodostępne</span>
                </span>
              </label>
            </div>
          </section>

          <section className="filter-section">
            <span className="filter-section-label">Typ boiska</span>
            <div
              className="segmented-control"
              role="group"
              aria-label="Typ boiska"
            >
              {COURT_TYPE_OPTIONS.map((option) => {
                const isActive = filters.courtType === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    className={`segmented-btn${isActive ? ' segmented-btn--active' : ''}`}
                    aria-pressed={isActive}
                    onClick={() => handleCourtTypeChange(option.value)}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <div className="sidebar-footer">
          <button
            type="button"
            className="reset-filters-btn"
            onClick={onResetFilters}
            disabled={!isFiltered}
          >
            Resetuj filtry
          </button>
        </div>
      </aside>
    </>
  );
}

export default FilterSidebar;

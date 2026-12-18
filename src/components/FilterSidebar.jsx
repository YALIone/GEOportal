import { useEffect } from 'react';
import { PRIMARY_SURFACES, SURFACE_CONFIG } from '../utils/courtStyles.js';
import { hasActiveFilters } from '../utils/filterCourts.js';
import { formatNumber, getTranslations } from '../utils/i18n.js';
import '../styles/sidebar.css';

function FilterSidebar({
  lang = 'pl',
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
  const t = getTranslations(lang);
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

  return (
    <>
      {isCollapsed && (
        <button
          type="button"
          className="sidebar-expand-btn"
          onClick={onToggleCollapse}
          aria-expanded="false"
          aria-label={t.sidebar.expandAria}
        >
          <span>{t.sidebar.expandBtn}</span>
          {isFiltered && (
            <span
              className="sidebar-expand-badge"
              aria-label={t.sidebar.activeFiltersAria}
            >
              {formatNumber(filteredCount, lang)}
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
        aria-label={t.sidebar.panelAria}
        aria-hidden={isCollapsed}
      >
        <div className="sidebar-header">
          <h2 className="sidebar-title">{t.sidebar.heading}</h2>
          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={onToggleCollapse}
            aria-expanded={!isCollapsed}
            aria-label={t.sidebar.collapseAria}
            title={t.sidebar.collapseAria}
          >
            {t.sidebar.collapseBtn}
          </button>
        </div>

        <div className="sidebar-body">
          <section className="stats-card" aria-label={t.sidebar.statsAria}>
            <div className="stats-item stats-item--highlight">
              <span className="stats-label">{t.sidebar.inViewport}</span>
              <strong className="stats-value">
                {formatNumber(viewportCount, lang)}
              </strong>
            </div>
            <div className="stats-divider" />
            <div className="stats-item">
              <span className="stats-label">{t.sidebar.matchingCourts}</span>
              <strong className="stats-value stats-value--secondary">
                {formatNumber(filteredCount, lang)}{' '}
                <span className="stats-total">
                  / {formatNumber(totalCount, lang)}
                </span>
              </strong>
            </div>
          </section>

          <section className="filter-section">
            <label
              className="filter-section-label"
              htmlFor="court-search-input"
            >
              {t.sidebar.searchLabel}
            </label>
            <div className="search-input-wrapper">
              <input
                id="court-search-input"
                type="text"
                className="search-input"
                placeholder={t.sidebar.searchPlaceholder}
                value={filters.query}
                onChange={handleQueryChange}
                autoComplete="off"
              />
              {filters.query.length > 0 && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={handleClearQuery}
                  aria-label={t.sidebar.clearSearchAria}
                  title={t.sidebar.clearSearchTitle}
                >
                  ×
                </button>
              )}
            </div>
          </section>

          <section className="filter-section">
            <span className="filter-section-label">
              {t.sidebar.surfaceHeading}
            </span>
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
                      <span className="checkbox-text">
                        {t.surfaces[surfaceKey]}
                      </span>
                    </span>
                    <span className="surface-count">
                      {formatNumber(count, lang)}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          <section className="filter-section">
            <span className="filter-section-label">
              {t.sidebar.amenitiesHeading}
            </span>
            <div className="quick-toggles">
              <label className="checkbox-row">
                <span className="checkbox-row-left">
                  <input
                    type="checkbox"
                    checked={filters.onlyLit}
                    onChange={handleCheckboxToggle('onlyLit')}
                  />
                  <span className="checkbox-text">{t.sidebar.onlyLit}</span>
                </span>
              </label>

              <label className="checkbox-row">
                <span className="checkbox-row-left">
                  <input
                    type="checkbox"
                    checked={filters.onlyPublic}
                    onChange={handleCheckboxToggle('onlyPublic')}
                  />
                  <span className="checkbox-text">{t.sidebar.onlyPublic}</span>
                </span>
              </label>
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
            {t.sidebar.resetFilters}
          </button>
        </div>
      </aside>
    </>
  );
}

export default FilterSidebar;

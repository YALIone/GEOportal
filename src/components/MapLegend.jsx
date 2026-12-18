import { useState } from 'react';
import { PRIMARY_SURFACES, SURFACE_CONFIG } from '../utils/courtStyles.js';
import '../styles/legend.css';

const CLUSTER_TIERS = [
  { key: 'small', label: '< 20', className: 'legend-cluster--small' },
  { key: 'medium', label: '20–99', className: 'legend-cluster--medium' },
  { key: 'large', label: '100+', className: 'legend-cluster--large' },
];

function MapLegend() {
  const [isOpen, setIsOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > 768 : true,
  );

  if (!isOpen) {
    return (
      <div className="map-legend map-legend--collapsed">
        <button
          type="button"
          className="map-legend-toggle-pill"
          onClick={() => setIsOpen(true)}
          aria-expanded="false"
          aria-label="Pokaż legendę mapy"
        >
          <span className="legend-pill-dots" aria-hidden="true">
            <span style={{ backgroundColor: '#ea580c' }} />
            <span style={{ backgroundColor: '#0d9488' }} />
            <span style={{ backgroundColor: '#3b82f6' }} />
          </span>
          <span>Legenda</span>
        </button>
      </div>
    );
  }

  return (
    <section
      className="map-legend"
      aria-label="Legenda mapy boisk do koszykówki"
    >
      <div className="map-legend-header">
        <h3 className="map-legend-title">Legenda</h3>
        <button
          type="button"
          className="map-legend-close"
          onClick={() => setIsOpen(false)}
          aria-expanded="true"
          aria-label="Zwiń legendę mapy"
          title="Zwiń legendę"
        >
          ×
        </button>
      </div>

      <div className="map-legend-body">
        <div className="map-legend-group">
          <span className="map-legend-group-title">Nawierzchnia</span>
          <ul className="map-legend-list">
            {PRIMARY_SURFACES.map((surfaceKey) => {
              const meta = SURFACE_CONFIG[surfaceKey];
              return (
                <li key={surfaceKey} className="map-legend-item">
                  <span
                    className="legend-marker-dot"
                    style={{ backgroundColor: meta.color }}
                    aria-hidden="true"
                  />
                  <span>{meta.label}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="map-legend-group">
          <span className="map-legend-group-title">Oznaczenia</span>
          <ul className="map-legend-list">
            <li className="map-legend-item">
              <span
                className="legend-marker-dot legend-marker-dot--lit"
                aria-hidden="true"
              />
              <span>Boisko z oświetleniem</span>
            </li>
          </ul>
        </div>

        <div className="map-legend-group">
          <span className="map-legend-group-title">Klastry</span>
          <div className="map-legend-clusters">
            {CLUSTER_TIERS.map((tier) => (
              <div key={tier.key} className="legend-cluster-item">
                <span
                  className={`legend-cluster-swatch ${tier.className}`}
                  aria-hidden="true"
                />
                <span>{tier.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default MapLegend;

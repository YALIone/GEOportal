import { useEffect, useState } from 'react';
import MapView from './components/MapView.jsx';
import './styles/App.css';

function App() {
  const [courts, setCourts] = useState([]);
  const [loadError, setLoadError] = useState(null);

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
        <MapView courts={courts} />
        {loadError && (
          <div className="map-error-banner" role="alert">
            {loadError}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;

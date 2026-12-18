function App() {
  return (
    <div className="app-container">
      <header className="app-header">
        <div>
          <h1 className="app-title">Boiska do koszykówki w Polsce</h1>
          <p className="app-subtitle">
            Tematyczny geoportal obiektów sportowych na bazie danych OpenStreetMap
          </p>
        </div>
      </header>

      <main className="app-viewport">
        <section className="placeholder-card" aria-label="Status inicjalizacji geoportalu">
          <span className="placeholder-badge">Etap 1 — Konfiguracja projektu</span>
          <h2 className="placeholder-heading">Boiska do koszykówki w Polsce</h2>
          <p className="placeholder-text">
            Szkielet aplikacji Vite + React oraz biblioteki Leaflet zostały
            skonfigurowane poprawnie. Interaktywna mapa oraz dane GeoJSON zostaną
            dodane w kolejnych etapach.
          </p>
        </section>
      </main>
    </div>
  );
}

export default App;

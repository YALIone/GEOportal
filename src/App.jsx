import MapView from './components/MapView.jsx';
import './styles/App.css';

function App() {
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
        <MapView />
      </main>
    </div>
  );
}

export default App;

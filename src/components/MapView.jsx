import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { createBaseLayers, POLAND_MAP_CONFIG } from '../utils/mapLayers.js';

function MapView() {
  const containerRef = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) {
      return undefined;
    }

    const { defaultLayer, baseLayers } = createBaseLayers();

    const map = L.map(containerRef.current, {
      center: POLAND_MAP_CONFIG.center,
      zoom: POLAND_MAP_CONFIG.zoom,
      minZoom: POLAND_MAP_CONFIG.minZoom,
      maxZoom: POLAND_MAP_CONFIG.maxZoom,
      maxBounds: POLAND_MAP_CONFIG.maxBounds,
      maxBoundsViscosity: POLAND_MAP_CONFIG.maxBoundsViscosity,
      zoomControl: false,
    });

    defaultLayer.addTo(map);

    L.control
      .zoom({
        position: 'topleft',
        zoomInTitle: 'Przybliż mapę',
        zoomOutTitle: 'Oddal mapę',
      })
      .addTo(map);

    L.control
      .layers(baseLayers, {}, { position: 'topright', collapsed: false })
      .addTo(map);

    L.control
      .scale({ imperial: false, metric: true, position: 'bottomleft' })
      .addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="map-container"
      aria-label="Interaktywna mapa Polski z warstwami podkładowymi"
    />
  );
}

export default MapView;

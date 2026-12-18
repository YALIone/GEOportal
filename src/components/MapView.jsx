import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet.markercluster';
import { createBaseLayers, POLAND_MAP_CONFIG } from '../utils/mapLayers.js';
import {
  buildCourtPopupHtml,
  buildCourtTooltipText,
  createClusterIcon,
  createCourtMarkerIcon,
} from '../utils/courtStyles.js';
import '../styles/map.css';

function MapView({ courts = [] }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const clusterGroupRef = useRef(null);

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

    const clusterGroup = L.markerClusterGroup({
      chunkedLoading: true,
      showCoverageOnHover: false,
      maxClusterRadius: 55,
      spiderfyOnMaxZoom: true,
      iconCreateFunction: createClusterIcon,
    });
    clusterGroup.addTo(map);

    const overlays = {
      'Boiska do koszykówki': clusterGroup,
    };

    L.control
      .zoom({
        position: 'topleft',
        zoomInTitle: 'Przybliż mapę',
        zoomOutTitle: 'Oddal mapę',
      })
      .addTo(map);

    L.control
      .layers(baseLayers, overlays, { position: 'topright', collapsed: false })
      .addTo(map);

    L.control
      .scale({ imperial: false, metric: true, position: 'bottomleft' })
      .addTo(map);

    mapRef.current = map;
    clusterGroupRef.current = clusterGroup;

    return () => {
      clusterGroup.clearLayers();
      map.remove();
      clusterGroupRef.current = null;
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const clusterGroup = clusterGroupRef.current;
    if (!clusterGroup) {
      return;
    }

    clusterGroup.clearLayers();

    if (!Array.isArray(courts) || courts.length === 0) {
      return;
    }

    const geoJsonLayer = L.geoJSON(
      {
        type: 'FeatureCollection',
        features: courts,
      },
      {
        pointToLayer: (feature, latlng) =>
          L.marker(latlng, {
            icon: createCourtMarkerIcon(feature.properties),
          }),
        onEachFeature: (feature, layer) => {
          layer.bindTooltip(buildCourtTooltipText(feature.properties), {
            direction: 'top',
            offset: [0, -6],
            opacity: 0.96,
            className: 'court-tooltip',
          });

          layer.bindPopup(
            () => {
              const { lat, lng } = layer.getLatLng();
              return buildCourtPopupHtml(feature.properties, lat, lng);
            },
            {
              maxWidth: 290,
              className: 'court-popup',
            },
          );
        },
      },
    );

    clusterGroup.addLayer(geoJsonLayer);
  }, [courts]);

  return (
    <div
      ref={containerRef}
      className="map-container"
      aria-label="Interaktywna mapa boisk do koszykówki w Polsce"
    />
  );
}

export default MapView;

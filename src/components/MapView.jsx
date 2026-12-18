import { useCallback, useEffect, useRef, useState } from 'react';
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

const POLAND_BOUNDS_LIMITS = {
  minLat: 48.5,
  maxLat: 55.5,
  minLon: 13.5,
  maxLon: 25.0,
};

function isInsidePolandBounds(lat, lng) {
  return (
    lat >= POLAND_BOUNDS_LIMITS.minLat &&
    lat <= POLAND_BOUNDS_LIMITS.maxLat &&
    lng >= POLAND_BOUNDS_LIMITS.minLon &&
    lng <= POLAND_BOUNDS_LIMITS.maxLon
  );
}

function MapView({
  courts = [],
  onViewportCountChange,
  isSidebarCollapsed = false,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const clusterGroupRef = useRef(null);
  const userLocationGroupRef = useRef(null);
  const courtsRef = useRef(courts);
  const onViewportCountChangeRef = useRef(onViewportCountChange);
  const isMountedRef = useRef(true);
  const geoNoticeTimerRef = useRef(null);

  const [isLocating, setIsLocating] = useState(false);
  const [geoNotice, setGeoNotice] = useState(null);

  courtsRef.current = courts;
  onViewportCountChangeRef.current = onViewportCountChange;

  const showGeoNotice = useCallback((message) => {
    if (geoNoticeTimerRef.current) {
      clearTimeout(geoNoticeTimerRef.current);
      geoNoticeTimerRef.current = null;
    }

    setGeoNotice(message);
    if (message) {
      geoNoticeTimerRef.current = setTimeout(() => {
        if (isMountedRef.current) {
          setGeoNotice(null);
        }
        geoNoticeTimerRef.current = null;
      }, 7000);
    }
  }, []);

  const dismissGeoNotice = useCallback(() => {
    showGeoNotice(null);
  }, [showGeoNotice]);

  const recomputeViewportCount = useCallback(() => {
    const map = mapRef.current;
    const callback = onViewportCountChangeRef.current;
    if (!map || typeof callback !== 'function') {
      return;
    }

    const activeCourts = courtsRef.current;
    if (!Array.isArray(activeCourts) || activeCourts.length === 0) {
      callback(0);
      return;
    }

    const bounds = map.getBounds();
    const south = bounds.getSouth();
    const north = bounds.getNorth();
    const west = bounds.getWest();
    const east = bounds.getEast();

    let visibleCount = 0;
    for (const feature of activeCourts) {
      const coords = feature?.geometry?.coordinates;
      if (!Array.isArray(coords) || coords.length < 2) continue;
      const [lon, lat] = coords;
      if (lat >= south && lat <= north && lon >= west && lon <= east) {
        visibleCount += 1;
      }
    }

    callback(visibleCount);
  }, []);

  useEffect(() => {
    isMountedRef.current = true;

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

    const userLocationGroup = L.layerGroup().addTo(map);

    const overlays = {
      'Boiska do koszykówki': clusterGroup,
    };

    const isMobileViewport =
      typeof window !== 'undefined' && window.innerWidth <= 768;

    L.control
      .zoom({
        position: 'topleft',
        zoomInTitle: 'Przybliż mapę',
        zoomOutTitle: 'Oddal mapę',
      })
      .addTo(map);

    L.control
      .layers(baseLayers, overlays, {
        position: 'topright',
        collapsed: isMobileViewport,
      })
      .addTo(map);

    L.control
      .scale({ imperial: false, metric: true, position: 'bottomleft' })
      .addTo(map);

    mapRef.current = map;
    clusterGroupRef.current = clusterGroup;
    userLocationGroupRef.current = userLocationGroup;

    map.on('moveend', recomputeViewportCount);
    map.on('zoomend', recomputeViewportCount);
    recomputeViewportCount();

    return () => {
      isMountedRef.current = false;
      if (geoNoticeTimerRef.current) {
        clearTimeout(geoNoticeTimerRef.current);
        geoNoticeTimerRef.current = null;
      }
      map.off('moveend', recomputeViewportCount);
      map.off('zoomend', recomputeViewportCount);
      userLocationGroup.clearLayers();
      clusterGroup.clearLayers();
      map.remove();
      userLocationGroupRef.current = null;
      clusterGroupRef.current = null;
      mapRef.current = null;
    };
  }, [recomputeViewportCount]);

  useEffect(() => {
    const clusterGroup = clusterGroupRef.current;
    if (!clusterGroup) {
      return;
    }

    clusterGroup.clearLayers();

    if (Array.isArray(courts) && courts.length > 0) {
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
    }

    recomputeViewportCount();
  }, [courts, recomputeViewportCount]);

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      if (mapRef.current) {
        mapRef.current.invalidateSize();
        recomputeViewportCount();
      }
    });

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [isSidebarCollapsed, recomputeViewportCount]);

  const handleLocateUser = () => {
    if (!('geolocation' in navigator)) {
      showGeoNotice('Twoja przeglądarka nie obsługuje geolokalizacji.');
      return;
    }

    if (isLocating) {
      return;
    }

    setIsLocating(true);
    dismissGeoNotice();

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!isMountedRef.current) return;
        setIsLocating(false);

        const { latitude: lat, longitude: lng, accuracy } = position.coords;
        if (!isInsidePolandBounds(lat, lng)) {
          showGeoNotice('Twoja lokalizacja znajduje się poza obszarem Polski.');
          return;
        }

        const map = mapRef.current;
        const locationGroup = userLocationGroupRef.current;
        if (!map || !locationGroup) return;

        locationGroup.clearLayers();

        const radiusMeters = Number.isFinite(accuracy)
          ? Math.max(Math.min(accuracy, 2000), 15)
          : 30;

        L.circle([lat, lng], {
          radius: radiusMeters,
          color: '#2563eb',
          weight: 1.5,
          opacity: 0.55,
          fillColor: '#3b82f6',
          fillOpacity: 0.14,
          interactive: false,
        }).addTo(locationGroup);

        const userMarker = L.marker([lat, lng], {
          icon: L.divIcon({
            className: 'user-location-wrapper',
            html: '<span class="user-location-pulse"></span><span class="user-location-dot"></span>',
            iconSize: [22, 22],
            iconAnchor: [11, 11],
          }),
          zIndexOffset: 900,
        });

        userMarker.bindTooltip('Twoja lokalizacja', {
          direction: 'top',
          offset: [0, -10],
          className: 'court-tooltip',
        });

        userMarker.addTo(locationGroup);

        map.flyTo([lat, lng], 14, { duration: 1.15 });
      },
      (error) => {
        if (!isMountedRef.current) return;
        setIsLocating(false);

        if (error?.code === 1) {
          showGeoNotice(
            'Brak dostępu do lokalizacji. Zezwól na dostęp w ustawieniach przeglądarki.',
          );
        } else if (error?.code === 3) {
          showGeoNotice(
            'Nie udało się ustalić lokalizacji — przekroczono czas oczekiwania.',
          );
        } else {
          showGeoNotice('Nie udało się ustalić lokalizacji urządzenia.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
      },
    );
  };

  const handleResetPolandView = () => {
    const map = mapRef.current;
    if (!map) return;
    map.closePopup();
    map.flyTo(POLAND_MAP_CONFIG.center, POLAND_MAP_CONFIG.zoom, {
      duration: 1.0,
    });
  };

  return (
    <div className="map-view-root">
      <div
        ref={containerRef}
        className="map-container"
        aria-label="Interaktywna mapa boisk do koszykówki w Polsce"
      />

      <div
        className="map-floating-actions"
        role="group"
        aria-label="Narzędzia nawigacji mapy"
      >
        <button
          type="button"
          className="map-action-btn"
          onClick={handleLocateUser}
          disabled={isLocating}
          aria-busy={isLocating}
          aria-label="Moja lokalizacja"
          title="Moja lokalizacja"
        >
          {isLocating ? (
            <span className="map-action-spinner" aria-hidden="true" />
          ) : (
            <svg
              className="map-action-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="4" />
              <line x1="12" y1="2" x2="12" y2="6" />
              <line x1="12" y1="18" x2="12" y2="22" />
              <line x1="2" y1="12" x2="6" y2="12" />
              <line x1="18" y1="12" x2="22" y2="12" />
            </svg>
          )}
          <span className="map-action-label">
            {isLocating ? 'Lokalizowanie...' : 'Moja lokalizacja'}
          </span>
        </button>

        <button
          type="button"
          className="map-action-btn"
          onClick={handleResetPolandView}
          aria-label="Cała Polska — resetuj widok"
          title="Cała Polska — resetuj widok"
        >
          <svg
            className="map-action-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M3.6 9h16.8" />
            <path d="M3.6 15h16.8" />
            <path d="M12 3a14 14 0 0 0 0 18" />
            <path d="M12 3a14 14 0 0 1 0 18" />
          </svg>
          <span className="map-action-label">Cała Polska</span>
        </button>
      </div>

      {geoNotice && (
        <div className="map-geo-toast" role="alert" aria-live="polite">
          <span>{geoNotice}</span>
          <button
            type="button"
            className="map-geo-toast-close"
            onClick={dismissGeoNotice}
            aria-label="Zamknij komunikat"
            title="Zamknij"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}

export default MapView;

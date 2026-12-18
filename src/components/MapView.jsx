import { useCallback, useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet.markercluster';
import {
  buildLayerControlLabels,
  createBaseLayers,
  POLAND_MAP_CONFIG,
} from '../utils/mapLayers.js';
import {
  buildCourtPopupHtml,
  buildCourtTooltipText,
  createClusterIcon,
  createCourtMarkerIcon,
} from '../utils/courtStyles.js';
import { getTranslations } from '../utils/i18n.js';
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
  lang = 'pl',
  courts = [],
  onViewportCountChange,
  isSidebarCollapsed = false,
}) {
  const t = getTranslations(lang);

  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const clusterGroupRef = useRef(null);
  const userLocationGroupRef = useRef(null);
  const userMarkerRef = useRef(null);
  const baseLayersRef = useRef(null);
  const layerControlRef = useRef(null);
  const zoomControlRef = useRef(null);
  const courtMarkersRef = useRef([]);
  const courtsRef = useRef(courts);
  const onViewportCountChangeRef = useRef(onViewportCountChange);
  const langRef = useRef(lang);
  const isMountedRef = useRef(true);
  const geoNoticeTimerRef = useRef(null);

  const [isLocating, setIsLocating] = useState(false);
  const [geoNoticeKey, setGeoNoticeKey] = useState(null);

  courtsRef.current = courts;
  onViewportCountChangeRef.current = onViewportCountChange;
  langRef.current = lang;

  const showGeoNotice = useCallback((noticeKey) => {
    if (geoNoticeTimerRef.current) {
      clearTimeout(geoNoticeTimerRef.current);
      geoNoticeTimerRef.current = null;
    }

    setGeoNoticeKey(noticeKey);
    if (noticeKey) {
      geoNoticeTimerRef.current = setTimeout(() => {
        if (isMountedRef.current) {
          setGeoNoticeKey(null);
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

    const activeLang = langRef.current;
    const initialT = getTranslations(activeLang);
    const { osmLayer, gugikOrtoLayer, defaultLayer } = createBaseLayers();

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
      iconCreateFunction: (cluster) =>
        createClusterIcon(cluster, langRef.current),
    });
    clusterGroup.addTo(map);

    const userLocationGroup = L.layerGroup().addTo(map);

    const isMobileViewport =
      typeof window !== 'undefined' && window.innerWidth <= 768;

    const zoomControl = L.control
      .zoom({
        position: 'topleft',
        zoomInTitle: initialT.map.zoomIn,
        zoomOutTitle: initialT.map.zoomOut,
      })
      .addTo(map);

    const { baseLayers, overlays } = buildLayerControlLabels(
      { osmLayer, gugikOrtoLayer, clusterGroup },
      activeLang,
    );

    const layerControl = L.control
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
    baseLayersRef.current = { osmLayer, gugikOrtoLayer };
    layerControlRef.current = layerControl;
    zoomControlRef.current = zoomControl;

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
      courtMarkersRef.current = [];
      userMarkerRef.current = null;
      userLocationGroupRef.current = null;
      clusterGroupRef.current = null;
      baseLayersRef.current = null;
      layerControlRef.current = null;
      zoomControlRef.current = null;
      mapRef.current = null;
    };
  }, [recomputeViewportCount]);

  useEffect(() => {
    const clusterGroup = clusterGroupRef.current;
    if (!clusterGroup) {
      return;
    }

    clusterGroup.clearLayers();
    const markers = [];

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
            layer.bindTooltip(
              buildCourtTooltipText(feature.properties, langRef.current),
              {
                direction: 'top',
                offset: [0, -6],
                opacity: 0.96,
                className: 'court-tooltip',
              },
            );

            layer.bindPopup(
              () => {
                const { lat, lng } = layer.getLatLng();
                return buildCourtPopupHtml(
                  feature.properties,
                  lat,
                  lng,
                  langRef.current,
                );
              },
              {
                maxWidth: 290,
                className: 'court-popup',
              },
            );

            markers.push({
              marker: layer,
              properties: feature.properties,
            });
          },
        },
      );

      clusterGroup.addLayer(geoJsonLayer);
    }

    courtMarkersRef.current = markers;
    recomputeViewportCount();
  }, [courts, recomputeViewportCount]);

  // Dynamically sync all Leaflet-managed labels on language switch without recreating the map
  useEffect(() => {
    const map = mapRef.current;
    if (!map) {
      return;
    }

    const nextT = getTranslations(lang);

    const zoomControl = zoomControlRef.current;
    if (zoomControl?._zoomInButton) {
      zoomControl._zoomInButton.title = nextT.map.zoomIn;
      zoomControl._zoomInButton.setAttribute('aria-label', nextT.map.zoomIn);
    }
    if (zoomControl?._zoomOutButton) {
      zoomControl._zoomOutButton.title = nextT.map.zoomOut;
      zoomControl._zoomOutButton.setAttribute('aria-label', nextT.map.zoomOut);
    }

    if (
      layerControlRef.current &&
      baseLayersRef.current &&
      clusterGroupRef.current
    ) {
      layerControlRef.current.remove();

      const { baseLayers, overlays } = buildLayerControlLabels(
        {
          ...baseLayersRef.current,
          clusterGroup: clusterGroupRef.current,
        },
        lang,
      );

      const isMobileViewport =
        typeof window !== 'undefined' && window.innerWidth <= 768;

      layerControlRef.current = L.control
        .layers(baseLayers, overlays, {
          position: 'topright',
          collapsed: isMobileViewport,
        })
        .addTo(map);
    }

    for (const { marker, properties } of courtMarkersRef.current) {
      marker.setTooltipContent(buildCourtTooltipText(properties, lang));
      if (marker.isPopupOpen()) {
        marker.getPopup()?.update();
      }
    }

    if (userMarkerRef.current) {
      userMarkerRef.current.setTooltipContent(nextT.map.userLocationTooltip);
    }

    if (clusterGroupRef.current) {
      clusterGroupRef.current.refreshClusters();
    }
  }, [lang]);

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
      showGeoNotice('unsupported');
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
          showGeoNotice('outsidePoland');
          return;
        }

        const map = mapRef.current;
        const locationGroup = userLocationGroupRef.current;
        if (!map || !locationGroup) return;

        locationGroup.clearLayers();
        userMarkerRef.current = null;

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

        const currentT = getTranslations(langRef.current);
        const userMarker = L.marker([lat, lng], {
          icon: L.divIcon({
            className: 'user-location-wrapper',
            html: '<span class="user-location-pulse"></span><span class="user-location-dot"></span>',
            iconSize: [22, 22],
            iconAnchor: [11, 11],
          }),
          zIndexOffset: 900,
        });

        userMarker.bindTooltip(currentT.map.userLocationTooltip, {
          direction: 'top',
          offset: [0, -10],
          className: 'court-tooltip',
        });

        userMarker.addTo(locationGroup);
        userMarkerRef.current = userMarker;

        map.flyTo([lat, lng], 14, { duration: 1.15 });
      },
      (error) => {
        if (!isMountedRef.current) return;
        setIsLocating(false);

        if (error?.code === 1) {
          showGeoNotice('denied');
        } else if (error?.code === 3) {
          showGeoNotice('timeout');
        } else {
          showGeoNotice('unavailable');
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

  const geoNoticeMessage = geoNoticeKey ? t.geo[geoNoticeKey] : null;

  return (
    <div className="map-view-root">
      <div
        ref={containerRef}
        className="map-container"
        aria-label={t.map.mapAria}
      />

      <div
        className="map-floating-actions"
        role="group"
        aria-label={t.map.navToolsAria}
      >
        <button
          type="button"
          className="map-action-btn"
          onClick={handleLocateUser}
          disabled={isLocating}
          aria-busy={isLocating}
          aria-label={t.map.myLocation}
          title={t.map.myLocation}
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
            {isLocating ? t.map.locating : t.map.myLocation}
          </span>
        </button>

        <button
          type="button"
          className="map-action-btn"
          onClick={handleResetPolandView}
          aria-label={t.map.allPolandAria}
          title={t.map.allPolandAria}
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
          <span className="map-action-label">{t.map.allPoland}</span>
        </button>
      </div>

      {geoNoticeMessage && (
        <div className="map-geo-toast" role="alert" aria-live="polite">
          <span>{geoNoticeMessage}</span>
          <button
            type="button"
            className="map-geo-toast-close"
            onClick={dismissGeoNotice}
            aria-label={t.map.dismissNoticeAria}
            title={t.map.dismissNoticeTitle}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}

export default MapView;

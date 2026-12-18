import L from 'leaflet';
import { getTranslations } from './i18n.js';

export const POLAND_MAP_CONFIG = {
  center: [52.069, 19.48],
  zoom: 6,
  minZoom: 5,
  maxZoom: 20,
  maxBounds: [
    [48.5, 13.5],
    [55.5, 25.0],
  ],
  maxBoundsViscosity: 0.7,
};

export const GUGIK_ORTO_WMS_URL =
  'https://mapy.geoportal.gov.pl/wss/service/PZGIK/ORTO/WMS/StandardResolution';

/**
 * Creates fresh Leaflet raster base layer instances (OSM TMS + GUGiK WMS).
 */
export function createBaseLayers() {
  const osmLayer = L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    },
  );

  const gugikOrtoLayer = L.tileLayer.wms(GUGIK_ORTO_WMS_URL, {
    layers: 'Raster',
    format: 'image/jpeg',
    transparent: false,
    version: '1.3.0',
    maxZoom: 20,
    attribution:
      '&copy; <a href="https://www.geoportal.gov.pl/" target="_blank" rel="noopener noreferrer">GUGiK — Geoportal.gov.pl</a>',
  });

  return {
    osmLayer,
    gugikOrtoLayer,
    defaultLayer: osmLayer,
  };
}

/**
 * Builds localized layer dictionaries for L.control.layers while reusing
 * the existing layer instances attached to the map.
 */
export function buildLayerControlLabels(
  { osmLayer, gugikOrtoLayer, clusterGroup },
  lang = 'pl',
) {
  const { layers } = getTranslations(lang);

  const baseLayers = {
    [layers.osm]: osmLayer,
    [layers.gugikOrto]: gugikOrtoLayer,
  };

  const overlays = clusterGroup
    ? {
        [layers.courtsOverlay]: clusterGroup,
      }
    : {};

  return { baseLayers, overlays };
}

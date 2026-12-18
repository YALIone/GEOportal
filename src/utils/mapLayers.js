import L from 'leaflet';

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
 * Creates fresh Leaflet raster base layers and returns both the default layer
 * and the Polish-labeled dictionary for L.control.layers.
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

  const cartoLightLayer = L.tileLayer(
    'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    {
      subdomains: 'abcd',
      maxZoom: 20,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener noreferrer">CARTO</a>',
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

  const baseLayers = {
    OpenStreetMap: osmLayer,
    'Mapa jasna (CartoDB)': cartoLightLayer,
    'Ortofotomapa (GUGiK WMS)': gugikOrtoLayer,
  };

  return {
    defaultLayer: osmLayer,
    baseLayers,
  };
}

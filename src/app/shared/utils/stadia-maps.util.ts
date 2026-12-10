import { environment } from '../../../environments/environment';

export type StadiaMapStyle = 'osm_bright' | 'alidade_smooth_dark';

export const STADIA_MAP_ATTRIBUTION =
  '&copy; <a href="https://www.stadiamaps.com/" target="_blank">Stadia Maps</a> &copy; <a href="https://openmaptiles.org/" target="_blank">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

/** Tile URL for Leaflet; appends api_key when configured in environment. */
export function getStadiaTileUrl(style: StadiaMapStyle): string {
  const base = `https://tiles.stadiamaps.com/tiles/${style}/{z}/{x}/{y}{r}.{ext}`;
  const key = environment.stadiaMapsApiKey?.trim();
  return key ? `${base}?api_key=${encodeURIComponent(key)}` : base;
}

export function getStadiaTileUrlForTheme(theme: string): string {
  return getStadiaTileUrl(theme === 'dark' ? 'alidade_smooth_dark' : 'osm_bright');
}

export const STADIA_TILE_LAYER_OPTIONS = {
  minZoom: 0,
  maxZoom: 20,
  attribution: STADIA_MAP_ATTRIBUTION,
  ext: 'png' as const,
};

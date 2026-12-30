import type { GlobeMethods } from "react-globe.gl";
import SlippyMapGlobe from "three-slippy-map-globe";

const TILE_URL =
  "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8";
const FADE_MS = 500;

type CityView = { lat: number; lng: number; altitude: number; size: number; width: number; height: number };

function tileLevel({ lat, altitude, size }: CityView, fov: number) {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const visibleDegrees = (2 * altitude * Math.tan(radians(fov / 2)) * 180) / Math.PI;
  const pixelsPerDegree = (size * Math.min(2, window.devicePixelRatio)) / visibleDegrees;
  const level = Math.ceil(Math.log2((0.7 * pixelsPerDegree * Math.cos(radians(lat)) * 360) / 256));
  return Math.min(7, Math.max(5, level));
}

export function createCityTiles(globe: GlobeMethods) {
  const layer = new SlippyMapGlobe(globe.getGlobeRadius() * 1.002, {
    tileUrl: (x, y, level) => `${TILE_URL}/${level}/${y}/${x}.png`,
  });
  layer.curvatureResolution = 1;
  const { children } = layer as unknown as { children: any[] };
  const [backing] = children;
  globe.scene().add(layer);

  return {
    load(view: CityView) {
      const camera = globe.camera().clone();
      const { x, y, z } = globe.getCoords(view.lat, view.lng, view.altitude);
      camera.position.set(x, y, z);
      camera.lookAt(0, 0, 0);
      camera.setViewOffset(
        view.size, view.size, (view.size - view.width) / 2, (view.size - view.height) / 2, view.width, view.height
      );
      layer.minLevel = layer.maxLevel = tileLevel(view, camera.fov);
      layer.updatePov(camera);
    },
    fade(shown: boolean, elapsed: number) {
      for (const tile of children) {
        if (tile === backing) continue;
        const opacity = (tile.userData.opacity ?? 0) + (shown ? elapsed : -elapsed) / FADE_MS;
        tile.userData.opacity = Math.min(1, Math.max(0, opacity));
        tile.visible = tile.userData.opacity > 0;
        tile.material.transparent = true;
        tile.material.opacity = tile.userData.opacity;
      }
    },
    clear() {
      layer.clearTiles();
    },
    dispose() {
      layer.clearTiles();
      globe.scene().remove(layer);
    },
  };
}

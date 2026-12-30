import type { GlobeMethods } from "react-globe.gl";
import SlippyMapGlobe from "three-slippy-map-globe";

const TILE_URL =
  "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8";
const FADE_MS = 500;
const PREPARE_PER_FRAME = 2;
const REVEAL_PER_FRAME = 4;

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
  globe.scene().add(layer);

  let city = { x: 0, y: 0, z: 0 };
  let waiting: any[] = []; // downloaded, not on the GPU yet
  let ready: any[] = []; // on the GPU, nearest to the city first
  let compiled = false;

  // the library shows a tile as soon as it downloads, so hide it and get it ready first
  const group = layer as unknown as { add: (tile: any) => unknown };
  const add = group.add.bind(layer);
  group.add = (tile) => {
    tile.visible = false;
    tile.material.transparent = true;
    tile.material.opacity = 0;
    tile.geometry.computeBoundingSphere();
    tile.userData = { opacity: 0, distance: tile.geometry.boundingSphere.center.distanceTo(city) };
    const queue = () => waiting.push(tile);
    tile.material.map.image.decode().then(queue, queue);
    return add(tile);
  };

  function prepare() {
    waiting = waiting.filter((tile) => tile.parent === layer);
    for (const tile of waiting.splice(0, PREPARE_PER_FRAME)) {
      const renderer = globe.renderer();
      if (!compiled) {
        // build the tile shader in the background now, not when the first tile appears
        compiled = true;
        renderer.compileAsync(tile, globe.camera(), globe.scene());
      }
      renderer.initTexture(tile.material.map);
      ready.push(tile);
      ready.sort((a, b) => a.userData.distance - b.userData.distance);
    }
  }

  return {
    load(view: CityView) {
      const camera = globe.camera().clone();
      const { x, y, z } = globe.getCoords(view.lat, view.lng, view.altitude);
      camera.position.set(x, y, z);
      city = globe.getCoords(view.lat, view.lng, 0);
      camera.lookAt(0, 0, 0);
      camera.setViewOffset(
        view.size, view.size, (view.size - view.width) / 2, (view.size - view.height) / 2, view.width, view.height
      );
      layer.minLevel = layer.maxLevel = tileLevel(view, camera.fov);
      layer.updatePov(camera);
    },
    fade(shown: boolean, elapsed: number) {
      prepare();
      let revealed = 0;
      for (const tile of ready) {
        const { opacity } = tile.userData;
        if (shown && opacity === 0 && ++revealed > REVEAL_PER_FRAME) break;
        tile.userData.opacity = Math.min(1, Math.max(0, opacity + (shown ? elapsed : -elapsed) / FADE_MS));
        tile.visible = tile.userData.opacity > 0;
        tile.material.opacity = tile.userData.opacity;
      }
    },
    clear() {
      waiting = [];
      ready = [];
      layer.clearTiles();
    },
    dispose() {
      layer.clearTiles();
      globe.scene().remove(layer);
    },
  };
}

"use client";
import { useEffect, useRef, useState } from "react";
import GlobeGL, { type GlobeMethods } from "react-globe.gl";
import { createCityTiles } from "./cityTiles";
import type { GlobeView } from "./Globe";

const TRANSITION_MS = 2400;
const SMOOTH_FRAME_MS = 40;
const MAX_WAIT_MS = 500;
const headerHeight = (width: number, height: number) => (height > width ? height * 0.36 : 180);
const HOME_ALTITUDE = 2.5;
const CITY_ALTITUDE = 0.4;

type Pose = { size: number; centerY: number; altitude: number; lat: number; lng: number };

function targetPose(focus: GlobeView["focus"], from: Pose, width: number, height: number, fov: number): Pose {
  if (focus) {
    const turn = ((((focus.lon - from.lng + 180) % 360) + 360) % 360) - 180;
    return {
      size: Math.max(width, height),
      centerY: height / 2,
      altitude: CITY_ALTITUDE,
      lat: focus.lat,
      lng: from.lng + turn,
    };
  }
  if (height > width) {
    // portrait: wider than the screen, with its top edge halfway down
    const size = Math.min(width * 2.6, 1760);
    const pose = { size, centerY: 0, altitude: HOME_ALTITUDE, lat: 0, lng: from.lng };
    return { ...pose, centerY: Math.min(height, height / 2 - topEdge(pose, fov)) };
  }
  return {
    size: Math.max(320, Math.min(width * 1.5, (height - 352) * 3, 1760)),
    centerY: height,
    altitude: HOME_ALTITUDE,
    lat: 0,
    lng: from.lng,
  };
}

function mixPose(from: Pose, to: Pose, t: number): Pose {
  const mix = (a: number, b: number) => a + (b - a) * t;
  return {
    size: mix(from.size, to.size),
    centerY: mix(from.centerY, to.centerY),
    altitude: mix(from.altitude, to.altitude),
    lat: mix(from.lat, to.lat),
    lng: mix(from.lng, to.lng),
  };
}

function topEdge(pose: Pose, fov: number) {
  const radius = pose.size / 2 / Math.tan((fov * Math.PI) / 360) / Math.sqrt((1 + pose.altitude) ** 2 - 1);
  return pose.centerY - radius;
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

export default function GlobeCanvas({ focus, onHeaderCovered }: GlobeView & { onHeaderCovered: (covered: boolean) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const globe = useRef<GlobeMethods | undefined>(undefined);
  const tiles = useRef<ReturnType<typeof createCityTiles> | null>(null);
  const pose = useRef<Pose | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [texture] = useState(() =>
    window.matchMedia("(min-width: 1024px)").matches ? "/textures/earth-night-8k.jpg" : "/textures/earth-night-4k.jpg"
  );
  const [arrivedAt, setArrivedAt] = useState<GlobeView["focus"]>(null);
  const showDot = focus !== null && arrivedAt === focus;
  const mounted = size.width > 0 && size.height > 0;

  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setSize({ width: Math.floor(entry.contentRect.width), height: Math.floor(entry.contentRect.height) })
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mounted || !globe.current) return;
    const layer = createCityTiles(globe.current);
    tiles.current = layer;
    return () => {
      layer.dispose();
      tiles.current = null;
    };
  }, [mounted]);

  useEffect(() => {
    if (!mounted || !focus) return;
    const { width, height } = size;
    tiles.current?.load({
      lat: focus.lat, lng: focus.lon, altitude: CITY_ALTITUDE, size: Math.max(width, height), width, height,
    });
  }, [mounted, focus, size]);

  useEffect(() => {
    const el = container.current;
    const instance = globe.current;
    if (!mounted || !el || !instance) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const controls = instance.controls();
    controls.autoRotate = false;
    controls.autoRotateSpeed = 0.2;

    const { lat, lng } = instance.pointOfView();
    const from: Pose = pose.current
      ? { ...pose.current, lat, lng }
      : { size: 0, centerY: 0, altitude: HOME_ALTITUDE, lat, lng };
    const duration = pose.current && !reduceMotion ? TRANSITION_MS : 0;
    const start = performance.now();
    let arrived = false;
    let cleared = false;
    if (focus) onHeaderCovered(true);
    let frame = 0;
    let last = start;
    let elapsed = 0;
    let smoothFrames = 0;
    let flying = false;

    function update() {
      const width = el!.clientWidth;
      const height = el!.clientHeight;
      const now = performance.now();
      const delta = now - last;
      last = now;
      if (flying) {
        // after a freeze, carry on from here instead of jumping ahead
        elapsed += Math.min(delta, SMOOTH_FRAME_MS);
      } else {
        // the new page is still rendering, so wait for it to settle before taking off
        smoothFrames = delta > 0 && delta < SMOOTH_FRAME_MS ? smoothFrames + 1 : 0;
        flying = smoothFrames >= 3 || now - start > MAX_WAIT_MS;
      }
      const progress = duration ? Math.min(1, elapsed / duration) : 1;
      const camera = instance!.camera();
      const next = mixPose(from, targetPose(focus, from, width, height, camera.fov), easeInOut(progress));
      pose.current = next;

      if (!arrived) {
        instance!.pointOfView({ lat: next.lat, lng: next.lng, altitude: next.altitude });
        if (progress === 1) {
          arrived = true;
          setArrivedAt(focus);
          if (!focus) tiles.current?.clear();
          controls.autoRotate = !focus && !reduceMotion;
        }
      }
      tiles.current?.fade(focus !== null && arrived, delta);

      if (!focus && !cleared && (progress === 1 || topEdge(next, camera.fov) > headerHeight(width, height))) {
        cleared = true;
        onHeaderCovered(false);
      }
      camera.setViewOffset(next.size, next.size, (next.size - width) / 2, next.size / 2 - next.centerY, width, height);
      frame = requestAnimationFrame(update);
    }

    update();
    return () => cancelAnimationFrame(frame);
  }, [mounted, focus, onHeaderCovered]);

  return (
    <div ref={container} className="relative h-full w-full">
      {mounted && (
        <GlobeGL
          ref={globe}
          width={size.width}
          height={size.height}
          backgroundColor="rgba(0,0,0,0)"
          globeImageUrl={texture}
          atmosphereColor="#778DA9"
          enablePointerInteraction={false}
        />
      )}
      <div className={`absolute left-1/2 top-1/2 -translate-1/2 transition-opacity ${showDot ? "opacity-100 duration-700" : "opacity-0 duration-150"}`}>
        <span className="relative block h-5 w-5 rounded-full bg-4 shadow-[0_0_10px_2px_var(--color-3),0_0_28px_10px_--alpha(var(--color-3)/55%)]" />
        <span className="absolute left-full top-1/2 ml-5 w-max max-w-[calc(50vw-3rem)] -translate-y-1/2 glass px-4 py-2 text-[max(1rem,var(--text-paragraph))] font-semibold leading-tight text-4 wrap-anywhere">
          {arrivedAt?.name}
        </span>
      </div>
    </div>
  );
}

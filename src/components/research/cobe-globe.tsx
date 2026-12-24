"use client";

import createGlobe, { type Arc, type Globe } from "cobe";
import type { MotionValue } from "motion/react";
import { useEffect, useRef, type CSSProperties, type PointerEvent } from "react";
import { journeyCategories, journeyRoutes, researchLocations, type JourneyFilter, type ResearchLocation } from "@/data/research-locations";

const radians = Math.PI / 180;
const origin = researchLocations[0];
const turn = 2 * Math.PI;
const particleTrail: [number, number, number] = [0.66, 0.43, 0.35];
const particleHead: [number, number, number] = [0.95, 0.69, 0.56];
const clampTilt = (theta: number) => Math.max(-1.2, Math.min(1.2, theta));

export function cameraFor(location: ResearchLocation) {
  const [latitude, longitude] = location.coordinates;
  return {
    phi: (-longitude - 90) * radians,
    theta: latitude * radians,
  };
}

export type GlobeCameraFrame = ReturnType<typeof cameraFor> & {
  scale: number;
  routeIndex: number;
  routeProgress: number;
};

type GlobeProps = {
  location: ResearchLocation;
  flat: boolean;
  filter: JourneyFilter;
  onSelect?: (stop: ResearchLocation) => void;
  camera?: MotionValue<GlobeCameraFrame>;
  focusRequest: number;
  onUnavailable: () => void;
};

export default function CobeGlobe({ location, flat, filter, focusRequest, onSelect, onUnavailable, camera }: GlobeProps) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const controller = useRef<{
    focus: (location: ResearchLocation, flat: boolean, filter: JourneyFilter) => void;
    rotate: (dx: number, dy: number) => void;
  } | null>(null);

  useEffect(() => {
    const element = canvas.current;
    const wrapper = stage.current;
    if (!element || !wrapper) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const context = { alpha: true, antialias: true };
    let globe: Globe;
    let frame = 0;
    let current = { ...cameraFor(origin), flatten: 0 };
    let target = { ...current };
    let selected = origin;
    let category: JourneyFilter = "all";
    const dim: [number, number, number] = [0.22, 0.19, 0.32];
    let last = 0;
    let arcProgress = 1;
    let size = 0;

    try {
      if ((!camera && !CSS.supports("top", "anchor(center)")) ||
          (!element.getContext("webgl2", context) && !element.getContext("webgl", context))) {
        onUnavailable();
        return;
      }

      size = Math.max(1, Math.round(wrapper.clientWidth));
      globe = createGlobe(element, {
        width: size,
        height: size,
        devicePixelRatio: 1,
        ...current,
        dark: 1,
        diffuse: 1.7,
        mapSamples: 22000,
        mapBrightness: 8,
        mapBaseBrightness: 0.075,
        baseColor: [0.44, 0.36, 0.96],
        markerColor: [0.83, 0.95, 1],
        glowColor: [0.39, 0.26, 0.97],
        arcColor: [0.67, 0.9, 1],
        arcWidth: 0.7,
        arcHeight: 0.15,
        markerElevation: 0.025,
        markerSurface: 0,
        scale: 0.86,
        context,
      });
    } catch {
      onUnavailable();
      return;
    }

    function requestDraw() {
      if (!frame) {
        last = 0;
        frame = requestAnimationFrame(render);
      }
    }

    function render(time: number) {
      frame = 0;
      const elapsed = last ? Math.min(48, time - last) : 16;
      last = time;
      const snap = reducedMotion.matches;
      const ease = snap ? 1 : 1 - Math.exp(-elapsed / 155);
      const change = {
        phi: target.phi - current.phi,
        theta: target.theta - current.theta,
        flatten: target.flatten - current.flatten,
      };
      current = {
        phi: current.phi + change.phi * ease,
        theta: current.theta + change.theta * ease,
        flatten: current.flatten + change.flatten * ease,
      };
      arcProgress = snap ? 1 : Math.min(1, arcProgress + elapsed / 520);
      const guided = camera?.get();
      if (guided) current = { phi: guided.phi, theta: guided.theta, flatten: 0 };

      globe.update({
        width: size,
        height: size,
        ...current,
        scale: guided?.scale ?? 0.86 + current.flatten * 0.13,
        markers: researchLocations.map((stop) => ({
          id: camera ? undefined : stop.id,
          location: stop.coordinates,
          size: selected.id === stop.id ? 0.028 : 0.013,
          color: category === "all" || category === stop.category ? [...journeyCategories[stop.category].rgb] : dim,
        })),
        arcs: journeyRoutes.flatMap<Arc>(({ from, to }, index) => {
          const related = category === "all" || category === from.category || category === to.category;
          const color = journeyCategories[category === "all" ? to.category : category].rgb;
          const activeLeg = to.id === selected.id;

          const progress = guided
            ? index < guided.routeIndex ? 1 : index === guided.routeIndex ? guided.routeProgress : 0
            : activeLeg ? arcProgress : 1;

          const route: Arc = {
            from: from.coordinates,
            to: to.coordinates,
            progress,
            color: guided ? particleTrail : related ? color.map((channel) => channel * (activeLeg ? 0.83 : 0.57)) as [number, number, number] : dim,
          };

          if (guided?.routeIndex === index && progress > 0) {
            return [route, {
              ...route,
              color: particleHead,
              progress: [Math.max(0, progress - 0.13), progress],
            }];
          }

          return guided && progress === 0 ? [] : [route];
        }),
      });

      if (!camera && !snap && (Math.abs(change.phi) + Math.abs(change.theta) + Math.abs(change.flatten) > 0.001 || arcProgress < 1)) {
        frame = requestAnimationFrame(render);
      }
    }

    controller.current = {
      focus(stop, flatMap, nextFilter) {
        const next = cameraFor(stop);
        const phi = current.phi + Math.atan2(Math.sin(next.phi - current.phi), Math.cos(next.phi - current.phi));
        target = { ...next, phi, flatten: flatMap ? 1 : 0 };
        if (selected.id !== stop.id) arcProgress = 0;
        selected = stop;
        category = nextFilter;
        requestDraw();
      },
      rotate(dx, dy) {
        target.phi = current.phi + dx;
        target.theta = clampTilt(current.theta + dy);
        current = { ...current, phi: target.phi % turn, theta: target.theta };
        target.phi = current.phi;
        requestDraw();
      },
    };

    const observer = new ResizeObserver(([entry]) => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);
      size = Math.max(1, Math.round(entry.contentRect.width * pixelRatio));
      requestDraw();
    });
    observer.observe(wrapper);
    const contextLost = (event: Event) => {
      event.preventDefault();
      onUnavailable();
    };
    element.addEventListener("webglcontextlost", contextLost);
    const unsubscribe = camera?.on("change", requestDraw);
    requestDraw();

    return () => {
      unsubscribe?.();
      controller.current = null;
      observer.disconnect();
      element.removeEventListener("webglcontextlost", contextLost);
      cancelAnimationFrame(frame);
      globe.destroy();
      const cobeWrapper = element.parentElement;
      if (cobeWrapper && cobeWrapper !== wrapper && cobeWrapper.parentElement === wrapper) {
        wrapper.insertBefore(element, cobeWrapper);
        cobeWrapper.remove();
      }
    };
  }, [camera, onUnavailable]);

  useEffect(() => {
    controller.current?.focus(location, flat, filter);
  }, [location, flat, filter, focusRequest]);

  function move(event: PointerEvent<HTMLCanvasElement>) {
    const start = drag.current;
    if (start?.id !== event.pointerId) return;
    controller.current?.rotate((event.clientX - start.x) / 145, (event.clientY - start.y) / 175);
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  return (
    <div ref={stage} className="cobe-stage relative aspect-square w-full">
      <canvas
        ref={canvas}
        aria-hidden="true"
        className={camera ? "absolute inset-0 size-full" : "absolute inset-0 size-full touch-pan-y cursor-grab active:cursor-grabbing"}
        onPointerDown={(event) => {
          if (camera || event.button !== 0) return;
          drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={move}
        onLostPointerCapture={() => { drag.current = null; }}
      />
      {!camera && researchLocations.map((stop) => (
        <button
          key={stop.id}
          type="button"
          data-marker={stop.id}
          data-category={stop.category}
          data-dimmed={filter !== "all" && filter !== stop.category}
          aria-label={`Explore ${stop.city}`}
          title={stop.city}
          aria-pressed={stop.id === location.id}
          tabIndex={-1}
          className="journey-marker"
          style={{
            positionAnchor: `--cobe-${stop.id}`,
            "--marker-visibility": `var(--cobe-visible-${stop.id}, hidden)`,
          } as CSSProperties}
          onClick={() => onSelect?.(stop)}
        >
          <span className="journey-marker-leader" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

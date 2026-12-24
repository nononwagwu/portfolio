"use client";

import { ArrowDown, MapPin, Pause, Play } from "lucide-react";
import { useMotionValue } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { journeyCategories, researchLocations, type ResearchLocation } from "@/data/research-locations";
import CobeGlobe, { cameraFor, type GlobeCameraFrame } from "./cobe-globe";

const transitionLines: Record<string, string> = {
  buffalo: "From my school years in Port Harcourt to studying computer science in Buffalo.",
  chicago: "From campus in Buffalo to the engineering community at NSBE in Chicago.",
  providence: "From exploring engineering careers at NSBE to testing machine learning models for cardiovascular research.",
  baltimore: "While my Google Research internship was underway, I returned to NSBE in Baltimore.",
  "newport-news": "From modeling cardiovascular risk to studying how detectors shape measurements in particle physics.",
  houston: "Later that year, I represented Canisius at AfroTech and explored careers across the technology industry.",
};

const opening = { phi: cameraFor(researchLocations[0]).phi - 0.48, theta: 0.2, scale: 0.98 };
const steps = researchLocations.map((stop, index) => {
  const start = index === 0 ? 0.16 : 1.16 + (index - 1) + (index > 1 ? 0.55 : 0);
  return {
    stop,
    start,
    arrival: start + (index === 0 ? 0.48 : stop.id === "buffalo" ? 0.9 : 0.36),
    camera: { ...cameraFor(stop), scale: 1.09 },
  };
});
const exitStart = 1.16 + (steps.length - 1) + 0.55;
const scrollUnits = exitStart + 0.65;
const notePrompts: Record<string, string> = {
  buffalo: "What surprised me",
  providence: "What went wrong",
  houston: "What I learned",
};
const staticQuery = "(prefers-reduced-motion: reduce), (max-height: 510px)";

function subscribeToStatic(callback: () => void) {
  const media = window.matchMedia(staticQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

const isStatic = () => window.matchMedia(staticQuery).matches;
const onServer = () => true;
const clamp = (value: number) => Math.max(0, Math.min(1, value));

function interpolate(from: typeof opening, to: typeof opening, progress: number) {
  const eased = progress * progress * (3 - 2 * progress);
  const delta = to.phi - from.phi;
  return {
    phi: from.phi + Math.atan2(Math.sin(delta), Math.cos(delta)) * eased,
    theta: from.theta + (to.theta - from.theta) * eased,
    scale: from.scale + (to.scale - from.scale) * eased,
  };
}

type Scene = { phase: "opening" | "transition" | "stop" | "exit"; index: number };
const openingScene: Scene = { phase: "opening", index: 0 };

function Milestone({ stop }: { stop: ResearchLocation }) {
  const note = notePrompts[stop.id];

  return (
    <div className="scroll-milestone-and-note">
      <article className="scroll-milestone">
        <p className="scroll-milestone-place" style={{ color: journeyCategories[stop.category].color }}>
          <MapPin size={15} aria-hidden /> {stop.city} <span aria-hidden="true">·</span> {stop.dates}
        </p>
        <h2 className="display-type">{stop.chapter}</h2>
        <p className="scroll-milestone-name">
          {stop.logo && <Image src={stop.logo} alt="" width={22} height={22} />}
          {stop.name}
        </p>
        <p className="scroll-milestone-summary">{stop.summary}</p>
        {stop.link && (
          <Link href={stop.link.href} className="scroll-milestone-link">
            {stop.link.label}
          </Link>
        )}
      </article>
      {note && (
        <aside className="portfolio-margin-note" aria-label={`Margin note: ${note}`}>
          <span className="portfolio-note-title">{note}</span>
          <span className="portfolio-note-pending">[Add your note here]</span>
        </aside>
      )}
    </div>
  );
}

function Opening({ name, id }: { name: string; id: string }) {
  return (
    <div className="scroll-opening">
      <p className="scroll-story-name">{name}</p>
      <h1 id={id} className="display-type">From particle tracks to <span>human decisions.</span></h1>
      <p className="scroll-opening-roots"><span className="nigeria-flag" aria-hidden="true" /> Port Harcourt, Nigeria · Buffalo, NY</p>
    </div>
  );
}

export default function ScrollJourney({ name }: { name: string }) {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLProgressElement>(null);
  const sceneRef = useRef(openingScene);
  const rotation = useRef(0);
  const [scene, setScene] = useState(openingScene);
  const [paused, setPaused] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const staticMode = useSyncExternalStore(subscribeToStatic, isStatic, onServer);
  const camera = useMotionValue<GlobeCameraFrame>({ ...opening, routeIndex: -1, routeProgress: 0 });
  const showStatic = useCallback(() => setUnavailable(true), []);
  const stop = steps[scene.index].stop;

  useEffect(() => {
    const element = track.current;
    const sticky = stage.current;
    const header = document.getElementById("site-header");
    if (!element || !sticky || staticMode || unavailable) return;

    let frame = 0;
    let previous = 0;
    let visible = true;
    let top = 0;
    let pixelsPerUnit = 1;
    let trackTop = 0;
    let lastUnits = Number.NaN;

    function request() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
    }

    function measure() {
      if (!element || !sticky) return;
      top = header?.offsetHeight ?? 0;
      element.style.setProperty("--intro-top", `${top}px`);
      pixelsPerUnit = Math.max(1, (element.offsetHeight - sticky.offsetHeight) / scrollUnits);
      trackTop = element.getBoundingClientRect().top + window.scrollY;
      request();
    }

    function draw(time: number) {
      frame = 0;
      if (!sticky) return;
      const units = Math.min(scrollUnits, Math.max(0, (window.scrollY + top - trackTop) / pixelsPerUnit));
      const rotating = units === 0 && visible && !paused;
      if (units === lastUnits && !rotating) return;
      lastUnits = units;
      if (rotating) {
        rotation.current += previous ? Math.min(32, time - previous) * 0.00014 : 0;
      }
      previous = time;
      const index = Math.max(0, steps.findLastIndex((step) => units >= step.start));
      const step = steps[index];
      const legLength = step.arrival - step.start;
      const leg = clamp((units - step.start) / legLength);
      const arrivalFade = index === 0 ? step.start : step.start + 0.83 * legLength;
      const exit = clamp((units - exitStart) / (scrollUnits - exitStart));
      const phase = units < steps[0].start ? "opening" : exit > 0 ? "exit" : leg < 0.83 && index > 0 ? "transition" : "stop";
      const introAngle = { ...opening, phi: opening.phi + rotation.current };
      const previousCamera = index === 0 ? introAngle : steps[index - 1].camera;
      const position = interpolate(previousCamera, step.camera, leg);

      if (sceneRef.current.phase !== phase || sceneRef.current.index !== index) {
        sceneRef.current = { phase, index };
        setScene(sceneRef.current);
      }

      const zoomOut = index > 0 ? Math.sin(Math.PI * leg) * (index === 1 ? 0.14 : 0.095) : 0;
      camera.set({ ...position, scale: (position.scale - zoomOut) * (1 - 0.71 * exit), routeIndex: index - 1, routeProgress: leg });

      let detailOpacity = 1 - exit;
      if (phase === "opening") detailOpacity = clamp((steps[0].start - units) / 0.055);
      if (phase === "transition") detailOpacity = Math.min(clamp(leg / 0.16), clamp((0.83 - leg) / 0.13));
      if (phase === "stop") {
        const next = steps[index + 1]?.start;
        detailOpacity = Math.min(clamp((units - arrivalFade) / 0.12), next === undefined ? 1 : clamp((next - units) / 0.09));
      }

      sticky.style.setProperty("--intro-globe-opacity", String(1 - exit));
      sticky.style.setProperty("--intro-detail-opacity", String(detailOpacity));
      if (progress.current) progress.current.value = units;

      if (rotating) request();
    }

    const resize = new ResizeObserver(measure);
    resize.observe(element);
    if (header) resize.observe(header);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      previous = 0;
      request();
    });
    intersection.observe(sticky);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", measure);
    document.addEventListener("visibilitychange", request);
    measure();

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", measure);
      document.removeEventListener("visibilitychange", request);
    };
  }, [camera, paused, staticMode, unavailable]);

  return (
    <section
      ref={track}
      id="hero"
      className="story-hero scroll-journey"
      data-static={unavailable || undefined}
      style={{ "--intro-scroll-units": scrollUnits } as CSSProperties}
    >
      <div ref={stage} className="scroll-journey-stage" data-phase={scene.phase}>
        <div className="site-shell scroll-journey-toolbar">
          <a className="story-back" href="#work">Skip intro <ArrowDown size={15} aria-hidden /></a>
          {scene.phase === "opening" && (
            <button className="journey-play" type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Resume globe rotation" : "Pause globe rotation"}>
              {paused ? <Play size={14} aria-hidden /> : <Pause size={14} aria-hidden />}
            </button>
          )}
        </div>
        <div className="site-shell scroll-journey-body">
          <div className="scroll-journey-visual">
            {!staticMode && !unavailable && (
              <CobeGlobe
                camera={camera}
                location={stop}
                flat={false}
                filter="all"
                focusRequest={0}
                onUnavailable={showStatic}
              />
            )}
          </div>
          <div className="scroll-journey-copy">
            {scene.phase === "opening" && <Opening name={name} id="journey-opening-title" />}
            {scene.phase === "transition" && (
              <p key={stop.id} className="scroll-transition display-type">{transitionLines[stop.id]}</p>
            )}
            {(scene.phase === "stop" || scene.phase === "exit") && <Milestone key={stop.id} stop={stop} />}
          </div>
        </div>
        <div className="site-shell scroll-journey-footer">
          <p className="scroll-progress-label">
            {scene.phase === "opening" ? "Scroll to explore" : `${scene.index + 1} of ${steps.length} · ${stop.shortCity}`}
          </p>
          <progress ref={progress} value={0} max={scrollUnits} aria-label="Journey progress" />
        </div>
      </div>
      <div className="site-shell scroll-journey-static">
        <Opening name={name} id="journey-static-title" />
        <a className="story-back mt-5" href="#work">Skip intro <ArrowDown size={15} aria-hidden /></a>
        <ol>
          {steps.map(({ stop }) => (
            <li key={stop.id}>
              {transitionLines[stop.id] && <p className="scroll-static-transition">{transitionLines[stop.id]}</p>}
              <Milestone stop={stop} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

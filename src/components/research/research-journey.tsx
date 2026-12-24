"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight, Crosshair, Globe2, Map, MapPin, Move, Pause, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";
import { journeyCategories, researchLocations, type JourneyFilter, type ResearchLocation } from "@/data/research-locations";
import CobeGlobe from "./cobe-globe";

const FallbackGlobe = dynamic(() => import("./research-globe"));
const filters = [
  { id: "all", label: "All" },
  { id: "education", label: journeyCategories.education.label },
  { id: "research", label: journeyCategories.research.label },
  { id: "conferences", label: journeyCategories.conferences.label },
] as const;
const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(callback: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

const hasReducedMotion = () => window.matchMedia(motionQuery).matches;
const preferStillOnServer = () => true;

export default function ResearchJourney() {
  const [location, setLocation] = useState(researchLocations[0]);
  const [filter, setFilter] = useState<JourneyFilter>("all");
  const [flat, setFlat] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [playing, setPlaying] = useState<boolean | null>(null);
  const [inView, setInView] = useState(false);
  const [focusRequest, setFocusRequest] = useState(0);
  const reducedMotion = useSyncExternalStore(subscribeToMotion, hasReducedMotion, preferStillOnServer);
  const section = useRef<HTMLElement>(null);
  const activeStop = useRef<HTMLButtonElement>(null);
  const showFallback = useCallback(() => setFallback(true), []);
  const autoplay = playing ?? !reducedMotion;

  useEffect(() => {
    const element = section.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= 0.25), { threshold: 0.25 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!autoplay || !inView) return;
    const timer = window.setTimeout(() => {
      if (document.hidden) return;
      const visibleStops = researchLocations.filter((stop) => filter === "all" || stop.category === filter);
      const index = visibleStops.indexOf(location);
      setLocation(visibleStops[(index + 1) % visibleStops.length]);
    }, 6500);
    const restartOnReturn = () => {
      if (!document.hidden) setFocusRequest((request) => request + 1);
    };
    document.addEventListener("visibilitychange", restartOnReturn);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", restartOnReturn);
    };
  }, [autoplay, inView, location, filter, focusRequest]);

  useEffect(() => {
    const button = activeStop.current;
    const track = button?.parentElement;
    if (!button || !track) return;
    const left = button.offsetLeft - track.clientLeft;
    const right = left + button.offsetWidth;
    if (left >= track.scrollLeft && right <= track.scrollLeft + track.clientWidth) return;
    track.scrollTo({ left: left - 12, behavior: reducedMotion ? "instant" : "smooth" });
  }, [location, reducedMotion]);

  function select(stop: ResearchLocation) {
    setPlaying(false);
    setLocation(stop);
    setFocusRequest((request) => request + 1);
  }

  function setCategory(category: JourneyFilter) {
    setPlaying(false);
    setFilter(category);
    if (category !== "all" && location.category !== category) {
      const firstMatch = researchLocations.find((stop) => stop.category === category);
      if (firstMatch) setLocation(firstMatch);
    }
  }

  function setView(next: boolean) {
    setPlaying(false);
    setFlat(next);
  }

  const category = journeyCategories[location.category];

  return (
    <section ref={section} className="journey" aria-labelledby="journey-title">
      <div className="journey-toolbar">
        <h2 id="journey-title" className="flex items-center gap-2.5">
          <Crosshair size={15} aria-hidden /> My Journey
        </h2>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className="journey-play"
            aria-label={autoplay ? "Pause journey" : "Play journey"}
            title={autoplay ? "Pause journey" : "Play journey"}
            onClick={() => setPlaying(!autoplay)}
          >
            {autoplay ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}
          </button>
          <div className="journey-modes" role="group" aria-label="Map display">
            <button type="button" aria-pressed={!flat} onClick={() => setView(false)}><Globe2 size={14} aria-hidden /> Globe</button>
            <button type="button" aria-pressed={flat} onClick={() => setView(true)}><Map size={14} aria-hidden /> Map</button>
          </div>
        </div>
      </div>
      <div
        className="journey-map"
        onPointerEnter={(event) => { if (event.pointerType === "mouse") setPlaying(false); }}
        onPointerDown={() => setPlaying(false)}
        onFocusCapture={() => setPlaying(false)}
      >
        {fallback ? (
          <FallbackGlobe location={location} filter={filter} flat={flat} onSelect={select} />
        ) : (
          <>
            <div className="journey-orbit" aria-hidden="true" />
            <CobeGlobe
              location={location}
              filter={filter}
              flat={flat}
              focusRequest={focusRequest}
              onSelect={select}
              onUnavailable={showFallback}
            />
            {!flat && <span className="journey-drag"><Move size={13} aria-hidden /> Drag to rotate</span>}
          </>
        )}
      </div>
      <div className="journey-filters" role="group" aria-label="Filter journey by experience" onFocusCapture={() => setPlaying(false)}>
        {filters.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            data-category={id}
            aria-pressed={filter === id}
            onClick={() => setCategory(id)}
          >
            {id !== "all" && <span className="journey-stop-dot" aria-hidden="true" />}
            {label}
          </button>
        ))}
      </div>
      <div className="journey-controls" role="group" aria-label="Journey timeline" onFocusCapture={() => setPlaying(false)}>
        {researchLocations.map((stop) => (
          <button
            key={stop.id}
            type="button"
            ref={location.id === stop.id ? activeStop : undefined}
            data-category={stop.category}
            data-dimmed={filter !== "all" && filter !== stop.category}
            aria-label={`${stop.shortCity}, ${stop.name}, ${stop.dates}`}
            title={`${stop.name} · ${stop.dates}`}
            aria-pressed={location.id === stop.id}
            onClick={() => select(stop)}
            className={cn("journey-stop", location.id === stop.id && "journey-stop-active")}
          >
            <span className="journey-stop-dot" aria-hidden="true" />
            <span>{stop.shortCity}<small>{stop.year}</small></span>
          </button>
        ))}
      </div>
      <div className="journey-caption" id="journey-milestone">
        <div className="journey-chapter" aria-live={autoplay ? "off" : "polite"} aria-atomic="true">
          <div className="journey-city" style={{ color: category.color }}>
            <MapPin size={13} aria-hidden />
            <span>{location.city}</span>
            <span aria-hidden="true">·</span>
            <span>{location.dates}</span>
          </div>
          <h3>{location.chapter}</h3>
          <div className="journey-institution">
            {location.logo && <Image src={location.logo} alt="" width={20} height={20} />}
            <span>{location.name}</span>
          </div>
          <p>{location.summary}</p>
          {location.photo && (
            <Image src={location.photo.src} alt={location.photo.alt} width={300} height={180} className="mt-2 rounded-lg" />
          )}
        </div>
        {location.link && (
          <Link href={location.link.href} className="journey-link" aria-label={location.link.label} title={location.link.label} onFocus={() => setPlaying(false)}>
            <ArrowRight size={22} aria-hidden />
          </Link>
        )}
      </div>
    </section>
  );
}

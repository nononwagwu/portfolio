"use client";

import { useEffect, useRef } from "react";
import {
  GlobeChart,
  GlobeFeature,
  GlobeGraticule,
  GlobeMarker,
  GlobeSphere,
  GlobeTooltip,
  useGlobe,
} from "@/components/charts/globe";
import { useGlobeStable } from "@/components/charts/globe/globe-context";
import { journeyCategories, journeyRoutes, researchLocations, type JourneyFilter, type ResearchLocation } from "@/data/research-locations";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import world from "world-atlas/countries-110m.json";

const topology = world as unknown as Topology<{ countries: GeometryCollection }>;
const countries = feature(topology, topology.objects.countries);

function coordinates(location: ResearchLocation): [number, number] {
  return [location.coordinates[1], location.coordinates[0]];
}

function JourneyLayers({ location, filter, flat }: { location: ResearchLocation; filter: JourneyFilter; flat: boolean }) {
  const { focusPoint } = useGlobe();
  const focus = useRef(focusPoint);
  const { registerDrawer } = useGlobeStable();
  const lines = useRef<SVGGElement>(null);

  useEffect(() => { focus.current = focusPoint; }, [focusPoint]);
  useEffect(() => {
    focus.current(coordinates(location), location.id, flat ? 1.2 : 1.04);
  }, [location, flat]);

  useEffect(() => registerDrawer(({ path }) => {
    for (const [index, line] of Array.from(lines.current?.children ?? []).entries()) {
      const { from, to } = journeyRoutes[index];
      line.setAttribute("d", path({
        type: "LineString",
        coordinates: [coordinates(from), coordinates(to)],
      }) ?? "");
    }
  }), [registerDrawer]);

  return (
    <>
      <g ref={lines} fill="none" strokeWidth={1} pointerEvents="none" aria-hidden="true">
        {journeyRoutes.map(({ from, to }) => {
          const related = filter === "all" || filter === from.category || filter === to.category;

          return <path key={to.id} stroke={journeyCategories[filter === "all" ? to.category : filter].color} opacity={related ? 0.55 : 0.18} />;
        })}
      </g>
      {researchLocations.map((stop) => (
        <GlobeMarker
          key={stop.id}
          id={stop.id}
          coordinates={coordinates(stop)}
          label={stop.city}
          color={filter === "all" || filter === stop.category ? journeyCategories[stop.category].color : "#62587c"}
          stroke="#2c224f"
          size={stop.id === location.id ? 9 : 5}
          pulse="none"
        />
      ))}
    </>
  );
}

type ResearchGlobeProps = {
  location: ResearchLocation;
  filter: JourneyFilter;
  flat: boolean;
  onSelect: (stop: ResearchLocation) => void;
};

export default function ResearchGlobe({ location, filter, flat, onSelect }: ResearchGlobeProps) {
  return (
    <figure className="globe-panel min-w-0 overflow-hidden text-[#f3ecff]">
      <GlobeChart
        data={countries}
        view={flat ? "flat" : "globe"}
        ariaLabel="Map of my journey from Nigeria to the United States"
        aspectRatio="1.46"
        rotate={[-7, -5]}
        globeSize={0.88}
        clickToZoom
        onMarkerSelect={(id) => {
          const stop = researchLocations.find((item) => item.id === id);
          if (stop) onSelect(stop);
        }}
      >
        <GlobeSphere fill="#1b1535" fillOpacity={1} stroke="#7359a9" />
        <GlobeGraticule stroke="#4a3a73" />
        <GlobeFeature fill="#6e58a0" stroke="#362756" fadedOpacity={0.7} />
        <JourneyLayers location={location} filter={filter} flat={flat} />
        <GlobeTooltip />
      </GlobeChart>
    </figure>
  );
}

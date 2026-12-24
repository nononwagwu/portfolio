"use client";

import { MapPin } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";

const ResearchJourney = dynamic(() => import("./research-journey"));

export default function JourneyExplorer() {
  const [open, setOpen] = useState(false);

  return (
    <details className="panel p-4 sm:p-5" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className="w-fit cursor-pointer rounded-sm font-semibold text-primary">
        <MapPin className="mx-1 inline size-4" aria-hidden /> Explore the journey map
      </summary>
      {open && <div className="mx-auto mt-4 max-w-xl text-[#f8f4ff]"><ResearchJourney /></div>}
    </details>
  );
}

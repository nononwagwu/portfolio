/* eslint-disable @next/next/no-img-element */
"use client";
import { useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { DATA } from "@/data/resume";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

function LogoImage({ src, alt }: { src: string; alt: string }) {
  const [imageError, setImageError] = useState(false);

  if (!src || imageError) {
    return (
      <div className="size-8 md:size-10 p-1 border rounded-xl bg-muted flex-none" />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className="size-8 md:size-10 p-1 border rounded-xl overflow-hidden object-contain flex-none"
      onError={() => setImageError(true)}
    />
  );
}

export default function WorkSection() {
  return (
    <Accordion type="single" collapsible className="w-full border-t border-border">
      {DATA.work.map((work) => (
        <AccordionItem
          key={work.company}
          value={work.company}
          className="w-full last:border-b"
        >
          <AccordionTrigger className="group w-full cursor-pointer gap-1 rounded-sm px-0 py-4 hover:no-underline sm:gap-3 sm:py-5 [&>svg]:hidden">
            <div className="flex w-full items-start gap-2 text-left sm:gap-3">
              <div className="flex flex-1 items-start gap-x-3 min-w-0">
                <LogoImage src={work.logoUrl} alt="" />
                <div className="flex-1 min-w-0 gap-0.5 flex flex-col">
                  <div className="font-semibold leading-tight">{work.company}</div>
                  <div className="font-sans text-sm text-muted-foreground">
                    {work.title}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">{work.location} · {work.start}–{work.end}</div>
                  <div className="mt-1.5">
                    <span className={`experience-label ${work.company === "AI4ALL" ? "engineering-accent" : "research-accent"}`}>
                      {work.company === "AI4ALL" ? "Applied ML & engineering" : "Research"}
                    </span>
                  </div>
                </div>
              </div>
              <ChevronDown className="mt-1 size-4 shrink-0 text-primary transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none" aria-hidden />
            </div>
          </AccordionTrigger>
          <AccordionContent className="pb-4 pl-11 text-sm leading-relaxed text-muted-foreground sm:pl-13">
            <p>{work.description}</p>
            <Link href={work.researchHref} className="experience-link mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
              Read the case study
            </Link>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}


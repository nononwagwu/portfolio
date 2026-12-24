import StudyRail from "@/components/research/study-rail";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Research Portfolio",
  description: "Research case studies by Nnonye Nwagwu in scientific machine learning, cardiovascular prediction, financial modeling, and qualitative UX research.",
};

export default function ResearchPage() {
  return (
    <main id="main-content">
      <header className="research-masthead story-hero">
        <div className="site-shell relative z-10 py-12 sm:py-20">
          <Link href="/" className="story-back">Portfolio</Link>
          <h1 className="display-type mt-7 max-w-3xl text-[clamp(3rem,8vw,6.5rem)] leading-[0.94]">Research Portfolio</h1>
          <p className="story-lead max-w-lg">
            From correcting a detector’s measurements to understanding why someone gets stuck in a workflow, I keep coming back to the same question. What would help us make a better decision?
          </p>
          <Link href="#case-studies" className="story-action mt-7">Browse case studies</Link>
        </div>
      </header>
      <section id="case-studies" className="site-shell research-overview py-15 sm:py-22">
        <div>
          <h2 className="display-type text-4xl sm:text-5xl">Case studies</h2>
          <p className="mt-4 max-w-sm text-pretty leading-relaxed text-muted-foreground sm:text-lg">Follow each project from the research question through the evidence, limitations, and how I shared the work.</p>
        </div>
        <StudyRail detailed />
      </section>
    </main>
  );
}

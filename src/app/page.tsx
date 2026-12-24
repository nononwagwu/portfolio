import ContactSection from "@/components/section/contact-section";
import ProjectsSection from "@/components/section/projects-section";
import WorkSection from "@/components/section/work-section";
import ScrollJourney from "@/components/research/scroll-journey";
import JourneyExplorer from "@/components/research/journey-explorer";
import StudyRail from "@/components/research/study-rail";
import { DATA } from "@/data/resume";
import { researchLocations } from "@/data/research-locations";
import Image from "next/image";
import Link from "next/link";

export default function Page() {
  return (
    <main id="main-content">
      <ScrollJourney name={DATA.name} />

      <div className="site-shell home-sections">
        <div className="home-chapter home-work grid gap-10 lg:grid-cols-[1.42fr_1fr] lg:gap-14">
          <section id="work" className="min-w-0" tabIndex={-1}>
            <h2 className="display-type mb-6 text-3xl sm:text-4xl">Work and research</h2>
            <WorkSection />
            <section aria-labelledby="community-title" className="mt-9">
              <h3 id="community-title" className="display-type mb-3 text-2xl">Professional community</h3>
              <ul className="grid gap-2.5">
                {researchLocations.filter(({ category }) => category === "conferences").map((stop) => (
                  <li key={stop.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-b border-border py-3">
                    <div>
                      <p className="text-sm font-semibold">{stop.name}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{stop.city} · {stop.dates}</p>
                    </div>
                    <span className="experience-label community-accent">{stop.id === "houston" ? "Canisius representative" : "Conference"}</span>
                  </li>
                ))}
              </ul>
            </section>
          </section>
          <div className="min-w-0 space-y-9">
            <section id="education">
              <h2 className="display-type mb-6 text-3xl sm:text-4xl">Where I’ve studied</h2>
              {DATA.education.map((education) => (
                <Link href={education.href} key={education.school} className="group flex items-start gap-3 border-y border-border py-5 hover:text-primary" target="_blank" rel="noopener noreferrer">
                  <Image src={education.logoUrl} alt="" width={40} height={40} className="size-10 shrink-0 rounded-lg border bg-white object-contain p-1" />
                  <div className="flex-1">
                    <h3 className="font-semibold">{education.school}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{education.degree}</p>
                    <p className="mt-2 text-xs text-muted-foreground">Buffalo, NY · {education.start}–Present · Expected {education.end}</p>
                    <span className="experience-label education-accent mt-2">Education</span>
                  </div>
                </Link>
              ))}
            </section>
            <section id="skills">
              <h2 className="display-type mb-5 text-2xl">Skills</h2>
              <ul className="flex flex-wrap gap-2">
                {DATA.skills.map((skill) => (
                  <li key={skill.name} className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-sm">
                    {skill.icon && <skill.icon className="size-3.5" />}
                    {skill.name}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        <ProjectsSection />

        <section id="research" className="home-chapter research-overview">
          <div>
            <h2 className="display-type text-4xl sm:text-5xl">Research questions I’ve followed</h2>
            <p className="mt-4 max-w-sm text-pretty leading-relaxed text-muted-foreground sm:text-lg">
              Each project changed what I paid attention to, from the way an instrument records a measurement to the moment a person has to make sense of a result.
            </p>
            <Link href="/research" className="action-secondary mt-5">Open the research portfolio</Link>
          </div>
          <StudyRail />
        </section>

        <section id="about" className="home-chapter about-story">
          <div>
            <h2 className="display-type text-3xl sm:text-4xl">A little about me</h2>
            <p className="mt-4 max-w-xl text-pretty leading-relaxed text-muted-foreground sm:text-lg">I started at Jesuit Memorial College in Port Harcourt and now study computer science at Canisius University. My work spans particle physics, applied machine learning, and full-stack engineering. I want to keep building tools that make research easier to use.</p>
          </div>
          <Image src={DATA.avatarUrl} alt="Nnonye Nwagwu" width={280} height={280} className="about-portrait" />
        </section>

        <JourneyExplorer />
        <ContactSection />
      </div>
    </main>
  );
}

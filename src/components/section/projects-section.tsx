import { ProjectCard } from "@/components/project-card";
import { DATA } from "@/data/resume";
import { ArrowUpRight, Box, MessagesSquare } from "lucide-react";
import Link from "next/link";

const upcomingProjects = [
  { title: "ConfReady", icon: MessagesSquare, href: "/research/confready", status: "Concept" },
  { title: "DoorCheck", icon: Box, href: "https://github.com/nononwagwu/DoorCheck", status: "In development" },
];

export default function ProjectsSection() {
  return (
    <section id="projects" className="home-chapter">
      <h2 className="display-type mb-6 text-3xl sm:text-4xl">Things I’ve built</h2>
      <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:gap-x-11">
        {DATA.projects.map((project) => (
          <ProjectCard
            key={project.title}
            href={project.href}
            title={project.title}
            description={project.description}
            dates={project.dates}
            tags={project.technologies}
            image={project.image}
            video={project.video}
            links={project.links}
          />
        ))}
      </div>
      <section aria-labelledby="upcoming-projects-title" className="upcoming-projects">
        <h3 id="upcoming-projects-title" className="display-type text-2xl">Upcoming projects</h3>
        <ul className="upcoming-grid">
          {upcomingProjects.map(({ title, icon: Icon, href, status }) => (
            <li key={title}>
              <article className="upcoming-card">
                <div className="upcoming-card-header">
                  <span className="upcoming-card-icon"><Icon size={19} aria-hidden /></span>
                  <span className="upcoming-card-status">{status}</span>
                </div>
                <div>
                  <h4 className="display-type text-3xl leading-none">{title}</h4>
                  {href && (
                    <Link href={href} className="upcoming-card-link mt-2.5">
                      Read the case study <ArrowUpRight size={14} aria-hidden />
                    </Link>
                  )}
                </div>
              </article>
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
}

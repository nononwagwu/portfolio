import ResearchBarChart from "@/components/research/research-bar-chart";
import { researchStudies } from "@/data/research";
import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type StudyPageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return researchStudies.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: StudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const study = researchStudies.find((item) => item.slug === slug);

  if (!study) notFound();

  return { title: study.title, description: study.summary, openGraph: { title: study.title, description: study.summary } };
}

function sectionId(title: string) {
  return title.toLowerCase().replaceAll(" ", "-");
}

export default async function StudyPage({ params }: StudyPageProps) {
  const { slug } = await params;
  const index = researchStudies.findIndex((item) => item.slug === slug);
  const study = researchStudies[index];

  if (!study) notFound();

  const next = researchStudies[index + 1];

  return (
    <main id="main-content">
      <article className={`research-study research-study-${study.slug}`}>
        <header className="study-masthead">
          <div className="site-shell study-masthead-inner">
            <Link href="/research" className="study-text-link">All research</Link>
            <div className="mb-4 mt-7 flex flex-wrap items-center gap-3">
              <p className="case-context">{study.organization}{study.role && ` · ${study.role}`}</p>
              {study.status && <span className="case-status">{study.status}</span>}
            </div>
            <h1 className="display-type max-w-4xl text-4xl leading-[1.02] sm:text-6xl">{study.title}</h1>
            <p className="case-summary">{study.summary}</p>
            {study.affiliation && <p className="case-affiliation">Affiliation · {study.affiliation}</p>}
          </div>
        </header>

        <div className="site-shell case-layout">
          <nav aria-label="Case study contents" className="case-contents">
            <h2 className="mb-2 text-sm font-semibold">On this page</h2>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 lg:flex-col">
              {study.sections.map(({ title }) => (
                <li key={title}>
                  <a className="nav-link inline-flex py-1 text-sm" href={`#${sectionId(title)}`}>{title}</a>
                </li>
              ))}
              {study.links.length > 0 && <li><a className="nav-link inline-flex py-1 text-sm" href="#sources">Sources</a></li>}
            </ul>
          </nav>

          <div className="case-sections">
            {study.sections.map(({ title, text }) => (
              <section id={sectionId(title)} key={title} className="case-section">
                <h2 className="display-type text-2xl sm:text-3xl">{title}</h2>
                <p className="case-prose">{text}</p>
                {title === "Findings" && study.slug === "jefferson-lab" && (
                  <figure className="case-figure">
                    <a href="/gaussian-omnifold-unfolding.png" aria-label="Open the full-size Gaussian OmniFold plot">
                      <Image
                        src="/gaussian-omnifold-unfolding.png"
                        alt="Four normalized-density histograms compare the original simulation, true Gaussian distribution, and OmniFold results for raw and normalized inputs."
                        width={2970}
                        height={1769}
                        sizes="(min-width: 1024px) 850px, 100vw"
                        className="h-auto w-full"
                      />
                    </a>
                    <figcaption>Gaussian OmniFold demonstration from the project repository. The plot uses a simulated example.</figcaption>
                  </figure>
                )}
                {title === "Findings" && study.chart && <ResearchBarChart chart={study.chart} />}
              </section>
            ))}
            {study.links.length > 0 && (
              <section id="sources" className="case-section case-sources">
                <h2 className="display-type text-2xl sm:text-3xl">Sources</h2>
                <ul className="mt-3 grid gap-1.5">
                  {study.links.map((link) => (
                    <li key={link.href}>
                      <a href={link.href} className="study-text-link">{link.label}</a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <Link className="case-next" href={next ? `/research/${next.slug}` : "/research"}>
              <div>
                <p className="text-sm text-muted-foreground">{next ? "Next case study" : "Research portfolio"}</p>
                <p className="display-type mt-2 text-2xl">{next ? next.teaser : "Browse all case studies"}</p>
              </div>
            </Link>
          </div>
        </div>
      </article>
    </main>
  );
}

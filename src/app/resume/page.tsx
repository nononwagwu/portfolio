import Link from "next/link";
import { DATA } from "@/data/resume";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Résumé", description: "Experience and education for Nnonye Nwagwu." };
const experience = [
  { title: "Jefferson Lab", role: "Machine learning research · 2026", text: "Applied Python, ROOT and OmniFold to detector-level and simulated particle physics data.", url: "https://github.com/nononwagwu/unbinned_unfolding" },
  { title: "Brown University · exploreCSR", role: "Research · 2026", text: "Compared cardiovascular classification models and evaluated their performance.", url: "https://github.com/nononwagwu/Heart_disease-ml" },
  { title: "AI4ALL Ignite", role: "Fellow · 2026", text: "Built StockLens with a team, comparing financial prediction models and explaining results through a Streamlit dashboard.", url: "https://github.com/nononwagwu/StockLens" },
];
const projects = [
  { title: "AuditAI", text: "Full-stack financial transaction review using FastAPI, React, Python and SQLite.", url: "https://github.com/nononwagwu/AuditAI" },
  { title: "DoorCheck · in development", text: "Offline doorway assistant designed to warn people before leaving essential items behind.", url: "https://github.com/nononwagwu/DoorCheck" },
  { title: "Igbo2Learn", text: "Interactive Igbo language learning with lessons, quizzes, proverbs and progress tracking.", url: "https://github.com/nononwagwu/igbo2learn" },
];
export default function ResumePage() {
  return <main id="main-content" className="site-shell py-12 sm:py-20">
    <Link href="/" className="nav-link">← Portfolio</Link>
    <header className="mb-10 mt-8"><p className="text-sm uppercase tracking-widest text-muted-foreground">Résumé · Experience summary</p><h1 className="display-type text-5xl sm:text-7xl">{DATA.name}</h1><p className="mt-3 max-w-xl text-muted-foreground">{DATA.description}</p><div className="mt-5 flex flex-wrap gap-4 text-sm"><a href={DATA.contact.social.GitHub.url}>GitHub</a><a href={DATA.contact.social.LinkedIn.url}>LinkedIn</a><a href={DATA.contact.social.email.url}>Email</a></div></header>
    <section className="mb-10"><h2 className="display-type text-3xl">Education</h2><article className="border-b border-border py-4"><h3 className="font-semibold">Canisius University</h3><p>B.S. Computer Science</p><p className="text-sm text-muted-foreground">2024–Present · Buffalo, NY</p></article></section>
    <section className="mb-10"><h2 className="display-type text-3xl">Experience</h2>{experience.map(e=><article key={e.title} className="border-b border-border py-4"><h3 className="font-semibold">{e.title}</h3><p className="text-sm text-muted-foreground">{e.role}</p><p className="mt-2">{e.text}</p><a href={e.url} target="_blank" rel="noreferrer" className="nav-link">View GitHub ↗</a></article>)}</section>
    <section className="mb-10"><h2 className="display-type text-3xl">Leadership</h2><article className="border-b border-border py-4"><h3 className="font-semibold">Canisius NSBE chapter president</h3><p>Computer science and mathematics tutor · Peer mentor</p></article></section>
    <section className="mb-10"><h2 className="display-type text-3xl">Selected projects</h2>{projects.map(p=><article key={p.title} className="border-b border-border py-4"><h3 className="font-semibold">{p.title}</h3><p>{p.text}</p><a href={p.url} target="_blank" rel="noreferrer" className="nav-link">View GitHub ↗</a></article>)}</section>
    <section><h2 className="display-type text-3xl">Technical skills</h2><p className="mt-3">{DATA.skills.map(s=>s.name).join(" · ")}</p></section>
  </main>;
}

import Link from "next/link";
import SectionLink from "./football/section-link";

export default function Navbar() {
  return (
    <header id="site-header" className="football-nav sticky top-0 z-40">
      <div className="site-shell flex min-h-18 flex-wrap items-center justify-between gap-x-5 gap-y-1 py-2">
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight" aria-label="Nnonye Nwagwu home">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">NN</span>
          <span className="hidden min-[460px]:inline">Nnonye Nwagwu</span>
        </Link>
        <nav aria-label="Main navigation" className="flex items-center gap-3.5 text-sm font-medium sm:gap-7">
          <SectionLink className="nav-link" target="lineup">Work</SectionLink>
          <SectionLink className="nav-link" target="seasons">Seasons</SectionLink>
          <Link className="football-resume-link" href="/resume">Résumé</Link>
        </nav>
      </div>
    </header>
  );
}

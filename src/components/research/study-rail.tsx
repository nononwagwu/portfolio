import { researchStudies } from "@/data/research";
import { Atom, ChartNoAxesCombined, HeartPulse, MessagesSquare } from "lucide-react";
import Link from "next/link";

const studyIcons = {
  "jefferson-lab": Atom,
  "brown-university": HeartPulse,
  stocklens: ChartNoAxesCombined,
  confready: MessagesSquare,
};

export default function StudyRail({ detailed = false }: { detailed?: boolean }) {
  return (
    <ul className="study-rail">
      {researchStudies.map((study) => {
        const Icon = studyIcons[study.slug as keyof typeof studyIcons];

        return (
          <li key={study.slug}>
            <Link className="study-rail-link group" href={`/research/${study.slug}`}>
              <span className="study-rail-icon"><Icon size={20} aria-hidden /></span>
              <div className="study-rail-content">
                <div className="study-rail-context">
                  <span>{study.organization}</span>
                  {detailed && study.affiliation && <span>· {study.affiliation}</span>}
                  {study.status && <span className="study-status">{study.status}</span>}
                </div>
                <h3 className="display-type">{detailed ? study.title : study.teaser}</h3>
                <p>{detailed ? study.teaser : study.title}</p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

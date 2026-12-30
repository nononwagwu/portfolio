import SectionLink from "./section-link";
import PersonalCard from "./personal-card";
import TechnicalSkills from "./technical-skills";
import { DATA } from "@/data/resume";
import { ArrowUpRight, Github, Shirt, BookOpen, BriefcaseBusiness, Code2 } from "lucide-react";

const projectRows=[
 {title:"DoorCheck",detail:"Offline hardware + software",status:"In development",url:"https://github.com/nononwagwu/DoorCheck"},
 {title:"AuditAI",detail:"Full-stack financial review",status:"Project",url:"https://github.com/nononwagwu/AuditAI"},
 {title:"Igbo2Learn",detail:"Language-learning platform",status:"Project",url:"https://github.com/nononwagwu/igbo2learn"},
 {title:"StockLens",detail:"Financial machine learning",status:"Project",url:"https://github.com/nononwagwu/StockLens"},
 {title:"Heart Disease Prediction",detail:"Cardiovascular classification",status:"Project",url:"https://github.com/nononwagwu/Heart_disease-ml"},
 {title:"ConfReady",detail:"Conference discovery and planning",status:"Concept"},
];
const experienceRows=[
 {title:"Brown University · exploreCSR",detail:"Research · Cardiovascular machine learning",status:"2026",url:"https://github.com/nononwagwu/Heart_disease-ml"},
 {title:"AI4ALL Ignite",detail:"Fellow · StockLens",status:"2026",url:"https://github.com/nononwagwu/StockLens"},
 {title:"Jefferson Lab",detail:"Machine learning research · Particle physics",status:"2026",url:"https://github.com/nononwagwu/unbinned_unfolding"},
];
function RecordRow({row}:{row:{title:string;detail:string;status:string;url?:string}}){
 return <div className="career-record-row">

  <div className="career-record-name"><strong>{row.title}</strong><small>{row.detail}</small></div>
  <div className="career-record-status"><span className="career-record-pill">{row.status}</span></div>
  {row.url?<a className="career-record-link" href={row.url} target="_blank" rel="noreferrer" aria-label={row.title+" on GitHub"}><Github size={18}/><ArrowUpRight className="career-record-external" size={12}/></a>:<span className="career-record-link-placeholder" aria-label="No external repository">—</span>}
 </div>;
}
export default function PortfolioIndex() {
 return <section className="football-index" id="about">
  <div className="football-season-shell">
    <div className="football-index-heading career-record-title">
      <div><p className="football-kicker">03 / CLUB RECORD</p><h2>My work.</h2><p>Projects, experience and the foundations behind my starting XI.</p></div>
      <div className="career-record-header"><div><span className="career-record-crest">NN</span><span><small>PLAYER RECORD</small><strong>N. Nwagwu</strong></span></div><span className="career-record-formation"><Shirt size={16}/> 4–3–3</span></div>
    </div>
    <div className="career-record-board">
      <div className="career-record-board-top"><span>Squad record <small>• Portfolio edition</small></span><span>RECORD / STATUS / LINKS</span></div>
      <div className="career-record-cols"><span>RECORD</span><span>STATUS / SEASON</span><span>LINK</span></div>
      <section id="projects" className="career-record-group">
        <header><div><Code2 size={19}/><h3>Attack <span>Projects</span></h3></div><span>Selected work</span></header>
        {projectRows.map(row=><RecordRow key={row.title} row={row}/>)}
        <a href={DATA.contact.social.GitHub.url} target="_blank" rel="noreferrer" className="career-record-more"><Github size={16}/> All GitHub repositories <ArrowUpRight size={15}/></a>
      </section>
      <section id="research" className="career-record-group">
        <header><div><BriefcaseBusiness size={19}/><h3>Midfield <span>Experience</span></h3></div><span>Research &amp; fellowships</span></header>
        {experienceRows.map(row=><RecordRow key={row.title} row={row}/>)}
        <div className="career-record-more"><SectionLink target="seasons">Full career timeline <ArrowUpRight size={15}/></SectionLink></div>
      </section>
      <section id="education" className="career-record-group">
        <header><div><BookOpen size={19}/><h3>Defence <span>Education &amp; foundation</span></h3></div><span>Academic &amp; leadership</span></header>
        <RecordRow row={{title:"Leadership",detail:"NSBE chapter president · CS and mathematics tutor · peer mentor",status:"Campus involvement"}}/>
        <div className="career-record-row">
          <div className="career-record-name"><strong>Canisius University</strong><small>B.S. Computer Science · Buffalo, NY</small></div><div className="career-record-status"><span className="career-record-pill">2024–Present</span></div><a href="https://www.canisius.edu/" target="_blank" rel="noreferrer" aria-label="Canisius University website" className="career-record-link"><ArrowUpRight size={19}/></a>
        </div>
        <RecordRow row={{title:"Jesuit Memorial College",detail:"Port Harcourt, Nigeria",status:"2018–2024"}}/>
      </section>
      <footer className="career-record-board-footer"><span>END OF RECORD · NNONYE NWAGWU</span><SectionLink target="lineup">Back to the pitch ↑</SectionLink></footer>
    </div>
    <TechnicalSkills/>
    <PersonalCard/>
  </div>
 </section>;
}

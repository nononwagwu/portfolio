"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowUpRight, Code2, Binary, Network, Wrench, Pause, Play, RotateCcw } from "lucide-react";
const SkillBallScene=dynamic(()=>import("./skill-ball-scene"),{ssr:false,loading:()=> <div className="skills-ball-fallback"/>});
const categories=[
 {name:"Languages",description:"The languages I use to turn ideas into software.",icon:Code2,skills:["Python","JavaScript","Java","C++","SQL"]},
 {name:"Machine learning & data",description:"Training, evaluating and working with data and scientific systems.",icon:Binary,skills:["PyTorch","scikit-learn","pandas","NumPy","XGBoost","ROOT"]},
 {name:"Backend & databases",description:"Designing APIs, services, and the data layer behind applications.",icon:Network,skills:["FastAPI","Node.js","Express.js","MongoDB","SQLite"]},
 {name:"Frontend & developer tools",description:"Building interfaces, interactive demos, and maintaining the code behind them.",icon:Wrench,skills:["React","Tailwind CSS","Streamlit","Git"]},
] as const;
export default function TechnicalSkills(){
 const [selected,setSelected]=useState(0),[paused,setPaused]=useState(false),[visible,setVisible]=useState(false);
 const section=useRef<HTMLElement>(null);
 const labels=useRef<(HTMLSpanElement|null)[]>([]);
 const rotation=useRef(0),lastX=useRef<number|null>(null);
 const reduced=!!useReducedMotion();
 const group=categories[selected];
 useEffect(()=>{
   const el=section.current;if(!el)return;
   const obs=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{rootMargin:"160px"});obs.observe(el);
   return ()=>obs.disconnect();
 },[]);
 return <section className="technical-skills" id="skills" ref={section} aria-labelledby="skills-heading">
  <div className="technical-skills-heading"><p className="football-kicker">04 / TECHNICAL SKILLS</p><h2 id="skills-heading">Tools of my game.</h2><p>Explore the technical skills behind my projects, one category at a time.</p></div>
  <div className="technical-skills-layout">
    <div className="technical-skills-menu">
      <div className="technical-skill-categories" aria-label="Skill categories">{categories.map((category,i)=><button type="button" onClick={()=>setSelected(i)} aria-pressed={i===selected} key={category.name} className={i===selected?"is-active":""}><category.icon size={18}/><span>{category.name}</span><ArrowUpRight size={15}/></button>)}</div>
      <div className="technical-skills-description" aria-live="polite"><span className="football-kicker">CURRENT SELECTION</span><h3>{group.name}</h3><p>{group.description}</p><div className="technical-skill-chips">{group.skills.map(skill=><span key={skill}>{skill}</span>)}</div></div>
    </div>
    <div className="technical-ball-panel">
      <div className="technical-ball-header"><span>TECHNICAL ABILITY</span><span>{group.skills.length} SKILLS</span></div>
      <div className="technical-ball-scene" onPointerDown={e=>{lastX.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId);}} onPointerMove={e=>{if(lastX.current===null)return;rotation.current+=(e.clientX-lastX.current)*.012;lastX.current=e.clientX;}} onPointerUp={()=>{lastX.current=null;}} onPointerCancel={()=>{lastX.current=null;}}>
        <div className="technical-ball-shadow" aria-hidden="true"/>
        <div className="technical-ball-canvas" aria-hidden="true">{visible?<SkillBallScene skills={group.skills} labels={labels} paused={paused} reduced={reduced} dragRotation={rotation}/>:<div className="skills-ball-fallback"/>}</div>
        <div className="technical-ball-labels" aria-hidden="true">{group.skills.map((skill,i)=><span key={skill} ref={el=>{labels.current[i]=el;}} style={{opacity:0}}>{skill}</span>)}</div>
      </div>
      <div className="technical-ball-controls"><button type="button" aria-label="Rotate ball left" onClick={()=>{rotation.current-=.55;}}><RotateCcw size={17}/> Rotate</button><span>DRAG TO SPIN</span><button type="button" aria-label={paused?"Play rotation":"Pause rotation"} onClick={()=>setPaused(p=>!p)}>{paused?<Play size={17}/>:<Pause size={17}/>} {paused?"Play":"Pause"}</button></div>
    </div>
  </div>
 </section>;
}

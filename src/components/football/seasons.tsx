"use client";
import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { researchLocations } from "@/data/research-locations";

type Highlight = {name:string; city:string; dates:string; summary:string; href:string; type:string; action:string};
const base:Highlight[]=researchLocations.map(s=>({
  name:s.id==="providence"?"Brown University · exploreCSR":s.id==="newport-news"?"Jefferson Lab":s.name,
  city:s.city,dates:s.id==="newport-news"?"2026":s.dates,
  summary:s.id==="providence"?"Compared machine learning models for cardiovascular prediction through the Brown exploreCSR research program.":s.summary,
  href:s.id==="providence"?"https://github.com/nononwagwu/Heart_disease-ml":s.id==="newport-news"?"https://github.com/nononwagwu/unbinned_unfolding":s.link?.href??"#about",type:s.category==="education"?"Education":s.category==="research"?"Research":"Conference",action:s.id==="providence"||s.id==="newport-news"?"View GitHub":s.link?.label??"Explore"
}));
const seasons: {year:string;title:string;highlights:Highlight[]}[] = [
  {year:"2018–24",title:"The foundation",highlights:[base[0]]},
  {year:"2024–25",title:"A new chapter",highlights:[base[1],base[2]]},
  {year:"2026",title:"Research meets engineering",highlights:[base[3],base[4],base[5],{name:"AI4ALL Ignite",city:"Remote",dates:"2026",summary:"Built StockLens with a team to explore financial modeling and communicate model results.",href:"https://github.com/nononwagwu/StockLens",type:"Research",action:"View GitHub"},{name:"Peer tutoring",city:"Buffalo, New York",dates:"2026",summary:"Supported fellow students in computer science and mathematics through tutoring and mentoring.",href:"#about",type:"Teaching",action:"About me"},{name:"NSBE chapter president",city:"Buffalo, New York",dates:"Aug. 2026–present",summary:"Leading the Canisius chapter and helping build an engineering community.",href:"#about",type:"Leadership",action:"About me"},base[6]]},
];
const all=seasons.flatMap((season,seasonIndex)=>season.highlights.map(h=>({...h,seasonIndex,year:season.year,seasonTitle:season.title})));
const seasonStart=seasons.map((_,i)=>seasons.slice(0,i).reduce((n,s)=>n+s.highlights.length,0));

export default function Seasons() {
  const [index,setIndex]=useState(0);
  const [direction,setDirection]=useState(1);
  const start=useRef<number|null>(null);
  const reduced=!!useReducedMotion();
  const highlight=all[index],active=highlight.seasonIndex;
  const move=useCallback((delta:number)=>{setDirection(delta);setIndex(i=>Math.max(0,Math.min(all.length-1,i+delta)));},[]);
  const choose=(i:number)=>{setDirection(i>=index?1:-1);setIndex(i);};
  return <section className="football-seasons" id="seasons" aria-labelledby="season-heading">
    <div className="football-season-shell">
      <div className="football-season-top"><div><p className="football-kicker">02 / CAREER HISTORY</p><h2 id="season-heading">The seasons</h2></div><p className="football-season-instruction">Swipe through the moments that shaped my journey.</p></div>
      <div className="football-season-tabs" aria-label="Choose a career season">{seasons.map((s,i)=><button key={s.year} onClick={()=>choose(seasonStart[i])} aria-pressed={active===i} className={active===i?"is-active":""}><span/>{s.year}</button>)}</div>
      <div className="season-deck" onTouchStart={e=>{start.current=e.touches[0].clientX;}} onTouchEnd={e=>{if(start.current!==null){const dx=e.changedTouches[0].clientX-start.current;if(Math.abs(dx)>45)move(dx<0?1:-1);start.current=null;}}}>
        {[-1,1].map(delta=>{const h=all[index+delta];if(!h)return null;return <button key={delta} className={"season-side-card "+(delta<0?"season-left":"season-right")} onClick={()=>move(delta)} aria-label={"View "+h.name}><span>{h.year}</span><small>{h.type}</small><strong>{h.name}</strong></button>;})}
        <AnimatePresence mode="wait" custom={direction}>
          <motion.article key={highlight.name} className="season-flashcard" initial={reduced?{opacity:1}:{opacity:0,x:direction*100,rotateY:direction*13,scale:.9}} animate={{opacity:1,x:0,rotateY:0,scale:1}} exit={reduced?{opacity:0}:{opacity:0,x:-direction*100,rotateY:-direction*13,scale:.9}} transition={{duration:reduced?0:.28,ease:[.22,.8,.25,1]}}>
            <span className="season-watermark" aria-hidden="true">{highlight.year}</span>
            <div className="season-card-meta"><span>{highlight.type}</span><span>{highlight.dates}</span></div>
            <p className="season-card-year">{highlight.year}</p>
            <h3>{highlight.name}</h3>
            <p className="season-card-location"><MapPin size={15}/>{highlight.city}</p>
            <p className="season-card-summary">{highlight.summary}</p>
            <Link href={highlight.href} className="football-highlight-link">{highlight.action}<ArrowUpRight size={17}/></Link>
          </motion.article>
        </AnimatePresence>
      </div>
      <div className="football-carousel-controls season-controls"><button onClick={()=>move(-1)} disabled={index===0} aria-label="Previous experience"><ChevronLeft size={23}/></button><span aria-live="polite">{String(index+1).padStart(2,"0")} / {String(all.length).padStart(2,"0")}</span><button onClick={()=>move(1)} disabled={index===all.length-1} aria-label="Next experience"><ChevronRight size={23}/></button></div>
    </div>
  </section>;
}

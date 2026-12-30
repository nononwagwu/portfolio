"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion, useMotionValue, useTransform } from "motion/react";
import { ArrowLeft, ChevronLeft, ChevronRight, X, ArrowUpRight, ArrowDown, Plus, Minus, RotateCcw, Play, Goal, Trophy } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import SectionLink from "./section-link";
import { players, formationGroups, groupOfPlayer, type BallPass } from "./lineup";

const shirtOrder=players.map((player,index)=>({number:player.number,index})).sort((a,b)=>a.number-b.number).map(p=>p.index);
const StadiumScene=dynamic(()=>import("./stadium-scene"),{ssr:false,loading:()=> <div className="stadium-fallback" aria-hidden="true"/>});
export default function FootballExperience() {
  const [entered,setEntered]=useState(false);
  const [expandedGroups,setExpandedGroups]=useState<number[]>([]);
  const [sceneVisible,setSceneVisible]=useState(true);
  const [selected,setSelected]=useState<number|null>(null);
  const [passing,setPassing]=useState<BallPass|null>(null);
  const [ballAt,setBallAt]=useState(10);
  const [goalShown,setGoalShown]=useState(false);
  const [pausedPlay,setPausedPlay]=useState<{index:number;groups:number[]}|null>(null);
  const passId=useRef(0);
  const [direction,setDirection]=useState(1);
  const [origin,setOrigin]=useState<{x:number;y:number}|null>(null);
  const stageRef=useRef<HTMLDivElement>(null);
  const trackRef=useRef<HTMLElement>(null);
  const progress=useMotionValue(0);
  const introOpacity=useTransform(progress,[0,.28,.63],[1,.86,0]);
  const introY=useTransform(progress,[0,.6],[0,-80]);
  const enteredRef=useRef(false);
  const [showList,setShowList]=useState(false);
  const labelRefs=useRef<(HTMLButtonElement|null)[]>([]);
  const groupRefs=useRef<(HTMLButtonElement|null)[]>([]);
  const groupMarkerRefs=useRef<(HTMLButtonElement|null)[]>([]);
  const closeRef=useRef<HTMLButtonElement>(null);
  const touch=useRef<number|null>(null);
  const lastTrigger=useRef<HTMLElement|null>(null);
  const reduced=!!useReducedMotion();
  const scrollToProgress=useCallback((fraction:number,instant=false)=>{
    const track=trackRef.current,stage=stageRef.current;
    if(!track||!stage)return;
    const header=document.getElementById("site-header")?.offsetHeight??72;
    const top=track.getBoundingClientRect().top+window.scrollY-header;
    window.scrollTo({top:top+Math.max(0,track.offsetHeight-stage.offsetHeight)*fraction,behavior:reduced||instant?"instant":"smooth"});
  },[reduced]);
  useEffect(()=>{
    const track=trackRef.current,stage=stageRef.current;
    if(!track||!stage)return;
    let frame=0;
    const measure=()=>{
      frame=0;
      const header=document.getElementById("site-header")?.offsetHeight??72;
      track.style.setProperty("--football-header",header+"px");
      const range=Math.max(1,track.offsetHeight-stage.offsetHeight);
      const raw=Math.max(0,Math.min(1,(header-track.getBoundingClientRect().top)/range));
      progress.set(raw);
      const next=raw>=.7;
      if(next!==enteredRef.current){enteredRef.current=next;setEntered(next);if(!next){setSelected(null);setShowList(false);setExpandedGroups([]);setPassing(null);setGoalShown(false);setBallAt(10);}}
    };
    const request=()=>{if(!frame)frame=requestAnimationFrame(measure);};
    const observer=new IntersectionObserver(([entry])=>{setSceneVisible(entry.isIntersecting);if(!entry.isIntersecting){setPassing(null);setSelected(null);setGoalShown(false);}}, {rootMargin:"100px"});observer.observe(track);
    measure();window.addEventListener("scroll",request,{passive:true});window.addEventListener("resize",request);
    const resize=new ResizeObserver(request);resize.observe(track);resize.observe(stage);
    return()=>{cancelAnimationFrame(frame);window.removeEventListener("scroll",request);window.removeEventListener("resize",request);resize.disconnect();observer.disconnect();};
  },[progress]);
  const keepPitchInView=useCallback(()=>{
    const stage=stageRef.current?.getBoundingClientRect();
    const header=document.getElementById("site-header")?.offsetHeight??72;
    if(stage&&(stage.top<header-4||stage.bottom<window.innerHeight-5))scrollToProgress(.88,true);
  },[scrollToProgress]);
  const select=useCallback((index:number)=>{
    keepPitchInView();
    lastTrigger.current=document.activeElement as HTMLElement|null;
    const stage=stageRef.current?.getBoundingClientRect();
    const marker=labelRefs.current[index]?.getBoundingClientRect();
    const visible=labelRefs.current[index] && getComputedStyle(labelRefs.current[index]!).visibility==="visible";
    setOrigin(stage && marker && visible ? {x:marker.left+marker.width/2-(stage.left+stage.width/2),y:marker.top+marker.height/2-(stage.top+stage.height/2)}:null);
    setPausedPlay(null);setPassing(null);setGoalShown(false);setBallAt(index);
    const group=groupOfPlayer(index);if(group<3)setExpandedGroups(current=>current.includes(group)?current:[...current,group]);
    setDirection(1);setSelected(index);
  },[keepPitchInView]);
  const toggleGroup=useCallback((index:number)=>{
    if(index===3){select(10);return;}
    setSelected(null);setPassing(null);setGoalShown(false);
    setExpandedGroups(current=>current.includes(index)?current.filter(i=>i!==index):[...current,index]);
  },[select]);
  const resetFormation=useCallback(()=>{setPausedPlay(null);setSelected(null);setExpandedGroups([]);setShowList(false);setOrigin(null);setPassing(null);setGoalShown(false);setBallAt(10);},[]);
  const move=useCallback((delta:number)=>{
    if(selected===null||passing)return;
    keepPitchInView();
    const next=shirtOrder.indexOf(selected)+delta;
    if(next<0||next>shirtOrder.length)return;
    const target=next===shirtOrder.length?null:shirtOrder[next];
    const needed=[groupOfPlayer(selected),target===null?0:groupOfPlayer(target)].filter(g=>g<3);
    setExpandedGroups(current=>Array.from(new Set([...current,...needed])));
    setOrigin(null);setDirection(delta);setGoalShown(false);
    setSelected(null);
    setPassing({id:++passId.current,from:selected,to:target,duration:reduced?120:1650});
  },[selected,passing,reduced,keepPitchInView]);
  useEffect(()=>{
    if(!passing)return;
    const timeout=window.setTimeout(()=>{
      if(passing.to===null){setGoalShown(true);}
      else{setBallAt(passing.to);setSelected(passing.to);}
      setPassing(null);
    },passing.duration);
    return()=>clearTimeout(timeout);
  },[passing]);
  const startPlay=useCallback(()=>{resetFormation();select(10);},[resetFormation,select]);
  const close=useCallback(()=>{setSelected(null);lastTrigger.current?.focus({preventScroll:true});},[]);
  const pausePlay=useCallback(()=>{
    if(selected===null)return;
    setPausedPlay({index:selected,groups:[...expandedGroups]});
    setSelected(null);setPassing(null);setShowList(false);
  },[selected,expandedGroups]);
  const resumePlay=useCallback(()=>{
    if(!pausedPlay)return;
    if(location.hash!=="#lineup")history.pushState(null,"","#lineup");
    scrollToProgress(.88,true);
    enteredRef.current=true;setEntered(true);setSceneVisible(true);
    setExpandedGroups(pausedPlay.groups);setOrigin(null);setDirection(1);
    setPassing(null);setGoalShown(false);setBallAt(pausedPlay.index);setSelected(pausedPlay.index);
    setPausedPlay(null);
  },[pausedPlay,scrollToProgress]);
  useEffect(()=>{if(selected===null)return;
    const key=(event:KeyboardEvent)=>{if(event.key==="Escape")close();if(event.key==="ArrowLeft")move(-1);if(event.key==="ArrowRight")move(1);};
    window.addEventListener("keydown",key);return ()=>window.removeEventListener("keydown",key);
  },[selected,close,move]);
  useEffect(()=>{if(selected!==null)closeRef.current?.focus({preventScroll:true});},[selected]);
  const player=selected===null?null:players[selected];
  const shirtIndex=selected===null?-1:shirtOrder.indexOf(selected);
  return <section className="football-experience" ref={trackRef} id="work" aria-label="Interactive football portfolio">
    <div id="lineup" className="football-lineup-anchor" aria-hidden="true"/>
    <div className="football-stage" ref={stageRef}>
      <div className="football-canvas" aria-hidden="true">{sceneVisible&&<StadiumScene entered={entered} progress={progress} selected={selected} labelRefs={labelRefs} groupRefs={groupRefs} groupMarkerRefs={groupMarkerRefs} expandedGroups={expandedGroups} reduced={reduced} passing={passing} active={ballAt} scored={goalShown}/>}</div>
      <div className="football-stage-vignette" aria-hidden="true"/>
      {!entered&&<motion.div className="football-tunnel-heading" initial={false} style={reduced?undefined:{opacity:introOpacity,y:introY}}>
        <p className="football-kicker">PORT HARCOURT · BUFFALO</p>
        <h1>Nnonye<br/>Nwagwu</h1>
        <p className="football-tagline">Building technology systems that solve real problems.</p>
        <button onClick={()=>scrollToProgress(.91)} className="football-cta">Enter the stadium <ArrowDown size={18}/></button>
        <p className="football-scroll-cue">SCROLL TO WALK ONTO THE PITCH <ArrowDown size={13}/></p><SectionLink target="seasons" className="football-intro-skip">Skip to the seasons</SectionLink>
      </motion.div>}
      {entered&&<>
        <div className="football-formation-heading"><p className="football-kicker">WORK / CAREER LINEUP</p><h1>The starting XI</h1><p>4–3–3 · Explore a position or start the play</p></div>
        <button className="football-back" onClick={()=>{resetFormation();scrollToProgress(0);}}><ArrowLeft size={15}/> Tunnel</button>
        <div className="formation-groups" aria-label="Formation categories">{formationGroups.map((group,i)=><button type="button" key={group.label} ref={el=>{groupRefs.current[i]=el;}} onClick={()=>toggleGroup(i)} aria-expanded={i===3?undefined:expandedGroups.includes(i)} className={"formation-group"+(expandedGroups.includes(i)?" is-expanded":"")} style={{visibility:"hidden"}}><span className="formation-group-role">{group.position} · {group.count}</span><strong>{group.label}</strong><small>{i===3?"View profile":expandedGroups.includes(i)?"Collapse":"Reveal players"} {i!==3&&(expandedGroups.includes(i)?<Minus size={12}/>:<Plus size={12}/>)}</small><span className="formation-group-rule" aria-hidden="true"/></button>)}</div>
        <div className="formation-legend" aria-label="Formation categories">{formationGroups.map((g,i)=><button key={g.label} onClick={()=>toggleGroup(i)} aria-expanded={i===3?undefined:expandedGroups.includes(i)}>{g.count} {g.label}{i!==3&&(expandedGroups.includes(i)? " −":" +")}</button>)}</div>
        <div className="football-markers">
          {formationGroups.slice(0,3).map((g,i)=><button key={g.label} ref={el=>{groupMarkerRefs.current[i]=el;}} type="button" className="football-marker football-group-marker" onClick={()=>toggleGroup(i)} aria-label={"Expand "+g.label+" ("+g.count+" players)"} aria-expanded={expandedGroups.includes(i)} style={{visibility:"hidden"}}><b><em>{g.count}</em>{g.label}<Plus size={13}/></b></button>)}
          {players.map((p,i)=><button key={p.id} className="football-marker football-player-marker" ref={el=>{labelRefs.current[i]=el;}} onClick={()=>select(i)} aria-label={p.label+" — "+p.position} style={{visibility:"hidden"}}><span>{String(p.number).padStart(2,"0")}</span><b>{p.label}</b></button>)}
        </div>
        <div className="football-lineup-actions"><button className="football-reset-lineup" onClick={resetFormation} disabled={expandedGroups.length===0&&!showList&&selected===null&&!passing&&!goalShown}><RotateCcw size={14}/> Reset formation</button><button className="football-list-toggle" onClick={()=>setShowList(s=>!s)} aria-expanded={showList}>{showList?"Hide list":"All positions"} <span>11</span></button></div>
        {showList&&<div className="football-position-list" aria-label="Starting eleven positions">{formationGroups.map(group=><div className="formation-list-group" key={group.label}><strong>{group.label}</strong><div>{group.indices.map(i=><button key={players[i].id} onClick={()=>select(i)}><span>{players[i].position}</span>{players[i].label}</button>)}</div></div>)}</div>}
        {!passing&&!goalShown&&selected===null&&<button className="football-start-play" onClick={startPlay}><Play size={16} fill="currentColor"/> Start the play <small>01 → 11</small></button>}
        <AnimatePresence>{passing&&<motion.div className="football-pass-notice" role="status" key={passing.id} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:8}}><small>{passing.to===null?"FINAL SHOT":players[passing.from].number===1?"GOALKEEPER DISTRIBUTION":"BUILDING THE PLAY"}</small><strong>{players[passing.from].label} <span>→</span> {passing.to===null?"Goal":players[passing.to].label}</strong><p>{passing.to===null?"Finishing the move":"Passing to the next position"}</p></motion.div>}</AnimatePresence>
        <AnimatePresence>{goalShown&&<motion.div className="football-profile-layer football-goal-layer" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}><motion.article initial={reduced?{}:{scale:.85,y:24}} animate={{scale:1,y:0}} className="football-goal-card"><Trophy size={38} strokeWidth={1.4}/><p className="football-kicker">FULL PLAY · THE STARTING XI</p><h2>Goal!</h2><p>From the foundation to the finish. Every step of the journey builds toward the next.</p><SectionLink target="seasons" onNavigate={resetFormation} className="football-cta">Continue to the seasons <ArrowDown size={17}/></SectionLink><button onClick={startPlay} className="football-goal-replay"><RotateCcw size={15}/> Replay the play</button><button onClick={resetFormation} className="football-goal-exit">Back to the pitch</button></motion.article></motion.div>}</AnimatePresence>
        <AnimatePresence>
          {player&&selected!==null&&<motion.div className="football-profile-layer" key="profile" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:reduced?0:.25}}>
            <button className="football-profile-close" ref={closeRef} onClick={close} aria-label="Close profile"><X size={21}/></button>
            <div className="football-card-deck" onTouchStart={e=>{touch.current=e.touches[0]?.clientX??null;}} onTouchEnd={e=>{if(touch.current!==null){const delta=e.changedTouches[0].clientX-touch.current;if(Math.abs(delta)>45)move(delta<0?1:-1);touch.current=null;}}}>
              <div className="football-deck-shadow" aria-hidden="true"/>{[-1,1].map(delta=>{const adjacentIndex=shirtOrder[shirtIndex+delta];if(adjacentIndex===undefined)return null;const adjacent=players[adjacentIndex];return <button key={delta} type="button" className={"football-side-card "+(delta<0?"is-left":"is-right")} onClick={()=>move(delta)} aria-label={"View "+adjacent.label}><span className="football-jersey-number">{String(adjacent.number).padStart(2,"0")}</span><small>{adjacent.position} / {adjacent.category}</small><strong>{adjacent.label}</strong></button>;})}
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div key={player.id} className="football-floating-card" initial={reduced?{opacity:1}:{opacity:0,y:origin?.y??65,x:origin?.x??direction*95,rotateX:18,rotateY:direction*20,scale:origin ? .25 : .84}} animate={{opacity:1,y:0,x:0,rotateX:0,rotateY:0,scale:1}} exit={reduced?{opacity:0}:{opacity:0,x:-direction*95,rotateY:-direction*20,scale:.87}} transition={{duration:reduced?0:.44,ease:[.22,.9,.3,1]}}>
                <article className="football-main-card">
                  <div className="football-card-overline"><span>{String(player.number).padStart(2,"0")} / {player.position}</span><span>{player.category}</span></div>
                  <span className="football-card-watermark" aria-hidden="true">{String(player.number).padStart(2,"0")}</span>
                  <div className="football-card-body"><h2>{player.label}</h2><p className="football-card-role">{player.role}</p>{player.status&&<span className="football-status">{player.status}</span>}<p>{player.description}</p><p className="football-card-detail">{player.detail}</p>
                    {player.href.startsWith("#")?<SectionLink target={player.href.slice(1)} onNavigate={pausePlay} className="football-cta">{player.action}<ArrowUpRight size={16}/></SectionLink>:<Link href={player.href} target="_blank" rel="noreferrer" className="football-cta">{player.action}<ArrowUpRight size={16}/></Link>}
                  </div>
                </article></motion.div>
              </AnimatePresence>
            </div>
            <div className="football-carousel-controls"><button onClick={()=>move(-1)} disabled={shirtIndex===0} aria-label="Previous player"><ChevronLeft size={23}/></button><span aria-live="polite">{String(player.number).padStart(2,"0")} / {shirtOrder.length}</span><button onClick={()=>move(1)} aria-label={shirtIndex===shirtOrder.length-1?"Score goal":"Next player"} title={shirtIndex===shirtOrder.length-1?"Score goal":"Pass to next player"}>{shirtIndex===shirtOrder.length-1?<Goal size={23}/>:<ChevronRight size={23}/>}</button></div><p className="football-pass-hint">{shirtIndex===shirtOrder.length-1?"Take the shot and finish the play":shirtIndex===0?"Distribute the ball to Leadership":"Pass the ball to "+players[shirtOrder[shirtIndex+1]].label}</p>
          </motion.div>}
        </AnimatePresence>
      </>}
      <div className="football-stage-footer"><span>NN / PORTFOLIO</span><span>{entered?"THE STARTING XI":"01 · MATCHDAY"}</span><SectionLink target="seasons">THE SEASONS ↓</SectionLink></div>
    </div>
    {pausedPlay&&createPortal(<div className="football-resume-play" role="region" aria-label="Paused football play"><button type="button" onClick={resumePlay}><ArrowLeft size={18}/><span><strong>Back to the play</strong><small>{String(players[pausedPlay.index].number).padStart(2,"0")} / 11 · {players[pausedPlay.index].label}</small></span><Play size={16} fill="currentColor"/></button></div>,document.body)}
  </section>;
}

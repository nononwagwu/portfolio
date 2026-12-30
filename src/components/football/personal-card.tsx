"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, RotateCw, Github, Linkedin, FileText, Mail } from "lucide-react";
import { DATA } from "@/data/resume";

export default function PersonalCard(){
  const [flipped,setFlipped]=useState(false);
  return <section id="contact" className="personal-player-section" aria-labelledby="personal-card-heading">
    <div className="personal-player-copy">
      <p className="football-kicker">05 / PLAYER PROFILE</p>
      <h2 id="personal-card-heading">The player<br/>behind the work.</h2>
      <p>From Port Harcourt to Buffalo. I build software, explore machine learning, and work on problems that matter.</p>
      <p className="personal-card-hint">Flip my player card for my résumé and links.</p>
    </div>
    <div className="personal-card-scene">
      <div className={"personal-card-object"+(flipped?" is-flipped":"")}>
        <div className="personal-card-face personal-card-front" aria-hidden={flipped} inert={flipped}>
          <div className="personal-card-top"><span className="personal-crest">NN</span><span>PLAYER PROFILE<br/><small>PORTFOLIO EDITION</small></span></div>
          <div className="personal-card-graphic personal-card-portrait"><Image src="/player-cutout.webp" unoptimized alt="Nnonye Nwagwu" fill loading="eager" sizes="(max-width: 720px) 90vw, 420px"/>{!flipped&&<span>NIGERIA <i/> USA</span>}</div>
          <div className="personal-card-name"><span>Nnonye</span><span>Nwagwu</span></div>
          <p className="personal-card-position">SOFTWARE ENGINEERING · AI / ML</p>
          <div className="personal-card-facts"><div><small>BASE</small><strong>Buffalo, NY</strong></div><div><small>CLUB</small><strong>Canisius</strong></div></div>
          <button type="button" className="personal-card-flip" onClick={()=>setFlipped(true)} aria-label="Flip player card to view links"><RotateCw size={17}/> Flip card <ArrowUpRight size={15}/></button>
        </div>
        <div className="personal-card-face personal-card-reverse" aria-hidden={!flipped} inert={!flipped}>
          <div className="personal-card-top"><span className="personal-crest">NN</span><span>PLAYER PROFILE<br/><small>CONNECT</small></span></div>
          <h3>My links.</h3><p>Experience, code and connections.</p>
          <div className="personal-card-links">
            <Link href="/resume"><FileText size={19}/> Résumé <ArrowUpRight size={16}/></Link>
            <a href={DATA.contact.social.GitHub.url} target="_blank" rel="noreferrer"><Github size={19}/> GitHub <ArrowUpRight size={16}/></a>
            <a href={DATA.contact.social.LinkedIn.url} target="_blank" rel="noreferrer"><Linkedin size={19}/> LinkedIn <ArrowUpRight size={16}/></a>
            <a href={DATA.contact.social.email.url}><Mail size={19}/> Email <ArrowUpRight size={16}/></a>
          </div>
          <button type="button" className="personal-card-flip" onClick={()=>setFlipped(false)} aria-label="Flip player card to front"><RotateCw size={17}/> Flip back <ArrowUpRight size={15}/></button>
        </div>
      </div>
    </div>
  </section>;
}

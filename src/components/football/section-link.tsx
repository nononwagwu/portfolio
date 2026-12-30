"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";

export default function SectionLink({target,children,className,label,onNavigate}:{target:string;children:ReactNode;className?:string;label?:string;onNavigate?:()=>void}){
  const pathname=usePathname();
  const navigate=(event:MouseEvent<HTMLAnchorElement>)=>{
    if(pathname!=="/"||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const section=document.getElementById(target);
    if(!section)return;
    event.preventDefault();
    onNavigate?.();
    if(location.hash!=="#"+target)history.pushState(null,"","#"+target);
    const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    section.scrollIntoView({block:"start",behavior:reduce?"instant":"smooth"});
  };
  return <Link href={"/#"+target} className={className} aria-label={label} onClick={navigate}>{children}</Link>;
}

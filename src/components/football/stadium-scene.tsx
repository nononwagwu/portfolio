"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Component, useCallback, useMemo, useRef, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import type { MotionValue } from "motion/react";
import { PitchPlayers, MatchBall } from "./pitch-players";
import { players, formationGroups, type BallPass } from "./lineup";

const white = "#dce8e5";

function Box({ position, size, color, glow=false }: { position:[number,number,number]; size:[number,number,number]; color:string; glow?:boolean }) {
  return <mesh position={position}><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={0.84} emissive={glow?color:"#000000"} emissiveIntensity={glow?1.8:0}/></mesh>;
}
function Mark({x,z,w,l}:{x:number;z:number;w:number;l:number}) {
  return <mesh position={[x,0.027,z]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[w,l]}/><meshBasicMaterial color={white}/></mesh>;
}
// A real rounded stadium bowl. Geometry is deliberately procedural so the
// camera can travel through the same model rather than switching backgrounds.
const SEGMENTS=160;
function ringPoint(a:number,b:number,angle:number){
  const c=Math.cos(angle),n=Math.sin(angle);
  return [a*Math.sign(c)*Math.pow(Math.abs(c),.34),b*Math.sign(n)*Math.pow(Math.abs(n),.34)] as const;
}
function ringSurface(ia:number,ib:number,iy:number,oa:number,ob:number,oy:number,opening=false){
  const vertices:number[]=[];const indices:number[]=[];
  for(let i=0;i<=SEGMENTS;i++){
    const theta=i/SEGMENTS*Math.PI*2;
    const [ix,iz]=ringPoint(ia,ib,theta),[ox,oz]=ringPoint(oa,ob,theta);
    vertices.push(ix,iy,iz,ox,oy,oz);
  }
  for(let i=0;i<SEGMENTS;i++){
    const theta=(i+.5)/SEGMENTS*Math.PI*2;
    if(opening && Math.abs(theta-Math.PI/2)<.072)continue;
    const k=i*2;indices.push(k,k+1,k+2,k+1,k+3,k+2);
  }
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
function beam(a:THREE.Vector3,b:THREE.Vector3,thickness:number,color:string,key:string){
  const center=a.clone().add(b).multiplyScalar(.5), direction=b.clone().sub(a);
  const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),direction.clone().normalize());
  return <mesh key={key} position={center} quaternion={q}><boxGeometry args={[thickness,direction.length(),thickness]}/><meshStandardMaterial color={color} roughness={.87}/></mesh>;
}
const ROWS=24;
function StadiumBowl(){
  const parts=useMemo(()=>{
    const arr:{g:THREE.BufferGeometry;color:string;metal?:number}[]=[];
    for(let i=0;i<ROWS;i++){
      const upper=i>=12, row=upper?i-12:i;
      const a=(upper?49.1:36.6)+row*.93,b=(upper?68.4:55.7)+row*.99,y=(upper?10.2:.65)+row*.69;
      arr.push({g:ringSurface(a,b,y,a+.93,b+.99,y,true),color:row%2?"#8f9389":"#858a82"});
      arr.push({g:ringSurface(a+.93,b+.99,y,a+.94,b+1,y+.69,true),color:"#626f64"});
    }
    // Separate lower and upper stands with a real circulation concourse.
    arr.push({g:ringSurface(47.8,67.6,8.15,49.6,69.1,9.8),color:"#d6d5cb"});
    arr.push({g:ringSurface(47.6,67.4,8.25,47.65,67.45,9.55),color:"#4b5552"});
    arr.push({g:ringSurface(59.8,80.4,0,62.1,82.1,22.5),color:"#7c8581"});
    arr.push({g:ringSurface(60.3,80.8,18.65,62.6,82.7,19.2),color:"#c7c8be",metal:.15});
    // Cantilever roof: narrow canopy covers seats, pitch stays open.
    arr.push({g:ringSurface(55.8,75.3,21.35,63.8,84.1,23.9),color:"#aeb8ac",metal:.24});
    arr.push({g:ringSurface(55.75,75.25,21.15,55.95,75.45,21.5),color:"#78847e"});
    arr.push({g:ringSurface(63.7,84,23.7,64.1,84.4,23.8),color:"#e4e5dc"});
    return arr;
  },[]);
  const seats=useMemo(()=>{
    const matrices:THREE.Matrix4[]=[],colors:THREE.Color[]=[];
    const dummy=new THREE.Object3D();
    const palette=["#173d33","#204a3d","#54765e","#76887b","#d1c9b5","#b5b19f"].map(c=>new THREE.Color(c));
    const rand=(n:number)=>{const v=Math.sin(n*127.1+91.7)*43758.5453;return v-Math.floor(v);};
    for(let tier=0;tier<ROWS;tier++){
      const upper=tier>=12,row=upper?tier-12:tier;
      const a=(upper?49.1:36.6)+row*.93+.4,b=(upper?68.4:55.7)+row*.99+.42,y=(upper?10.2:.65)+row*.69+.3;
      // Equal arc-length sampling creates realistic seat spacing at corners.
      const path=[0];let length=0;let prev=ringPoint(a,b,0);
      for(let j=1;j<=720;j++){const next=ringPoint(a,b,j/720*Math.PI*2);length+=Math.hypot(next[0]-prev[0],next[1]-prev[1]);path.push(length);prev=next;}
      const count=Math.floor(length/.68);
      let cursor=1;
      for(let j=0;j<count;j++){
        const target=j/count*length;
        while(cursor<720&&path[cursor]<target)cursor++;
        const theta=(cursor-1+(target-path[cursor-1])/Math.max(.001,path[cursor]-path[cursor-1]))/720*Math.PI*2;
        const [x,z]=ringPoint(a,b,theta);
        if((z>0&&Math.abs(x)<6.6&&tier<7)|| j%35<3)continue;
        const [nx,nz]=ringPoint(a,b,theta+.008);
        dummy.position.set(x,y,z);
        dummy.rotation.set(0,-Math.atan2(nz-z,nx-x),0);
        dummy.scale.set(.49,.48,.43);dummy.updateMatrix();matrices.push(dummy.matrix.clone());
        const section=Math.floor(j/35),v=rand(j+tier*2000);
        const stripe=section%6===3||section%6===4;
        colors.push(palette[stripe?(v>.8?4:2):v>.91?4:v>.65?1:0]);
      }
    }
    return {matrices,colors};
  },[]);
  const setSeats=useCallback((mesh:THREE.InstancedMesh|null)=>{if(!mesh)return;seats.matrices.forEach((matrix,i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,seats.colors[i]);});mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;},[seats]);
  const trusses=useMemo(()=>Array.from({length:44},(_,i)=>{
    const t=(i+.5)/44*Math.PI*2;
    const [ix,iz]=ringPoint(55.8,75.3,t),[ox,oz]=ringPoint(63.8,84.1,t);
    const a=new THREE.Vector3(ix,21.2,iz),b=new THREE.Vector3(ox,23.65,oz),c=new THREE.Vector3(ox,19.3,oz);
    return [a,b,c] as const;
  }),[]);
  return <group>
    {parts.map((part,i)=><mesh geometry={part.g} key={i} castShadow={i>=ROWS*2} receiveShadow><meshStandardMaterial color={part.color} side={THREE.DoubleSide} roughness={.85} metalness={part.metal??0}/></mesh>)}
    <instancedMesh args={[undefined,undefined,seats.matrices.length]} ref={setSeats}>
      <boxGeometry args={[1,1,1]}/><meshStandardMaterial roughness={.83}/>
    </instancedMesh>
    {trusses.map(([a,b,c],i)=><group key={i}>{beam(a,b,.2,"#6d7977","top")}{beam(a,c,.17,"#939c94","brace")}{beam(b,c,.24,"#727d78","outer")}{beam(a.clone().add(new THREE.Vector3(0,.24,0)),b.clone().add(new THREE.Vector3(0,.28,0)),.09,"#7d8b81","roof-seam")}
      <mesh position={[a.x,21.0,a.z]}><boxGeometry args={[1.6,.24,.5]}/><meshStandardMaterial color="#efeee5" emissive="#e4dfc9" emissiveIntensity={.35}/></mesh>
      <mesh position={[c.x,10,c.z]}><boxGeometry args={[.48,20,.48]}/><meshStandardMaterial color="#a4a79d"/></mesh>
    </group>)}
    {Array.from({length:32},(_,i)=>{
      const t=i/32*Math.PI*2,[x,z]=ringPoint(48.15,68.15,t);
      return <mesh position={[x,9.05,z]} rotation={[0,-t+Math.PI/2,0]} key={i}><boxGeometry args={[3.2,1.1,.3]}/><meshStandardMaterial color={i%4===0?"#d7d3c5":"#263f43"}/></mesh>;
    })}
  </group>;
}
function Net({side}:{side:number}){
  const geometry=useMemo(()=>{
    const points:number[]=[];
    const line=(a:number[],b:number[])=>points.push(...a,...b);
    for(let x=-3.6;x<3.7;x+=.34){line([x,2.65,side*50.4],[x,2.65,side*51.7]);line([x,2.65,side*51.7],[x,.08,side*52.8]);}
    for(let y=.12;y<2.7;y+=.27){const z=side*(52.8-y/2.7*1.1);line([-3.65,y,z],[3.65,y,z]);for(const x of [-3.65,3.65])line([x,y,side*50.4],[x,y,z]);}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(points,3));return g;
  },[side]);
  return <lineSegments geometry={geometry}><lineBasicMaterial color="#e7ece4" transparent opacity={.47}/></lineSegments>;
}
function PerimeterBoards(){
  const tex=useMemo(()=>{
    const c=document.createElement("canvas");c.width=1024;c.height=128;const ctx=c.getContext("2d")!;
    ctx.fillStyle="#e7e4d9";ctx.fillRect(0,0,1024,128);ctx.fillStyle="#263f43";ctx.font="bold 45px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("NN  /  THE PORTFOLIO",512,65);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
  },[]);
  return <group>{[-1,1].map(side=><group key={side}>
    {Array.from({length:9},(_,i)=><mesh key={i} position={[side*35.7,.57,-48+i*12]} rotation={[0,-side*Math.PI/2,0]}><planeGeometry args={[11.6,1.02]}/><meshStandardMaterial map={tex} color="#dddcd5" roughness={.9} side={THREE.DoubleSide}/></mesh>)}
    {Array.from({length:6},(_,i)=><mesh key={i} position={[-29+i*11.6,.57,side*54]} rotation={[0,side===1?Math.PI:0,0]} visible={side<0||i!==2&&i!==3}><planeGeometry args={[11.25,1.02]}/><meshStandardMaterial map={tex} color="#dddcd5" side={THREE.DoubleSide}/></mesh>)}
  </group>)}</group>;
}
function TunnelIdentity(){
  const textures=useMemo(()=>{
    const make=(city:string,sub:string,side:number)=>{
      const canvas=document.createElement("canvas");canvas.width=1024;canvas.height=680;
      const ctx=canvas.getContext("2d")!;
      ctx.fillStyle="#24473a";ctx.fillRect(0,0,1024,680);
      ctx.fillStyle="#2c553f";for(let i=0;i<8;i++)ctx.fillRect(i*162-300,0,66,680);
      ctx.strokeStyle="#ccb989";ctx.lineWidth=6;ctx.strokeRect(35,35,954,610);
      ctx.fillStyle="#e8dbb5";ctx.beginPath();ctx.moveTo(455,120);ctx.lineTo(569,120);ctx.lineTo(569,226);ctx.lineTo(512,268);ctx.lineTo(455,226);ctx.closePath();ctx.fill();
      ctx.fillStyle="#254a36";ctx.font="bold 51px Arial";ctx.textAlign="center";ctx.fillText("NN",512,194);
      ctx.fillStyle="#eee6cf";ctx.font="700 65px Georgia";ctx.fillText(city,512,386);
      ctx.font="500 28px Arial";ctx.fillStyle="#dbca9e";ctx.fillText(sub,512,449);
      ctx.fillStyle="#e7dcc0";ctx.font="700 21px Arial";ctx.fillText(side<0?"WHERE IT BEGAN":"WHERE I BUILD",512,564);
      const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
    };
    const arch=document.createElement("canvas");arch.width=1400;arch.height=146;
    const ctx=arch.getContext("2d")!;ctx.fillStyle="#294837";ctx.fillRect(0,0,1400,146);
    ctx.strokeStyle="#d5c19b";ctx.lineWidth=3;ctx.strokeRect(12,12,1376,122);ctx.fillStyle="#f2e8d2";ctx.font="bold 42px Georgia";ctx.textAlign="center";ctx.fillText("NN",100,86);ctx.font="bold 27px Arial";ctx.fillText("MATCHDAY",1270,82);
    const a=new THREE.CanvasTexture(arch);a.colorSpace=THREE.SRGBColorSpace;a.anisotropy=4;
    return {left:make("PORT HARCOURT","NIGERIA", -1),right:make("BUFFALO","NEW YORK",1),arch:a};
  },[]);
  return <group>
    {[-1,1].map(side=><group key={side}>
      <mesh position={[side*5.32,3.35,64]} rotation={[0,-side*Math.PI/2,0]}><planeGeometry args={[3.46,2.7]}/><meshStandardMaterial map={side<0?textures.left:textures.right} roughness={.88} side={THREE.DoubleSide}/></mesh>
      <Box position={[side*5.28,1.85,64]} size={[.13,.13,3.46]} color="#d6c7a1"/>
      <Box position={[side*5.26,4.81,64]} size={[.22,.16,3.52]} color="#465d48"/>
      <Box position={[side*5.29,3.05,59.3]} size={[.18,4.4,1.45]} color="#33513e"/>
      <Box position={[side*5.17,3.05,59.3]} size={[.05,4.1,.13]} color="#d6c7a1"/>
    </group>)}
    <mesh position={[0,5.45,57.5]}><planeGeometry args={[11.3,.78]}/><meshStandardMaterial map={textures.arch} roughness={.88}/></mesh>
    {/* Warm, practical ceiling fixtures with beams and inset panels. */}
    {[60,64,68,72,76].map((z,i)=><group key={z}>
      <Box position={[0,5.91,z]} size={[11.0,.22,.32]} color="#485b4a"/>
      <Box position={[0,5.79,z-1.2]} size={[4.4,.13,.65]} color="#84907c"/>
      <Box position={[0,5.69,z-1.2]} size={[4.1,.075,.46]} color="#fff4d6" glow/>
      <Box position={[-3.4,5.88,z-1.2]} size={[1.1,.06,2.2]} color={i%2?"#7a8574":"#89927f"}/>
      <Box position={[3.4,5.88,z-1.2]} size={[1.1,.06,2.2]} color={i%2?"#7a8574":"#89927f"}/>
    </group>)}
    <Box position={[0,.127,67]} size={[3.6,.02,20.2]} color="#344d3b"/>
    {[-1,1].map(side=><Box key={side} position={[side*1.76,.142,67]} size={[.06,.015,20.2]} color="#cbba94"/>)}
  </group>;
}
function Stadium() {
  const stripes = useMemo(()=>Array.from({length:12},(_,i)=>i),[]);
  const concrete=useMemo(()=>{
    const data=new Uint8Array(128*128*4);let seed=37;
    for(let i=0;i<data.length;i+=4){seed=(seed*16807)%2147483647;const tone=188+Math.floor(seed/2147483647*56);data[i]=tone;data[i+1]=tone;data[i+2]=tone;data[i+3]=255;}
    const t=new THREE.DataTexture(data,128,128);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,5);t.needsUpdate=true;return t;
  },[]);
  const grass=useMemo(()=>{
    const data=new Uint8Array(192*192*4);let seed=491;
    for(let i=0;i<data.length;i+=4){seed=(seed*16807)%2147483647;const tone=180+Math.floor((seed/2147483647)*75);data[i]=tone;data[i+1]=tone;data[i+2]=tone;data[i+3]=255;}
    const t=new THREE.DataTexture(data,192,192);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(15,3);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t;
  },[]);
  return <group>
    <mesh position={[0,-1.35,0]} rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[950,950]}/><meshStandardMaterial color="#819f80" roughness={1}/></mesh>
    <Box position={[0,-.65,0]} size={[154,1.2,180]} color="#696f62"/>
    <mesh position={[0,-1.31,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[73,98,64]}/><meshStandardMaterial color="#a2aa99" roughness={1} side={THREE.DoubleSide}/></mesh>
    {[-1,1].map(x=><group key={x}>
      <Box position={[x*84,-1.02,0]} size={[8,.4,194]} color="#91998a"/>
      <Box position={[x*96,-1.06,0]} size={[8,.4,210]} color="#596e57"/>
    </group>)}
    {stripes.map(i=><mesh key={i} position={[0,0,-55+(i+.5)*110/12]} rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[72,110/12+.05]}/><meshStandardMaterial color={i%2===0?"#5fa04c":"#3e823b"} map={grass} roughness={1}/></mesh>)}
    <Mark x={-32} z={0} w={.22} l={100}/><Mark x={32} z={0} w={.22} l={100}/>
    <Mark x={0} z={-50} w={64} l={.22}/><Mark x={0} z={50} w={64} l={.22}/><Mark x={0} z={0} w={64} l={.22}/>
    <mesh position={[0,.031,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[8.85,9.1,72]}/><meshBasicMaterial color={white} side={THREE.DoubleSide}/></mesh>
    <mesh position={[0,.04,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.28,20]}/><meshBasicMaterial color={white}/></mesh>
    {[-1,1].map(side=><group key={side}>
      <Mark x={0} z={side*34} w={34} l={.22}/><Mark x={-17} z={side*42} w={.22} l={16}/><Mark x={17} z={side*42} w={.22} l={16}/>
      <Mark x={0} z={side*44} w={14} l={.19}/><Mark x={-7} z={side*47} w={.19} l={6}/><Mark x={7} z={side*47} w={.19} l={6}/>
      <Box position={[-3.7,1.35,side*50.4]} size={[.16,2.7,.16]} color="#e7edf4"/><Box position={[3.7,1.35,side*50.4]} size={[.16,2.7,.16]} color="#e7edf4"/><Box position={[0,2.7,side*50.4]} size={[7.6,.16,.16]} color="#e7edf4"/>
      <Net side={side}/><mesh position={[0,.032,side*39]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.24,20]}/><meshBasicMaterial color={white}/></mesh><mesh position={[0,.032,side*39]} rotation={[-Math.PI/2,0,side>0?0:Math.PI]}><ringGeometry args={[8.85,9.08,48,1,.58,Math.PI-1.16]}/><meshBasicMaterial color={white} side={THREE.DoubleSide}/></mesh>
    </group>)}
    <StadiumBowl/><PerimeterBoards/>
    {/* Service walkway and concrete player tunnel, with neutral matchday signage. */}
    {[-1,1].map(side=><mesh key={side} position={[side*5.8,3,67]} castShadow receiveShadow><boxGeometry args={[.8,6,21]}/><meshStandardMaterial color="#90988e" map={concrete} roughness={1}/></mesh>)}
    <Box position={[0,6.15,69]} size={[12.4,.45,17]} color="#747d73"/>
    <Box position={[0,.07,67]} size={[12,.11,22]} color="#555c53"/>
    {[-1,1].map(side=> <group key={side}>
      <Box position={[side*5.35,1.37,67]} size={[.15,.5,20.4]} color="#244b45"/>
      <Box position={[side*5.33,.22,67]} size={[.15,.36,20.4]} color="#343c35"/>
      {[58,62,66,70,74].map(z=><group key={z}>
        <Box position={[side*5.3,2.7,z]} size={[.28,5.4,.34]} color="#626e64"/>
        <Box position={[side*5.28,4.8,z]} size={[.22,.21,1.8]} color="#faf4df" glow/>
        <Box position={[side*5.31,1.04,z]} size={[.08,.12,3.65]} color="#b6b7ac"/>
      </group>)}
      {[60,64,68,72,76].map(z=><Box key={z} position={[side*3.6,5.87,z]} size={[.12,.09,.65]} color="#e2dbbe"/>)}
    </group>)}
    <Box position={[0,6.02,56.5]} size={[12,.75,.38]} color="#a9ada0"/><TunnelIdentity/>
  </group>;
}

type LabelRefs = RefObject<(HTMLButtonElement|null)[]>;
function CameraRig({ entered, progress, reduced, labelRefs, groupRefs, groupMarkerRefs, expandedGroups, passing }: {entered:boolean; progress:MotionValue<number>; reduced:boolean; labelRefs:LabelRefs;groupRefs:LabelRefs;groupMarkerRefs:LabelRefs;expandedGroups:number[];passing:BallPass|null}) {

  const p=useMemo(()=>new THREE.Vector3(),[]);
  const target=useRef(new THREE.Vector3(0,2,-2));
  const t=useRef(0);
  const reveal=useRef([0,0,0,1]);
  const focusAmount=useRef(0);
  const focusTarget=useRef(new THREE.Vector3());
  const focusPosition=useRef(new THREE.Vector3());
  const intro=useMemo(()=>new THREE.Vector3(0,2.55,75.5),[]);
  const overhead=useMemo(()=>new THREE.Vector3(),[]);
  const walk=useMemo(()=>new THREE.Vector3(0,3.7,53),[]);
  const mid=useMemo(()=>new THREE.Vector3(),[]);
  useFrame(({camera,size},delta)=>{
    const mobile=size.width/size.height<1.1;
    overhead.set(mobile?0:18,mobile?203:145,mobile?84:113);
    const desired=THREE.MathUtils.clamp(progress.get()/0.7,0,1);
    t.current=reduced?(desired>=.99?1:0):THREE.MathUtils.damp(t.current,desired,12,delta);
    const s=t.current;
    if(camera instanceof THREE.PerspectiveCamera){
      const narrow=size.width/size.height;
      const introFov=narrow<.58?65:narrow<.85?54:45;
      const fov=THREE.MathUtils.lerp(introFov,45,THREE.MathUtils.clamp(s/.72,0,1));
      if(Math.abs(camera.fov-fov)>.08){camera.fov=fov;camera.updateProjectionMatrix();}
    }
    if(s<.32){
      const q=s/.32;
      camera.position.copy(intro).lerp(walk,q);
      target.current.set(0,2,-13);
    }else{
      const q=(s-.32)/.68;
      const smooth=q*q*(3-2*q);
      mid.set(0,walk.y,walk.z);
      camera.position.copy(mid).lerp(overhead,smooth);
      target.current.set(0,2*(1-smooth),-13*(1-smooth));
    }
    if(passing){
      const from=players[passing.from],to=passing.to===null?{x:0,z:-52.5}:players[passing.to];
      const cx=(from.x+to.x)/2,cz=(from.z+to.z)/2;
      const distance=Math.hypot(from.x-to.x,from.z-to.z);
      focusTarget.current.set(cx,0,cz);
      focusPosition.current.set(cx+(mobile?0:13),mobile?125:Math.max(72,58+distance*.6),cz+(mobile?60:55));
    }
    focusAmount.current=reduced?0:THREE.MathUtils.damp(focusAmount.current,passing ? .86 : 0,7,delta);
    camera.position.lerp(focusPosition.current,focusAmount.current);
    target.current.lerp(focusTarget.current,focusAmount.current);
    camera.lookAt(target.current);
    camera.updateMatrixWorld();
    formationGroups.forEach((group,index)=>{
      const open=index===3||expandedGroups.includes(index);
      reveal.current[index]=reduced?(open?1:0):THREE.MathUtils.damp(reveal.current[index],open?1:0,12,delta);
      p.set(0,.05,group.z+3.3).project(camera);
      const el=groupRefs.current[index];
      if(el){el.style.top=((1-p.y)*size.height/2)+"px";el.style.opacity=entered&&s>.86&&!passing?"1":"0";el.style.visibility=entered&&s>.86&&!passing?"visible":"hidden";}
      const groupMarker=groupMarkerRefs.current[index];
      if(groupMarker){
        const visible=entered&&s>.82&&!open&&!passing&&reveal.current[index]<.35;
        groupMarker.style.left=((p.x+1)*size.width/2)+"px";
        groupMarker.style.top=((1-p.y)*size.height/2)+"px";
        groupMarker.style.opacity=visible?String(Math.min(1,(s-.82)/.15)):"0";
        groupMarker.style.visibility=visible?"visible":"hidden";
        groupMarker.style.pointerEvents=visible?"auto":"none";
      }
    });
    players.forEach((player,index)=>{
      const element=labelRefs.current[index];
      if(!element)return;
      const g=index<3?0:index<6?1:index<10?2:3;
      const spread=reveal.current[g];
      const open=g===3||expandedGroups.includes(g);
      p.set(player.x*spread,.05,player.z+2.5).project(camera);
      const visible = entered && s>.82 && spread>.06 && (!passing||passing.from===index||passing.to===index) && p.z < 1 && Math.abs(p.x)<1.1 && Math.abs(p.y)<1.1;
      element.style.left=((p.x+1)*size.width/2)+"px";
      element.style.top=((1-p.y)*size.height/2)+"px";
      element.style.opacity=visible?String(Math.min(1,(s-.82)/.15)*Math.min(1,spread*1.6)):"0";
      element.style.visibility=visible?"visible":"hidden";
      element.style.pointerEvents=visible&&open&&spread>.78?"auto":"none";
    });
  });
  return null;
}

class SceneBoundary extends Component<{children:ReactNode},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed?<div className="stadium-fallback" aria-hidden="true"/>:this.props.children;}
}
export default function StadiumScene({entered,progress,selected,labelRefs,groupRefs,groupMarkerRefs,expandedGroups,reduced,passing,active,scored}:{entered:boolean;progress:MotionValue<number>;selected:number|null;labelRefs:LabelRefs;groupRefs:LabelRefs;groupMarkerRefs:LabelRefs;expandedGroups:number[];reduced:boolean;passing:BallPass|null;active:number;scored:boolean}) {
  return <SceneBoundary><Canvas shadows onCreated={({gl})=>{gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=true;}} camera={{position:[0,2.55,75.5],fov:45,near:.1,far:400}} dpr={[1,1.25]} gl={{antialias:true,alpha:false,powerPreference:"high-performance"}} fallback={<div className="stadium-fallback" aria-hidden="true"/>}>
    <color attach="background" args={["#c5cfc9"]}/>
    <fog attach="fog" args={["#c5cfc9",185,360]}/>
    <ambientLight intensity={.82}/>
    <hemisphereLight args={["#f2f6f9","#75855b",1.5]}/>
    <directionalLight position={[-65,105,30]} intensity={2.2} color="#fff8e9" castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-105} shadow-camera-right={105} shadow-camera-top={105} shadow-camera-bottom={-105} shadow-camera-far={280} shadow-normalBias={.12} shadow-bias={-.0004}/>
    <Stadium/><PitchPlayers entered={entered} selected={selected} expandedGroups={expandedGroups} reduced={reduced} passing={passing}/><MatchBall entered={entered} active={active} passing={passing} scored={scored} reduced={reduced}/><CameraRig entered={entered} progress={progress} reduced={reduced} labelRefs={labelRefs} groupRefs={groupRefs} groupMarkerRefs={groupMarkerRefs} expandedGroups={expandedGroups} passing={passing}/>
  </Canvas></SceneBoundary>;
}

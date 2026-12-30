"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Component, useMemo, useRef, type ReactNode, type RefObject } from "react";
import * as THREE from "three";

type BallProps = {skills: readonly string[]; labels: RefObject<(HTMLSpanElement|null)[]>; paused:boolean; reduced:boolean; dragRotation:RefObject<number>};

// A truncated icosahedron (12 pentagons, 20 hexagons) with curved leather panels.
function footballPanels(){
 const ico=new THREE.IcosahedronGeometry(1,0),source=ico.getAttribute("position");
 const vertices:THREE.Vector3[]=[],faces:number[][]=[];
 for(let i=0;i<source.count;i+=3){
  const face:number[]=[];
  for(let j=0;j<3;j++){
   const v=new THREE.Vector3().fromBufferAttribute(source,i+j).normalize();
   let idx=vertices.findIndex(p=>p.distanceToSquared(v)<1e-9);
   if(idx<0){idx=vertices.length;vertices.push(v);}
   face.push(idx);
  }
  faces.push(face);
 }
 ico.dispose();
 const adjacent=vertices.map(()=>new Set<number>());
 for(const [a,b,c] of faces){adjacent[a].add(b).add(c);adjacent[b].add(a).add(c);adjacent[c].add(a).add(b);}
 const cut=(i:number,j:number)=>vertices[i].clone().lerp(vertices[j],1/3).normalize();
 const panelGroups:[THREE.Vector3[][],THREE.Vector3[][]]=[[],[]];
 for(let i=0;i<vertices.length;i++){
  const normal=vertices[i],u=new THREE.Vector3(0,1,0).cross(normal).normalize();
  if(u.lengthSq()<.05)u.set(1,0,0).cross(normal).normalize();
  const v=normal.clone().cross(u).normalize();
  const points=[...adjacent[i]].map(j=>cut(i,j)).sort((a,b)=>Math.atan2(a.dot(v),a.dot(u))-Math.atan2(b.dot(v),b.dot(u)));
  panelGroups[0].push(points);
 }
 for(const [a,b,c] of faces)panelGroups[1].push([cut(a,b),cut(b,a),cut(b,c),cut(c,b),cut(c,a),cut(a,c)]);
 return panelGroups.map(panels=>{
  const coords:number[]=[],normals:number[]=[];
  const emit=(a:THREE.Vector3,b:THREE.Vector3,c:THREE.Vector3)=>{
   if(b.clone().sub(a).cross(c.clone().sub(a)).dot(a)<0)[b,c]=[c,b];
   for(const unit of [a,b,c]){coords.push(unit.x*1.53,unit.y*1.53,unit.z*1.53);normals.push(unit.x,unit.y,unit.z);}
  };
  const steps=8;
  for(const panel of panels){
   const center=panel.reduce((a,b)=>a.add(b),new THREE.Vector3()).normalize();
   const points=panel.map(v=>v.clone().lerp(center,.018).normalize());
   for(let k=0;k<points.length;k++){
    const b=points[k],c=points[(k+1)%points.length];
    const point=(i:number,j:number)=>center.clone().multiplyScalar(1-(i+j)/steps).addScaledVector(b,i/steps).addScaledVector(c,j/steps).normalize();
    for(let i=0;i<steps;i++)for(let j=0;j<steps-i;j++){
     emit(point(i,j),point(i+1,j),point(i,j+1));
     if(i+j<steps-1)emit(point(i+1,j),point(i+1,j+1),point(i,j+1));
    }
   }
  }
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(coords,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(normals,3));return g;
 });
}
function Scene({skills,labels,paused,reduced,dragRotation}:BallProps){
 const ball=useRef<THREE.Group>(null);
 const phase=useRef(.15);

 const p=useMemo(()=>new THREE.Vector3(),[]);
 const [dark,light]=useMemo(()=>footballPanels(),[]);
 const orbit=useMemo(()=>{
    const pts:THREE.Vector3[]=[];
    for(let i=0;i<=120;i++){const a=i/120*Math.PI*2;pts.push(new THREE.Vector3(Math.cos(a)*2.65,Math.sin(a)*1.85,Math.sin(a)*.76));}
    const geometry=new THREE.BufferGeometry().setFromPoints(pts);
    return new THREE.Line(geometry,new THREE.LineBasicMaterial({color:"#d1dcb9",transparent:true,opacity:.25}));
 },[]);
 useFrame(({camera,size},delta)=>{
   if(!paused&&!reduced)phase.current+=delta*.2;
   const turn=phase.current+dragRotation.current;
   camera.position.z=size.width/size.height>1.55?6.65:7.8;camera.updateMatrixWorld();
   if(ball.current){ball.current.rotation.y=turn*.87;ball.current.rotation.z=-.2+Math.sin(turn*.5)*.075;ball.current.rotation.x=.14;}
   skills.forEach((_,i)=>{
     const el=labels.current[i];if(!el)return;
     const angle=turn+i/skills.length*2*Math.PI;
     p.set(Math.cos(angle)*2.65,Math.sin(angle)*1.85,Math.sin(angle)*.76);
     const front=p.z>0;
     p.project(camera);
     el.style.left=((p.x+1)*size.width/2)+"px";
     el.style.top=((1-p.y)*size.height/2)+"px";
     el.style.zIndex=front?"3":"1";
     el.style.opacity=front?"1":".84";
     el.style.scale=front?"1":".88";
   });
 });
 return <>
  <ambientLight intensity={.7}/>
  <hemisphereLight args={["#ecf1e8","#355344",1.4]}/>
  <directionalLight position={[-3,5,5]} intensity={3.2} color="#fff6e1"/>
  <directionalLight position={[4,1,-4]} intensity={1.2} color="#d5ebc8"/>
  <group ref={ball}>
   <mesh><sphereGeometry args={[1.505,64,40]}/><meshStandardMaterial color="#26392d" roughness={.76}/></mesh>
   <mesh geometry={dark}><meshStandardMaterial color="#244638" roughness={.52} metalness={.025}/></mesh>
   <mesh geometry={light}><meshStandardMaterial color="#f2ead7" roughness={.58} metalness={.01}/></mesh>
  </group>
  <primitive object={orbit}/>
 </>;
}
class BallBoundary extends Component<{children:ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?<div className="skills-ball-fallback" aria-hidden="true"/>:this.props.children;}
}
export default function SkillBallScene(props:BallProps){
 return <BallBoundary><Canvas camera={{position:[0,0,7.7],fov:44,near:.1,far:35}} gl={{alpha:true,antialias:true,powerPreference:"low-power"}} dpr={[1,1.4]} fallback={<div className="skills-ball-fallback"/>}><Scene {...props}/></Canvas></BallBoundary>;
}

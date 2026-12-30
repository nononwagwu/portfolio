"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { players, formationGroups, groupOfPlayer, type BallPass } from "./lineup";

// Shared low-poly model, vertex-coloured to keep the draw count low on phones.
function playerGeometry(keeper:boolean){
 const geometries:THREE.BufferGeometry[]=[];
 const shirt=keeper?"#d6a64f":"#174e3d",shorts=keeper?"#2f493c":"#e8e2cf",sock=keeper?"#e5c27b":"#245b45";
 const skin="#b4825b",boot="#24332c";
 function piece(g:THREE.BufferGeometry,c:string,x:number,y:number,z:number,rx=0,rz=0){
   g.rotateX(rx);g.rotateZ(rz);g.translate(x,y,z);const color=new THREE.Color(c);const arr=new Float32Array(g.getAttribute("position").count*3);
   for(let i=0;i<arr.length;i+=3){arr[i]=color.r;arr[i+1]=color.g;arr[i+2]=color.b;}
   g.setAttribute("color",new THREE.BufferAttribute(arr,3));geometries.push(g);
 }
 for(const sign of [-1,1]){
   piece(new THREE.BoxGeometry(.30,.16,.49),boot,sign*.21,.10,.10);
   piece(new THREE.CylinderGeometry(.12,.105,.57,9),sock,sign*.21,.42,0);
   piece(new THREE.CylinderGeometry(.16,.13,.24,9),skin,sign*.21,.82,0);
   piece(new THREE.CylinderGeometry(.205,.185,.39,10),shorts,sign*.21,1.08,0);
   piece(new THREE.CylinderGeometry(.17,.15,.29,10),shirt,sign*.52,1.92,0,0,sign*.38);
   piece(new THREE.CylinderGeometry(.105,.09,.44,9),skin,sign*.65,1.59,0,0,sign*.18);
   piece(new THREE.SphereGeometry(.105,9,7),skin,sign*.69,1.36,0);
   piece(new THREE.CylinderGeometry(.137,.137,.065,9),"#e6dcc5",sign*.21,.62,0);
 }
 piece(new THREE.BoxGeometry(.78,.23,.43),shorts,0,1.31,0);
 piece(new THREE.CylinderGeometry(.5,.36,.68,12),shirt,0,1.76,0);
 piece(new THREE.BoxGeometry(.75,.12,.43),keeper?"#896b2c":"#deceaa",0,2.06,0);
 piece(new THREE.CylinderGeometry(.105,.13,.17,9),skin,0,2.17,0);
 piece(new THREE.SphereGeometry(.255,14,10),skin,0,2.46,0);
 piece(new THREE.SphereGeometry(.259,14,8,0,Math.PI*2,0,Math.PI*.47),"#292a26",0,2.48,0);
 const merged=mergeGeometries(geometries,false)!;geometries.forEach(g=>g.dispose());return merged;
}
export function PitchPlayers({entered,selected,expandedGroups,reduced,passing}:{entered:boolean;selected:number|null;expandedGroups:number[];reduced:boolean;passing:BallPass|null}){
 const individual=useRef<(THREE.Group|null)[]>([]),grouped=useRef<(THREE.Group|null)[]>([]);
 const reveal=useRef([0,0,0,1]);
 const [outfield,keeper]=useMemo(()=>[playerGeometry(false),playerGeometry(true)],[]);
 const mat=useMemo(()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.76}),[]);
 useFrame((_,delta)=>{
    formationGroups.forEach((group,i)=>{
      const open=i===3||expandedGroups.includes(i);
      reveal.current[i]=reduced?(open?1:0):THREE.MathUtils.damp(reveal.current[i],open?1:0,12,delta);
      if(grouped.current[i])grouped.current[i]!.visible=!open&&reveal.current[i]<.4;
    });
    players.forEach((player,i)=>{
      const g=groupOfPlayer(i),piece=individual.current[i];if(!piece)return;
      const r=reveal.current[g];piece.position.x=player.x*r;piece.visible=r>.06;
      piece.scale.setScalar(.65+.35*r);
      if(passing?.from===i||passing?.to===i){
        const other=passing.from===i?(passing.to===null?{x:0,z:-52.5}:players[passing.to]):players[passing.from];
        piece.rotation.y=THREE.MathUtils.damp(piece.rotation.y,Math.atan2(other.x-player.x,other.z-player.z),6,delta);
        piece.rotation.x=THREE.MathUtils.damp(piece.rotation.x,passing.from===i?-.12:0,7,delta);
      }else{piece.rotation.y=THREE.MathUtils.damp(piece.rotation.y,0,7,delta);piece.rotation.x=THREE.MathUtils.damp(piece.rotation.x,0,7,delta);}
    });
 });
 return <group visible={entered}>
    {formationGroups.slice(0,3).map((group,index)=><group ref={el=>{grouped.current[index]=el;}} key={group.label} position={[0,0,group.z]}>
      <mesh position={[0,.045,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[1.45,28]}/><meshBasicMaterial color="#253e2b" transparent opacity={.35}/></mesh>
      <mesh position={[0,.055,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[1.65,1.9,42]}/><meshBasicMaterial color="#e9dcb4"/></mesh>
      <mesh geometry={outfield} material={mat} scale={2.7}/>
    </group>)}
    {players.map((player,index)=><group ref={el=>{individual.current[index]=el;}} key={player.id} position={[player.x,0,player.z]}>
      <mesh position={[0,.035,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[1.35,28]}/><meshBasicMaterial color="#233e29" transparent opacity={.42}/></mesh>
      <mesh position={[0,.045,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[1.25,1.47,36]}/><meshBasicMaterial color={selected===index||passing?.to===index||passing?.from===index?"#f4d87e":"#fff5d8"}/></mesh>
      <mesh geometry={index===10?keeper:outfield} material={mat} scale={2.3}/>
    </group>)}
 </group>;
}

export function MatchBall({entered,active,passing,scored,reduced}:{entered:boolean;active:number;passing:BallPass|null;scored:boolean;reduced:boolean}){
 const ball=useRef<THREE.Group>(null);const elapsed=useRef(0);const last=useRef(-1);
 const trail=useMemo(()=>{
    if(!passing)return null;
    const f=players[passing.from],t=passing.to===null?{x:0,z:-52.5}:players[passing.to],points:THREE.Vector3[]=[];
    for(let i=0;i<=40;i++){const p=i/40;points.push(new THREE.Vector3(THREE.MathUtils.lerp(f.x,t.x,p),.065,THREE.MathUtils.lerp(f.z,t.z,p)));}
    const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineDashedMaterial({color:"#fff1af",dashSize:1.4,gapSize:.75,transparent:true,opacity:.9}));line.computeLineDistances();return line;
 },[passing]);
 useFrame((_,delta)=>{
    if(!ball.current)return;
    const piece=ball.current;
    if(passing){
      if(last.current!==passing.id){last.current=passing.id;elapsed.current=0;}
      elapsed.current+=delta;
      const q=reduced?1:THREE.MathUtils.clamp((elapsed.current-.14)/(passing.duration/1000-.14),0,1);
      const from=players[passing.from],to=passing.to===null?{x:0,z:-52.5}:players[passing.to];
      const arc=(from.number===1?5.0:passing.to===null?3.0:1.2)*Math.sin(Math.PI*q)+(from.number===1?4.0*(1-q):0);
      piece.position.set(THREE.MathUtils.lerp(from.x,to.x,q),.7+arc,THREE.MathUtils.lerp(from.z-1.6,to.z-1.6,q));
      piece.rotation.x+=delta*7;
    }else if(scored)piece.position.set(0,.7,-53.5);
    else{
      const player=players[active];piece.position.set(player.x+1.35,.7,player.z-1.7);
    }
 });
 return <group visible={entered}>
   {trail&&!reduced&&<primitive object={trail}/>}
   <group ref={ball}>
     <mesh><sphereGeometry args={[.7,16,10]}/><meshStandardMaterial color="#fff7e1" roughness={.62}/></mesh>
     {[[0,.65,0],[.6,.22,0],[-.6,.22,0],[0,.2,.61],[0,.2,-.61]].map((v,i)=><mesh key={i} position={v as [number,number,number]}><sphereGeometry args={[.24,7,5]}/><meshStandardMaterial color="#234c36" roughness={.77}/></mesh>)}
   </group>
 </group>;
}

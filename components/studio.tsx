"use client";
import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { GlbOrFallback } from "@/lib/glb-model";
import { deliverFile } from "@/lib/deliver-file";
/* NEXTLI visor 3D real: urna, figura, huella y serigrafía son objetos de una misma escena.
   Inicio limpio, todo opcional en «Sin» por defecto. Solo animales GLB existentes. */
type Soporte = { y: number; ancho: number; fondo: number; frenteZ: number; frenteY: number; radio: number };
type Urna = { id: string; nombre: string; img: string; soporte: Soporte };
const S = (y:number,ancho:number,fondo:number,frenteZ:number,frenteY:number,radio=1):Soporte=>({y,ancho,fondo,frenteZ,frenteY,radio});
const URNAS: Urna[] = [
 {id:"luna",nombre:"Luna",img:"/images/urnas/luna.webp",soporte:S(0.52,1.15,0.62,0.72,0.28,1.05)},
 {id:"clasica",nombre:"Clásica",img:"/images/urnas/clasica.webp",soporte:S(1.62,0.95,0.95,0.86,0.78,0.88)},
 {id:"corazon",nombre:"Corazón",img:"/images/urnas/corazon.webp",soporte:S(1.58,0.62,0.55,0.42,0.82,0.95)},
 {id:"casita-lisa",nombre:"Casita lisa",img:"/images/urnas/casita-lisa.webp",soporte:S(1.72,0.55,0.8,0.66,0.72,1.15)},
 {id:"casita-teja",nombre:"Casita teja",img:"/images/urnas/casita-teja.webp",soporte:S(1.78,0.5,0.75,0.62,0.7,1.05)},
 {id:"hueso-solido",nombre:"Hueso sólido",img:"/images/urnas/hueso-cromado.webp",soporte:S(0.72,1.25,0.72,0.62,0.36,1.15)},
 {id:"talavera-pewter",nombre:"Talavera Pewter",img:"/images/urnas/talavera-pewter.webp",soporte:S(1.5,0.9,0.9,0.92,0.72,0.95)},
 {id:"talavera",nombre:"Talavera",img:"/images/urnas/talavera.webp",soporte:S(1.58,0.82,0.82,0.8,0.76,0.82)},
 {id:"cofre",nombre:"Cofre",img:"/images/urnas/cofre.webp",soporte:S(1.42,1.05,0.72,0.68,0.66,1.2)},
 {id:"estrella",nombre:"Estrella acostada",img:"/images/urnas/estrella.webp",soporte:S(0.55,0.9,0.9,0.78,0.28,1.05)},
 {id:"nube",nombre:"Nube",img:"/images/urnas/nube.webp",soporte:S(1.28,0.95,0.72,0.66,0.62,1.05)},
 {id:"esfera",nombre:"Esfera",img:"/images/urnas/esfera.webp",soporte:S(1.62,0.55,0.55,0.82,0.8,0.85)},
 {id:"cilindro",nombre:"Cilindro",img:"/images/urnas/cilindro.webp",soporte:S(1.6,0.95,0.95,0.82,0.8,0.82)},
 {id:"sol",nombre:"Sol",img:"/images/urnas/sol.webp",soporte:S(1.86,0.62,0.55,0.4,0.92,0.95)},
 {id:"cruz",nombre:"Cruz religiosa",img:"/images/urnas/cruz.webp",soporte:S(1.98,0.5,0.5,0.36,0.95,0.7)},
 {id:"ala",nombre:"Ala",img:"/images/urnas/ala.webp",soporte:S(1.82,0.55,0.5,0.38,0.85,0.75)},
 {id:"arcoiris",nombre:"Arcoíris",img:"/images/urnas/arcoiris.webp",soporte:S(1.58,0.7,0.62,0.42,0.72,1)},
 {id:"libro",nombre:"Libro",img:"/images/urnas/libro.webp",soporte:S(1.28,1.05,0.7,0.5,0.64,1.2)},
];
const ANIMALES=[
 {id:"perro",nombre:"Perro",glb:"/models/animales/perro.glb",img:"/images/animales/perro.webp",alto:0.78},
 {id:"gato",nombre:"Gato",glb:"/models/animales/gato.glb",img:"/images/animales/gato.webp",alto:0.72},
 {id:"conejo",nombre:"Conejo",glb:"/models/animales/conejo.glb",img:"/images/animales/conejo.webp",alto:0.74},
 {id:"loro",nombre:"Loro",glb:"/models/animales/loro.glb",img:"/images/animales/loro.webp",alto:0.7},
 {id:"hamster",nombre:"Hámster",glb:"/models/animales/hamster.glb",img:"/images/animales/hamster.webp",alto:0.5},
 {id:"tortuga",nombre:"Tortuga",glb:"/models/animales/tortuga.glb",img:"/images/animales/tortuga.webp",alto:0.42},
];
const ELEMENTOS=["sol","cruz","ala","arcoiris","estrella","luna","corazon","hueso","huella","flor","mariposa","pluma"].map(id=>({id,nombre:({sol:"Sol",cruz:"Cruz religiosa",ala:"Ala",arcoiris:"Arcoíris",estrella:"Estrella",luna:"Luna",corazon:"Corazón",hueso:"Hueso",huella:"Huella",flor:"Flor",mariposa:"Mariposa",pluma:"Pluma"} as Record<string,string>)[id],img:`/images/figuras/${id}.webp`}));
const ACABADOS=[
 {id:"cromo",nombre:"Cromado extra brillante",color:"#e8edf2",metal:0.72,rug:0.08},
 {id:"negro",nombre:"Negro brillante",color:"#17181c",metal:0.9,rug:0.08},
 {id:"dorado",nombre:"Dorado brillante",color:"#e7b84f",metal:1,rug:0.06},
 {id:"blanco",nombre:"Blanco brillante",color:"#f7f3ea",metal:0.35,rug:0.12},
 {id:"grafito",nombre:"Grafito brillante",color:"#4b5058",metal:1,rug:0.1},
 {id:"cobre",nombre:"Cobre brillante",color:"#c47a56",metal:1,rug:0.06},
];
const VINILOS=[{id:"sin",nombre:"Sin serigrafía",color:""},{id:"negro",nombre:"Negro",color:"#111111"},{id:"blanco",nombre:"Blanco",color:"#ffffff"},{id:"plata",nombre:"Plata",color:"#d7dce2"},{id:"oro",nombre:"Oro",color:"#e8bd55"}];
const LETRAS=[{id:"clasica",nombre:"Clásica",fuente:"Georgia,serif",estilo:"italic"},{id:"elegante",nombre:"Elegante",fuente:"'Palatino Linotype',Georgia,serif",estilo:"italic"},{id:"moderna",nombre:"Moderna",fuente:"Inter,system-ui,sans-serif",estilo:"normal"},{id:"serif",nombre:"Serif",fuente:"'Times New Roman',serif",estilo:"normal"}];
type Pestana="urna"|"tapa"|"huella"|"texto"|"acabado";
function estrella(puntas=5,ext=1,int=0.48){const s=new THREE.Shape();for(let i=0;i<puntas*2;i++){const r=i%2?int:ext,a=(i/(puntas*2))*Math.PI*2-Math.PI/2;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?s.lineTo(x,y):s.moveTo(x,y);}s.closePath();return s;}
function corazon(){const s=new THREE.Shape();s.moveTo(0,-0.85);s.bezierCurveTo(-1.15,-0.05,-0.85,0.85,-0.38,0.85);s.bezierCurveTo(-0.12,0.85,0,0.62,0,0.45);s.bezierCurveTo(0,0.62,0.12,0.85,0.38,0.85);s.bezierCurveTo(0.85,0.85,1.15,-0.05,0,-0.85);return s;}
function cruz(){const s=new THREE.Shape();const p:[number,number][]=[[-.22,-1],[.22,-1],[.22,-.18],[.72,-.18],[.72,.28],[.22,.28],[.22,1],[-.22,1],[-.22,.28],[-.72,.28],[-.72,-.18],[-.22,-.18]];p.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s;}
function luna(){const s=new THREE.Shape();s.absarc(0,0,1,Math.PI*0.32,Math.PI*1.68,false);s.absarc(0.42,0,0.82,Math.PI*1.62,Math.PI*0.38,true);return s;}
function ala(){const s=new THREE.Shape();s.moveTo(-0.55,-1);s.bezierCurveTo(-0.7,0.2,-0.1,0.95,0.75,1.05);s.bezierCurveTo(0.35,0.55,0.55,0.25,0.62,-0.05);s.bezierCurveTo(0.3,0.05,0.42,-0.3,0.42,-0.55);s.bezierCurveTo(0.12,-0.4,0.05,-0.75,-0.05,-1);s.closePath();return s;}
function arco(){const s=new THREE.Shape();s.absarc(0,0,1,0,Math.PI,false);s.lineTo(-0.58,0);s.absarc(0,0,0.58,Math.PI,0,true);s.closePath();return s;}
function Extruido({shape,depth=0.55,mat,pos=[0,0,0],rot=[0,0,0],esc=1}:any){const geo=useMemo(()=>{const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:0.06,bevelSize:0.05,bevelSegments:3,curveSegments:40});g.center();return g;},[shape,depth]);return <mesh geometry={geo} material={mat} position={pos} rotation={rot} scale={esc} castShadow receiveShadow/>;}
function Lathe({puntos,mat}:any){const geo=useMemo(()=>new THREE.LatheGeometry(puntos.map(([x,y]:number[])=>new THREE.Vector2(x,y)),64),[puntos]);return <mesh geometry={geo} material={mat} castShadow receiveShadow/>;}
function Caja({pos,size,mat,rot=[0,0,0]}:any){return <mesh position={pos} rotation={rot} material={mat} castShadow receiveShadow><boxGeometry args={size}/></mesh>;}
function Esfera({pos,r,mat,esc=[1,1,1]}:any){return <mesh position={pos} scale={esc} material={mat} castShadow receiveShadow><sphereGeometry args={[r,40,28]}/></mesh>;}
function Cilindro({pos,r,h,mat,rot=[0,0,0],r2}:any){return <mesh position={pos} rotation={rot} material={mat} castShadow receiveShadow><cylinderGeometry args={[r2??r,r,h,48]}/></mesh>;}
function CuerpoUrna({id,mat}:{id:string;mat:THREE.Material}){
 switch(id){
  case "luna":return <group><Extruido shape={luna()} depth={0.42} mat={mat} pos={[0,0.26,0]} rot={[-Math.PI/2,0,Math.PI]} esc={1.02}/><Cilindro pos={[0,0.5,-0.08]} r={0.42} h={0.07} mat={mat}/></group>;
  case "clasica":return <group><Lathe mat={mat} puntos={[[0.01,0],[0.62,0],[0.82,0.12],[0.88,0.55],[0.8,1.12],[0.62,1.34],[0.64,1.46],[0.5,1.54],[0.01,1.58]]}/><Cilindro pos={[0,1.6,0]} r={0.48} h={0.08} mat={mat}/></group>;
  case "corazon":return <group><Extruido shape={corazon()} depth={0.62} mat={mat} pos={[0,0.82,0]} esc={0.92}/><Cilindro pos={[0,1.56,0]} r={0.3} h={0.08} mat={mat}/></group>;
  case "casita-lisa":case "casita-teja":{const teja=id==="casita-teja";const techo=new THREE.Shape();techo.moveTo(-0.78,0);techo.lineTo(0.78,0);techo.lineTo(0,0.62);techo.closePath();return <group><Caja pos={[0,0.55,0]} size={[1.28,1.1,1.05]} mat={mat}/><Extruido shape={techo} depth={1.12} mat={mat} pos={[0,1.42,0]}/>{teja&&[-0.45,-0.22,0,0.22,0.45].map((x,i)=><Cilindro key={i} pos={[x,1.48-Math.abs(x)*0.55,0.58]} r={0.055} h={1.05} rot={[0,0,Math.PI/2]} mat={mat}/>) }<Cilindro pos={[0,1.7,0]} r={0.24} h={0.07} mat={mat}/></group>;}
  case "hueso-solido":return <group><Cilindro pos={[0,0.38,0]} r={0.34} h={1.55} rot={[0,0,Math.PI/2]} mat={mat}/>{[[-0.82,0.58],[-0.82,0.2],[0.82,0.58],[0.82,0.2]].map(([x,y],i)=><Esfera key={i} pos={[x,y,0]} r={0.34} mat={mat} esc={[1,1,1.25]}/>) }<Cilindro pos={[0,0.7,0]} r={0.42} h={0.07} mat={mat}/></group>;
  case "talavera-pewter":case "talavera":return <group><Lathe mat={mat} puntos={[[0.01,0],[0.58,0],[0.86,0.22],[0.94,0.68],[0.8,1.14],[0.58,1.3],[0.6,1.42],[0.01,1.46]]}/><Cilindro pos={[0,1.48,0]} r={0.46} h={0.08} mat={mat}/></group>;
  case "cofre":return <group><Caja pos={[0,0.5,0]} size={[1.65,1,1.05]} mat={mat}/><Cilindro pos={[0,1,0]} r={0.53} h={1.65} rot={[0,0,Math.PI/2]} mat={mat}/><Caja pos={[0,0.72,0.54]} size={[0.28,0.34,0.06]} mat={mat}/></group>;
  case "estrella":return <group><Extruido shape={estrella()} depth={0.42} mat={mat} pos={[0,0.27,0]} rot={[-Math.PI/2,0,0]} esc={1.02}/><Cilindro pos={[0,0.53,0]} r={0.4} h={0.07} mat={mat}/></group>;
  case "nube":return <group>{[[-0.58,0.48,0.52],[0,0.66,0.66],[0.58,0.48,0.52],[-0.3,0.34,0.55],[0.32,0.34,0.55]].map(([x,y,r],i)=><Esfera key={i} pos={[x,y,0]} r={r} mat={mat} esc={[1,0.82,0.78]}/>) }<Cilindro pos={[0,1.26,0]} r={0.42} h={0.07} mat={mat}/></group>;
  case "esfera":return <group><Esfera pos={[0,0.82,0]} r={0.82} mat={mat}/><Cilindro pos={[0,1.6,0]} r={0.3} h={0.09} mat={mat}/></group>;
  case "cilindro":return <group><Cilindro pos={[0,0.78,0]} r={0.82} h={1.56} mat={mat}/><Cilindro pos={[0,1.58,0]} r={0.86} h={0.1} mat={mat}/></group>;
  case "sol":return <group><Extruido shape={estrella(12,1,0.74)} depth={0.5} mat={mat} pos={[0,0.94,0]} esc={0.94}/><Cilindro pos={[0,0.94,0.3]} r={0.52} h={0.14} rot={[Math.PI/2,0,0]} mat={mat}/></group>;
  case "cruz":return <Extruido shape={cruz()} depth={0.55} mat={mat} pos={[0,0.98,0]} esc={0.98}/>;
  case "ala":return <Extruido shape={ala()} depth={0.5} mat={mat} pos={[0,0.9,0]} esc={0.92}/>;
  case "arcoiris":return <group><Extruido shape={arco()} depth={0.62} mat={mat} pos={[0,0.56,0]} esc={1.02}/><Caja pos={[0,0.24,0]} size={[2.02,0.48,0.72]} mat={mat}/></group>;
  case "libro":return <group><Caja pos={[0,0.64,0]} size={[1.62,1.28,0.92]} mat={mat}/><Cilindro pos={[-0.82,0.64,0]} r={0.16} h={1.28} mat={mat}/><Caja pos={[0.08,1.26,0]} size={[1.42,0.07,0.78]} mat={mat}/></group>;
  default:return <Cilindro pos={[0,0.8,0]} r={0.8} h={1.6} mat={mat}/>;
 }
}
function Huella3D({especie,relieve,mat,esc=1}:{especie:string;relieve:boolean;mat:THREE.Material;esc?:number}){
 const dedos=especie==="loro"?3:4;const ancho=especie==="tortuga"?1.25:especie==="hamster"?0.72:1;
 const pos=dedos===3?[[-0.16,0.2],[0,0.26],[0.16,0.2]]:[[-0.24,0.14],[-0.09,0.24],[0.09,0.24],[0.24,0.14]];
 return <group scale={[esc*ancho,esc,esc]}><Esfera pos={[0,-0.1,0]} r={0.2} mat={mat} esc={[1.15,0.9,relieve?0.42:0.14]}/>{pos.map(([x,y],i)=><Esfera key={i} pos={[x,y,0]} r={0.085} mat={mat} esc={[0.85,1.25,relieve?0.42:0.14]}/>)}</group>;
}
function Elemento3D({id,mat}:{id:string;mat:THREE.Material}){
 const base=0.34;
 switch(id){
  case "sol":return <group position={[0,base,0]}><Extruido shape={estrella(12,0.36,0.27)} depth={0.16} mat={mat}/><Esfera pos={[0,0,0.1]} r={0.19} mat={mat} esc={[1,1,0.55]}/></group>;
  case "cruz":return <Extruido shape={cruz()} depth={0.16} mat={mat} pos={[0,0.36,0]} esc={0.36}/>;
  case "ala":return <Extruido shape={ala()} depth={0.15} mat={mat} pos={[0,0.36,0]} esc={0.36}/>;
  case "arcoiris":return <Extruido shape={arco()} depth={0.18} mat={mat} pos={[0,0.22,0]} esc={0.42}/>;
  case "estrella":return <Extruido shape={estrella()} depth={0.18} mat={mat} pos={[0,base,0]} esc={0.38}/>;
  case "luna":return <Extruido shape={luna()} depth={0.18} mat={mat} pos={[0,base,0]} rot={[0,0,Math.PI/2]} esc={0.36}/>;
  case "corazon":return <Extruido shape={corazon()} depth={0.2} mat={mat} pos={[0,base,0]} esc={0.38}/>;
  case "hueso":return <group position={[0,0.24,0]}><Cilindro pos={[0,0,0]} r={0.1} h={0.58} rot={[0,0,Math.PI/2]} mat={mat}/>{[[-0.32,0.11],[-0.32,-0.11],[0.32,0.11],[0.32,-0.11]].map(([x,y],i)=><Esfera key={i} pos={[x,y,0]} r={0.13} mat={mat}/>)}</group>;
  case "huella":return <group position={[0,0.28,0]}><Huella3D especie="perro" relieve mat={mat} esc={0.95}/></group>;
  case "flor":return <group position={[0,base,0]}>{[0,1,2,3,4,5].map(i=>{const a=i*Math.PI/3;return <Esfera key={i} pos={[Math.cos(a)*0.2,Math.sin(a)*0.2,0]} r={0.15} mat={mat} esc={[1,1,0.45]}/>;})}<Esfera pos={[0,0,0.08]} r={0.13} mat={mat} esc={[1,1,0.6]}/></group>;
  case "mariposa":return <group position={[0,base,0]}>{[-1,1].map(s=><group key={s}><Esfera pos={[s*0.2,0.1,0]} r={0.2} mat={mat} esc={[1.25,0.8,0.28]}/><Esfera pos={[s*0.17,-0.14,0]} r={0.15} mat={mat} esc={[1.15,0.75,0.28]}/></group>)}<Cilindro pos={[0,0,0.03]} r={0.045} h={0.52} mat={mat}/></group>;
  case "pluma":return <group position={[0,base,0]} rotation={[0,0,-0.35]}><Extruido shape={ala()} depth={0.08} mat={mat} esc={0.34}/><Cilindro pos={[-0.08,-0.18,0.06]} r={0.025} h={0.72} rot={[0,0,0.25]} mat={mat}/></group>;
  default:return null;
 }
}
function texturaTexto(lineas:string[],color:string,letra:any,corazonOn:boolean){
 const c=document.createElement("canvas");c.width=1024;c.height=640;const x=c.getContext("2d")!;
 x.clearRect(0,0,1024,640);x.fillStyle=color;x.textAlign="center";x.textBaseline="middle";
 const visibles=lineas.filter(Boolean);const alturas=visibles.length===1?[300]:visibles.length===2?[235,390]:[180,320,455];
 visibles.forEach((t,i)=>{let tam=i===0?150:72;x.font=`${letra.estilo} 700 ${tam}px ${letra.fuente}`;while(x.measureText(t).width>900&&tam>34){tam-=6;x.font=`${letra.estilo} 700 ${tam}px ${letra.fuente}`;}x.fillText(t,512,alturas[i]);});
 if(corazonOn){x.font="64px Georgia";x.fillText("♥",512,565);}
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;tex.wrapS=THREE.RepeatWrapping;tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(-1,1);return tex;
}
function Serigrafia({urna,lineas,color,letra,corazonOn,zona}:any){
 const tex=useMemo(()=>texturaTexto(lineas,color,letra,corazonOn),[lineas.join("|"),color,letra,corazonOn]);
 useEffect(()=>()=>tex.dispose(),[tex]);
 if(zona==="tapa")return <mesh position={[0,urna.soporte.y+0.045,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[Math.min(0.52,urna.soporte.ancho*0.48),48]}/><meshBasicMaterial map={tex} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2}/></mesh>;
 const r=Math.max(0.42,urna.soporte.radio);
 return <mesh position={[0,urna.soporte.frenteY,0]} rotation={[0,0,0]}><cylinderGeometry args={[r+0.012,r+0.012,0.78,48,1,true,-0.62,1.24]}/><meshBasicMaterial map={tex} transparent side={THREE.DoubleSide} depthWrite={false} polygonOffset polygonOffsetFactor={-2}/></mesh>;
}
function Camara({vista,controles}:{vista:string;controles:any}){
 const {camera,invalidate}=useThree();
 useEffect(()=>{if(vista==="superior")camera.position.set(0,5.4,0.55);else camera.position.set(0,1.55,4.7);camera.lookAt(0,0.85,0);controles.current?.target.set(0,0.85,0);controles.current?.update();invalidate();},[vista]);
 return null;
}
export default function Studio(){
 const params=typeof window!=="undefined"?new URLSearchParams(location.search):new URLSearchParams();
 const [urna,setUrna]=useState(()=>URNAS.find(u=>u.id===params.get("urna"))||URNAS[1]);
 const [acabado,setAcabado]=useState(ACABADOS[0]);
 const [tapa,setTapa]=useState<string>(params.get("tapa")||"sin");
 const [huella,setHuella]=useState(params.get("huella")||"sin");
 const [huellaZona,setHuellaZona]=useState(params.get("huellaZona")||"tapa");
 const [especieHuella,setEspecieHuella]=useState("perro");
 const [vinilo,setVinilo]=useState(VINILOS.find(v=>v.id===params.get("vinilo"))||VINILOS[0]);
 const [textoZona,setTextoZona]=useState(params.get("textoZona")||"frente");
 const [nombre,setNombre]=useState(params.get("nombre")||"");
 const [frase,setFrase]=useState(params.get("frase")||"");
 const [fechas,setFechas]=useState(params.get("fechas")||"");
 const [sinFrase,setSinFrase]=useState(!params.get("frase"));
 const [sinFechas,setSinFechas]=useState(!params.get("fechas"));
 const [corazonOn,setCorazonOn]=useState(params.get("corazon")==="si");
 const [letra,setLetra]=useState(LETRAS[0]);
 const [pestana,setPestana]=useState<Pestana>("urna");
 const [vista,setVista]=useState(params.get("vista")||"frente");
 const [guardando,setGuardando]=useState(false);
 const controles=useRef<any>(null);const lienzo=useRef<HTMLCanvasElement|null>(null);
 const animal=ANIMALES.find(a=>a.id===tapa);const elemento=ELEMENTOS.find(e=>e.id===tapa);
 const mat=useMemo(()=>new THREE.MeshPhysicalMaterial({color:acabado.color,metalness:acabado.metal,roughness:Math.max(acabado.rug,0.07),clearcoat:1,clearcoatRoughness:0.04,envMapIntensity:2.6}),[acabado]);
 const matHuella=useMemo(()=>huella==="relieve"?mat:new THREE.MeshStandardMaterial({color:"#101114",roughness:0.72,metalness:0.15}),[huella,mat]);
 useEffect(()=>()=>{mat.dispose();},[mat]);
 async function guardar(){
  if(!lienzo.current||guardando)return;setGuardando(true);
  try{
   const capturar=async(v:string)=>{setVista(v);await new Promise(r=>setTimeout(r,650));return lienzo.current!.toDataURL("image/png");};
   const frente=await capturar("frente");const superior=await capturar("superior");setVista("frente");
   const cargar=(s:string)=>new Promise<HTMLImageElement>((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=s;});
   const [a,b]=await Promise.all([cargar(frente),cargar(superior)]);
   const c=document.createElement("canvas");c.width=1800;c.height=1250;const x=c.getContext("2d")!;
   const g=x.createRadialGradient(900,420,80,900,625,1100);g.addColorStop(0,"#3a2f21");g.addColorStop(1,"#070707");x.fillStyle=g;x.fillRect(0,0,1800,1250);
   x.fillStyle="#e8bd55";x.font="700 54px Georgia";x.textAlign="center";x.fillText("NEXTLI · Servicios Funerarios",900,78);
   const dib=(img:HTMLImageElement,dx:number)=>{const escala=Math.min(820/img.width,980/img.height);const w=img.width*escala,h=img.height*escala;x.drawImage(img,dx+(820-w)/2,120+(980-h)/2,w,h);};
   dib(a,40);dib(b,940);x.fillStyle="#fff";x.font="700 42px system-ui";x.fillText("Vista frontal",450,1175);x.fillText("Vista superior",1350,1175);
   const blob=await new Promise<Blob>((res,rej)=>c.toBlob(v=>v?res(v):rej(new Error("No se pudo crear el PNG")),"image/png"));
   await deliverFile(blob,`nextli-urna-${urna.id}.png`);
  }finally{setGuardando(false);}
 }
 const tarjeta=(activa:boolean,fn:()=>void,nom:string,img?:string)=>(<button key={nom} aria-pressed={activa} className={activa?"v3-card activa":"v3-card"} onClick={fn}>{img?<span className="v3-mini">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={img} alt=""/></span>:<span className="v3-mini sin">Sin</span>}<span>{nom}</span></button>);
 const chip=(activa:boolean,fn:()=>void,nom:string)=><button key={nom} aria-pressed={activa} className={activa?"v3-chip activa":"v3-chip"} onClick={fn}>{nom}</button>;
 return <main className="v3-app">
  <header className="v3-head"><div><strong>NEXTLI</strong><small>Servicios Funerarios · Personalizador de urnas</small></div>
   <div className="v3-vistas">{chip(vista==="frente",()=>setVista("frente"),"Frente")}{chip(vista==="superior",()=>setVista("superior"),"Superior")}</div>
   <button className="v3-guardar" onClick={guardar} disabled={guardando}>{guardando?"Guardando…":"Guardar imagen"}</button></header>
  <section className="v3-preview" aria-label="Vista previa 3D">
   <Canvas shadows dpr={[1,2]} gl={{preserveDrawingBuffer:true,antialias:true}} camera={{position:[0,1.55,4.7],fov:36}} onCreated={({gl})=>{lienzo.current=gl.domElement;}}>
    <color attach="background" args={["#100d0a"]}/><fog attach="fog" args={["#100d0a",8,15]}/>
    <ambientLight intensity={0.85}/><hemisphereLight args={["#fff4dd","#241a10",1.1]}/><directionalLight position={[3,5,4]} intensity={3.2} castShadow shadow-mapSize={[1024,1024]}/>
    <pointLight position={[-3,2.5,2]} intensity={12} color="#ffd9a0"/><pointLight position={[3,1.5,-2]} intensity={8} color="#bcd6ff"/>
    <Suspense fallback={null}>
     <group position={[0,-0.82,0]}>
      <CuerpoUrna id={urna.id} mat={mat}/>
      {animal&&<GlbOrFallback path={animal.glb} material={mat} targetHeight={Math.min(animal.alto,urna.soporte.ancho*0.92)} maxWidth={urna.soporte.ancho} maxDepth={urna.soporte.fondo} bottomY={urna.soporte.y}><group/></GlbOrFallback>}
      {elemento&&<group position={[0,urna.soporte.y,0]} scale={Math.min(1,urna.soporte.ancho/0.95)}><Elemento3D id={elemento.id} mat={mat}/></group>}
      {huella!=="sin"&&(huellaZona==="tapa"
       ?<group position={[urna.soporte.ancho*0.34,urna.soporte.y+0.035,urna.soporte.fondo*0.22]} rotation={[-Math.PI/2,0,0]}><Huella3D especie={animal?.id||especieHuella} relieve={huella==="relieve"} mat={matHuella} esc={0.72}/></group>
       :<group position={[-urna.soporte.radio*0.48,urna.soporte.frenteY-0.28,urna.soporte.frenteZ+0.035]}><Huella3D especie={animal?.id||especieHuella} relieve={huella==="relieve"} mat={matHuella} esc={0.72}/></group>)}
      {vinilo.id!=="sin"&&(nombre||(!sinFrase&&frase)||(!sinFechas&&fechas))&&<Serigrafia urna={urna} lineas={[nombre,sinFrase?"":frase,sinFechas?"":fechas]} color={vinilo.color} letra={letra} corazonOn={corazonOn} zona={textoZona}/>}
     </group>
     <ContactShadows position={[0,-0.84,0]} opacity={0.72} scale={7} blur={2.4} far={2.2}/>
     <Environment resolution={256}><group rotation={[-Math.PI/3,0,0]}><Lightformer form="circle" intensity={9} position={[0,5,-9]} scale={2}/><Lightformer intensity={6} position={[-5,1,-1]} scale={[3,0.7,1]}/><Lightformer intensity={6} position={[5,0,0]} scale={[3,0.7,1]}/><Lightformer color="#ffe3b3" intensity={7} position={[0,3,5]} scale={[4,1.2,1]}/></group></Environment>
    </Suspense>
    <OrbitControls ref={controles} makeDefault enablePan={false} minDistance={3.1} maxDistance={7.5} target={[0,0.85,0]}/>
    <Camara vista={vista} controles={controles}/>
   </Canvas>
   <span className="v3-ayuda">Gira y acerca con el dedo · {urna.nombre} · {acabado.nombre}</span>
  </section>
  <nav className="v3-tabs" aria-label="Personalizar">{([["urna","Urna"],["tapa","Tapa"],["huella","Huella"],["texto","Texto"],["acabado","Acabado"]] as [Pestana,string][]).map(([id,nom])=><button key={id} aria-pressed={pestana===id} className={pestana===id?"activa":""} onClick={()=>setPestana(id)}>{nom}</button>)}</nav>
  <section className="v3-panel">
   {pestana==="urna"&&<div className="v3-carrusel">{URNAS.map(u=>tarjeta(urna.id===u.id,()=>setUrna(u),u.nombre,u.img))}</div>}
   {pestana==="tapa"&&<><div className="v3-carrusel">{tarjeta(tapa==="sin",()=>setTapa("sin"),"Sin figura ni elemento")}{ANIMALES.map(a=>tarjeta(tapa===a.id,()=>setTapa(a.id),a.nombre,a.img))}{ELEMENTOS.map(e=>tarjeta(tapa===e.id,()=>setTapa(e.id),e.nombre,e.img))}</div><p className="v3-nota">Animal 3D o elemento 3D, uno a la vez, centrado y apoyado en la tapa.</p></>}
   {pestana==="huella"&&<><div className="v3-fila">{chip(huella==="sin",()=>setHuella("sin"),"Sin huella")}{chip(huella==="relieve",()=>setHuella("relieve"),"3D en relieve")}{chip(huella==="marcada",()=>setHuella("marcada"),"Marcada como pisada")}</div>
    <div className="v3-fila">{chip(huellaZona==="tapa",()=>setHuellaZona("tapa"),"En la tapa")}{chip(huellaZona==="frente",()=>setHuellaZona("frente"),"En el frente")}</div>
    {!animal&&<div className="v3-fila">{ANIMALES.map(a=>chip(especieHuella===a.id,()=>setEspecieHuella(a.id),`Huella de ${a.nombre.toLowerCase()}`))}</div>}</>}
   {pestana==="texto"&&<div className="v3-texto">
    <div className="v3-fila">{VINILOS.map(v=>chip(vinilo.id===v.id,()=>setVinilo(v),v.nombre))}</div>
    <div className="v3-fila">{chip(textoZona==="frente",()=>setTextoZona("frente"),"Costado de frente")}{chip(textoZona==="tapa",()=>setTextoZona("tapa"),"En la tapa")}{LETRAS.map(l=>chip(letra.id===l.id,()=>setLetra(l),l.nombre))}</div>
    <label>Nombre<input value={nombre} maxLength={26} placeholder="Sin nombre" onChange={e=>setNombre(e.target.value)}/></label>
    <label>Frase<input value={sinFrase?"":frase} disabled={sinFrase} maxLength={42} placeholder="Sin frase" onChange={e=>setFrase(e.target.value)}/></label>
    {chip(sinFrase,()=>setSinFrase(!sinFrase),"Sin frase")}
    <label>Fechas<input value={sinFechas?"":fechas} disabled={sinFechas} maxLength={22} placeholder="Sin fechas" onChange={e=>setFechas(e.target.value)}/></label>
    {chip(sinFechas,()=>setSinFechas(!sinFechas),"Sin fechas")}{chip(!corazonOn,()=>setCorazonOn(false),"Sin corazón")}{chip(corazonOn,()=>setCorazonOn(true),"Con corazón")}
   </div>}
   {pestana==="acabado"&&<div className="v3-carrusel">{ACABADOS.map(a=>tarjeta(acabado.id===a.id,()=>setAcabado(a),a.nombre))}</div>}
  </section>
 </main>;
}

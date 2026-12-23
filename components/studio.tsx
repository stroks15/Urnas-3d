"use client";
import React,{useEffect,useState} from "react";
// App de IMÁGENES por capas: casting/keyframes consistentes, escena/preview, subtítulo único.
// Sin 3D girable: urna limpia -> animal de frente -> composición sobre la tapa.
type Urna={id:string;nombre:string;img:string;ancla:{x:number;y:number;w:number};huella:{x:number;y:number};grabado:{x:number;y:number}};
const URNAS:Urna[]=[
 {id:"luna",nombre:"Luna",img:"/images/urnas/luna.webp",ancla:{x:50,y:34,w:20},huella:{x:68,y:62},grabado:{x:50,y:78}},
 {id:"clasica",nombre:"Clásica",img:"/images/urnas/clasica.webp",ancla:{x:50,y:48,w:24},huella:{x:72,y:72},grabado:{x:42,y:84}},
 {id:"corazon",nombre:"Corazón",img:"/images/urnas/corazon.webp",ancla:{x:50,y:18,w:20},huella:{x:66,y:66},grabado:{x:42,y:84}},
 {id:"casita-lisa",nombre:"Casita lisa",img:"/images/urnas/casita-lisa.webp",ancla:{x:50,y:30,w:24},huella:{x:30,y:72},grabado:{x:60,y:86}},
 {id:"casita-teja",nombre:"Casita teja",img:"/images/urnas/casita-teja.webp",ancla:{x:50,y:26,w:20},huella:{x:50,y:54},grabado:{x:50,y:84}},
 {id:"hueso-cromado",nombre:"Hueso limpio",img:"/images/urnas/hueso-cromado.webp",ancla:{x:50,y:18,w:20},huella:{x:66,y:66},grabado:{x:42,y:84}},
 {id:"talavera-pewter",nombre:"Talavera Pewter",img:"/images/urnas/talavera-pewter.webp",ancla:{x:50,y:40,w:24},huella:{x:70,y:68},grabado:{x:42,y:84}},
 {id:"talavera",nombre:"Talavera",img:"/images/urnas/talavera.webp",ancla:{x:50,y:30,w:22},huella:{x:68,y:66},grabado:{x:50,y:86}},
 {id:"cofre",nombre:"Cofre",img:"/images/urnas/cofre.webp",ancla:{x:50,y:38,w:24},huella:{x:70,y:70},grabado:{x:42,y:84}},
 {id:"estrella",nombre:"Estrella acostada",img:"/images/urnas/estrella.webp",ancla:{x:50,y:36,w:20},huella:{x:66,y:64},grabado:{x:50,y:84}},
 {id:"nube",nombre:"Nube",img:"/images/urnas/nube.webp",ancla:{x:50,y:38,w:22},huella:{x:68,y:66},grabado:{x:42,y:84}},
 {id:"esfera",nombre:"Esfera",img:"/images/urnas/esfera.webp",ancla:{x:50,y:28,w:22},huella:{x:68,y:66},grabado:{x:50,y:86}},
 {id:"cilindro",nombre:"Cilindro",img:"/images/urnas/cilindro.webp",ancla:{x:50,y:26,w:22},huella:{x:62,y:62},grabado:{x:50,y:84}},
 {id:"sol",nombre:"Sol",img:"/images/urnas/sol.webp",ancla:{x:50,y:14,w:18},huella:{x:66,y:72},grabado:{x:42,y:88}},
 {id:"cruz",nombre:"Cruz religiosa",img:"/images/urnas/cruz.webp",ancla:{x:50,y:14,w:18},huella:{x:66,y:72},grabado:{x:42,y:88}},
 {id:"ala",nombre:"Ala",img:"/images/urnas/ala.webp",ancla:{x:50,y:16,w:18},huella:{x:66,y:72},grabado:{x:42,y:88}},
 {id:"arcoiris",nombre:"Arcoíris",img:"/images/urnas/arcoiris.webp",ancla:{x:50,y:18,w:18},huella:{x:66,y:74},grabado:{x:42,y:88}},
 {id:"libro",nombre:"Libro",img:"/images/urnas/libro.webp",ancla:{x:50,y:48,w:24},huella:{x:70,y:68},grabado:{x:42,y:84}},
];
const ANIMALES=["perro","gato","conejo","loro","hamster","tortuga","huron","cuyo","erizo","iguana","chinchilla","cerdo"]
 .map(id=>({id,nombre:id==="hamster"?"Hámster":id==="huron"?"Hurón":id[0].toUpperCase()+id.slice(1),img:`/images/animales/${id}.webp`,fondo:`/images/animales/${id}-fondo.webp`}));
const FIGURAS=[["sol","Sol"],["cruz","Cruz religiosa"],["ala","Ala"],["arcoiris","Arcoíris"],["estrella","Estrella"],["luna","Luna"],["corazon","Corazón"],["hueso","Hueso"],["huella","Huella"],["flor","Flor"],["mariposa","Mariposa"],["pluma","Pluma"]]
 .map(([id,nombre])=>({id:"figura-"+id,nombre,img:`/images/figuras/${id}.webp`,fondo:`/images/figuras/${id}-fondo.webp`}));
const ACABADOS=[{id:"cromo",nombre:"Cromado espejo",filtro:"none"},{id:"dorado",nombre:"Dorado",filtro:"sepia(.55) saturate(2.2) hue-rotate(-8deg) brightness(1.05)"},{id:"negro",nombre:"Negro mate",filtro:"grayscale(1) brightness(.62) contrast(1.15)"},{id:"azul",nombre:"Azul cerámico",filtro:"sepia(.4) saturate(2.4) hue-rotate(175deg)"}];
const HUELLAS=[{id:"negra",nombre:"Negra",color:"#111111"},{id:"plata",nombre:"Plata",color:"#d7dee6"},{id:"oro",nombre:"Oro",color:"#d4af37"},{id:"blanca",nombre:"Blanca",color:"#ffffff"}];
function Huella({color,size=54}:{color:string;size?:number}){
 return <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true"><g fill={color}><ellipse cx="50" cy="66" rx="24" ry="19"/><ellipse cx="18" cy="42" rx="10" ry="14" transform="rotate(-18 18 42)"/><ellipse cx="39" cy="30" rx="10" ry="15" transform="rotate(-6 39 30)"/><ellipse cx="61" cy="30" rx="10" ry="15" transform="rotate(6 61 30)"/><ellipse cx="82" cy="42" rx="10" ry="14" transform="rotate(18 82 42)"/></g></svg>;
}
export default function Studio(){
 const [paso,setPaso]=useState(1);
 const [urna,setUrna]=useState(URNAS[0]);
 const [animal,setAnimal]=useState<typeof ANIMALES[0]|null>(null);
 const [acabado,setAcabado]=useState(ACABADOS[0]);
 const [huella,setHuella]=useState(HUELLAS[0]);
 const [conHuella,setConHuella]=useState(true);
 const [nombre,setNombre]=useState("Luna");
 const [fechas,setFechas]=useState("2018 – 2026");
 const [tamano,setTamano]=useState(100);
 const [posX,setPosX]=useState(0);
 useEffect(()=>{const on=()=>setPaso(p=>Math.max(1,p-1));window.addEventListener("popstate",on);return()=>window.removeEventListener("popstate",on);},[]);
 const ir=(p:number)=>{history.pushState({paso:p},"");setPaso(p);};
 const subtitulo=paso===1?"1 · Escoge tu urna limpia":paso===2?"2 · Escoge su figura de frente":`3 · ${urna.nombre} con ${animal?.nombre??""} — personaliza su despedida`;
 async function descargar(){
  const W=1200,H=1000,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d")!;
  x.fillStyle="#0a0a0c";x.fillRect(0,0,W,H);
  const load=(src:string)=>new Promise<HTMLImageElement>((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src;});
  const ui=await load(urna.img);x.filter=acabado.filtro;
  const uh=H*0.92,uw=uh*ui.width/ui.height;x.drawImage(ui,(W-uw)/2,H-uh,uw,uh);x.filter="none";
  if(animal){const ai=await load(animal.img);const aw=W*(urna.ancla.w/100)*(tamano/100),ah=aw*ai.height/ai.width;
   x.filter=acabado.filtro;x.drawImage(ai,W*(urna.ancla.x/100)+posX*4-aw/2,H*(urna.ancla.y/100)-ah,aw,ah);x.filter="none";}
  if(conHuella){x.fillStyle=huella.color;const hx=W*urna.huella.x/100,hy=H*urna.huella.y/100;
   const e=(cx:number,cy:number,rx:number,ry:number)=>{x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.fill();};
   e(hx,hy+16,24,19);e(hx-32,hy-8,10,14);e(hx-11,hy-20,10,15);e(hx+11,hy-20,10,15);e(hx+32,hy-8,10,14);}
  x.fillStyle="rgba(20,20,24,.85)";x.font="600 34px Georgia,serif";x.textAlign="center";
  x.shadowColor="rgba(255,255,255,.6)";x.shadowBlur=2;
  x.fillText(`${nombre} · ${fechas}`,W*urna.grabado.x/100,H*urna.grabado.y/100);
  const a=document.createElement("a");a.download=`nextli-${urna.id}-${animal?.id??"limpia"}.png`;a.href=c.toDataURL("image/png");a.click();
 }
 return <main className="app">
  <header><h1>NEXTLI · Urnas en imagen</h1><p>Personaliza la urna de tu mejor amigo, paso a paso.</p></header>
  <nav className="pasos" aria-label="Pasos del diseño">
   {[1,2,3].map(p=><button key={p} type="button" disabled={p===3&&!animal} aria-current={paso===p?"step":undefined}
     className={paso===p?"activo":""} onClick={()=>ir(p)}>{p} · {p===1?"Escoger urna":p===2?"Escoger figura":"Personalizar"}</button>)}
  </nav>
  <section className="escena" aria-label="Vista previa de tu urna">
   {/* eslint-disable-next-line @next/next/no-img-element */}
   <img className="urna" src={urna.img} alt={`Urna ${urna.nombre} limpia`} style={{filter:acabado.filtro}}/>
   {animal&&paso===3&&/* eslint-disable-next-line @next/next/no-img-element */
    <img className="animal" src={animal.img} alt={`Figura de ${animal.nombre} de frente`}
     style={{left:`calc(${urna.ancla.x}% + ${posX}px)`,top:`${urna.ancla.y}%`,width:`${urna.ancla.w*(tamano/100)}%`,filter:acabado.filtro}}/>}
   {paso===3&&conHuella&&<div className="huella" style={{left:`${urna.huella.x}%`,top:`${urna.huella.y}%`}}><Huella color={huella.color}/></div>}
   {paso===3&&<div className="grabado" style={{left:`${urna.grabado.x}%`,top:`${urna.grabado.y}%`}}>{nombre} · {fechas}</div>}
   <div className="subtitulo">{subtitulo}</div>
  </section>
  {paso===1&&<section><h2>Escoge tu urna</h2><p className="ayuda">18 urnas completas en gris claro sólido parejo, limpias sin animal ni huella, misma escala de catálogo. Toca una para avanzar →</p>
   <div className="rejilla">{URNAS.map(u=><button key={u.id} type="button" className={urna.id===u.id?"tarjeta activa":"tarjeta"}
    onClick={()=>{setUrna(u);ir(2);}}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={u.img} alt={`Urna ${u.nombre}`}/><span>{u.nombre}</span></button>)}</div></section>}
  {paso===2&&<section><h2>Escoge su figura</h2><p className="ayuda">Todos de frente, mismo acabado cromo. Toca uno para avanzar →</p>
   <h3>Animales</h3><div className="rejilla animales">{ANIMALES.map(a=><button key={a.id} type="button" className={animal?.id===a.id?"tarjeta activa":"tarjeta"}
    onClick={()=>{setAnimal(a);ir(3);}}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={a.fondo} alt={a.nombre}/><span>{a.nombre}</span></button>)}</div>
   <h3>Figuras para la tapa</h3><p className="ayuda">Sol, cruz, ala, arcoíris y más, para usar sobre cualquier urna.</p>
   <div className="rejilla animales">{FIGURAS.map(a=><button key={a.id} type="button" className={animal?.id===a.id?"tarjeta activa":"tarjeta"}
    onClick={()=>{setAnimal(a);ir(3);}}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={a.fondo} alt={`Figura ${a.nombre}`}/><span>{a.nombre}</span></button>)}</div>
   <button type="button" className="volver" onClick={()=>ir(1)}>← Volver a urnas</button></section>}
  {paso===3&&<section><h2>Personalizar</h2>
   <h3>Acabado</h3><div className="chips">{ACABADOS.map(a=><button key={a.id} type="button" aria-pressed={acabado.id===a.id}
     className={acabado.id===a.id?"chip activo":"chip"} onClick={()=>setAcabado(a)}>{a.nombre}</button>)}</div>
   <h3>Huella</h3><div className="chips">
     <button type="button" aria-pressed={conHuella} className={conHuella?"chip activo":"chip"} onClick={()=>setConHuella(!conHuella)}>{conHuella?"✓ Con huella":"Sin huella"}</button>
     {HUELLAS.map(h=><button key={h.id} type="button" aria-pressed={huella.id===h.id} className={huella.id===h.id?"chip activo":"chip"} onClick={()=>{setHuella(h);setConHuella(true);}}>{h.nombre}</button>)}</div>
   <h3>Grabado</h3>
   <label>Nombre<input value={nombre} onChange={e=>setNombre(e.target.value)} maxLength={24}/></label>
   <label>Fechas<input value={fechas} onChange={e=>setFechas(e.target.value)} maxLength={20}/></label>
   <h3>Figura sobre la tapa</h3>
   <label>Tamaño<input type="range" min={70} max={130} value={tamano} onChange={e=>setTamano(+e.target.value)}/></label>
   <label>Posición<input type="range" min={-60} max={60} value={posX} onChange={e=>setPosX(+e.target.value)}/></label>
   <div className="acciones">
    <button type="button" className="volver" onClick={()=>ir(2)}>Cambiar figura</button>
    <button type="button" className="volver" onClick={()=>ir(1)}>← Volver a urnas</button>
    <button type="button" className="descargar" onClick={descargar}>Descargar PNG</button>
   </div></section>}
  <footer>Te veo a la vuelta · NEXTLI</footer>
 </main>;
}

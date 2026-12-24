"use client";
import React, { useEffect, useState } from "react";
// NEXTLI Personalizador de Urnas para Mascotas, exactamente como la imagen
// de Edgar (dorado/negro, 5 pasos): inicio, urna, animal+raza, serigrafía,
// huellas y posición, vista previa y final frontal + ángulo superior.
// Usa las imágenes creadas: 18 urnas gris claro, 12 animales figura 3D y
// 12 figuras/elementos, proporcionales a cada modelo. Sin precios.
type Caja = [number, number, number, number]; // x, y, ancho, alto en % del lienzo
type Urna = { id: string; nombre: string; img: string; caja: Caja; aspecto: number; tapa: number; figura: number }; // figura = alto de la escultura como fracción del alto de la urna
const URNAS: Urna[] = [
  { id: "luna", nombre: "Luna", img: "/images/urnas/luna.webp", caja: [21, 46, 57, 41], aspecto: 1.67, tapa: 0.2, figura: 0.55 },
  { id: "clasica", nombre: "Clásica", img: "/images/urnas/clasica.webp", caja: [5, 33, 90, 63.5], aspecto: 1.7, tapa: 0.16, figura: 0.45 },
  { id: "corazon", nombre: "Corazón", img: "/images/urnas/corazon.webp", caja: [26.1, 33.3, 47.8, 62.1], aspecto: 0.925, tapa: 0.1, figura: 0.42 },
  { id: "casita-lisa", nombre: "Casita lisa", img: "/images/urnas/casita-lisa.webp", caja: [13.5, 11.5, 72.9, 84.9], aspecto: 1.031, tapa: 0.34, figura: 0.36 },
  { id: "casita-teja", nombre: "Casita teja", img: "/images/urnas/casita-teja.webp", caja: [23.8, 11.5, 52.3, 84.8], aspecto: 0.741, tapa: 0.3, figura: 0.36 },
  { id: "hueso-cromado", nombre: "Hueso limpio", img: "/images/urnas/hueso-cromado.webp", caja: [26.1, 33.3, 47.7, 61.9], aspecto: 0.924, tapa: 0.1, figura: 0.42 },
  { id: "talavera-pewter", nombre: "Talavera Pewter", img: "/images/urnas/talavera-pewter.webp", caja: [5.1, 14.9, 89.7, 81.5], aspecto: 1.321, tapa: 0.14, figura: 0.38 },
  { id: "talavera", nombre: "Talavera", img: "/images/urnas/talavera.webp", caja: [18.3, 11.4, 63.3, 85.1], aspecto: 0.893, tapa: 0.06, figura: 0.36 },
  { id: "cofre", nombre: "Cofre", img: "/images/urnas/cofre.webp", caja: [5, 15.8, 89.9, 80.7], aspecto: 1.338, tapa: 0.22, figura: 0.44 },
  { id: "estrella", nombre: "Estrella acostada", img: "/images/urnas/estrella.webp", caja: [17.1, 26.3, 77.2, 59.1], aspecto: 1.569, tapa: 0.28, figura: 0.5 },
  { id: "nube", nombre: "Nube", img: "/images/urnas/nube.webp", caja: [15.6, 11.4, 68.7, 85.1], aspecto: 0.969, tapa: 0.08, figura: 0.38 },
  { id: "esfera", nombre: "Esfera", img: "/images/urnas/esfera.webp", caja: [15.6, 11.4, 68.7, 85.1], aspecto: 0.969, tapa: 0.08, figura: 0.38 },
  { id: "cilindro", nombre: "Cilindro", img: "/images/urnas/cilindro.webp", caja: [17.3, 11.4, 65.3, 85.1], aspecto: 0.921, tapa: 0.06, figura: 0.36 },
  { id: "sol", nombre: "Sol", img: "/images/urnas/sol.webp", caja: [36.2, 17.5, 41.6, 73.5], aspecto: 0.68, tapa: 0.36, figura: 0.34 },
  { id: "cruz", nombre: "Cruz religiosa", img: "/images/urnas/cruz.webp", caja: [35.7, 12.6, 43.6, 78.3], aspecto: 0.669, tapa: 0.34, figura: 0.34 },
  { id: "ala", nombre: "Ala", img: "/images/urnas/ala.webp", caja: [35.6, 12.6, 42.9, 77.8], aspecto: 0.662, tapa: 0.34, figura: 0.34 },
  { id: "arcoiris", nombre: "Arcoíris", img: "/images/urnas/arcoiris.webp", caja: [35, 18.5, 44.1, 72], aspecto: 0.735, tapa: 0.32, figura: 0.38 },
  { id: "libro", nombre: "Libro", img: "/images/urnas/libro.webp", caja: [5, 20.2, 89.9, 76.3], aspecto: 1.414, tapa: 0.18, figura: 0.44 },
];
type Figura = { id: string; nombre: string; img: string; caja: Caja; aspecto: number };
const ANIMALES: Figura[] = [
  { id: "perro", nombre: "Perro", img: "/images/animales/perro.webp", caja: [0, 0, 100, 100], aspecto: 0.556 },
  { id: "gato", nombre: "Gato", img: "/images/animales/gato.webp", caja: [0, 0, 100, 100], aspecto: 0.635 },
  { id: "conejo", nombre: "Conejo", img: "/images/animales/conejo.webp", caja: [0, 0, 100, 100], aspecto: 0.535 },
  { id: "loro", nombre: "Loro", img: "/images/animales/loro.webp", caja: [8, 10, 82, 90], aspecto: 0.447 },
  { id: "hamster", nombre: "Hámster", img: "/images/animales/hamster.webp", caja: [1.9, 18, 98.1, 82], aspecto: 0.766 },
  { id: "tortuga", nombre: "Tortuga", img: "/images/animales/tortuga.webp", caja: [0, 29.8, 100, 63], aspecto: 1.227 },
  { id: "huron", nombre: "Hurón", img: "/images/animales/huron.webp", caja: [0, 0, 100, 98.4], aspecto: 1.186 },
  { id: "cuyo", nombre: "Cuyo", img: "/images/animales/cuyo.webp", caja: [19, 0, 76, 93], aspecto: 0.853 },
  { id: "erizo", nombre: "Erizo", img: "/images/animales/erizo.webp", caja: [0, 0, 100, 96.5], aspecto: 1.061 },
  { id: "iguana", nombre: "Iguana", img: "/images/animales/iguana.webp", caja: [0, 10.9, 100, 78], aspecto: 1.256 },
  { id: "chinchilla", nombre: "Chinchilla", img: "/images/animales/chinchilla.webp", caja: [12, 3, 88, 91], aspecto: 0.904 },
  { id: "cerdo", nombre: "Cerdo", img: "/images/animales/cerdo.webp", caja: [0, 10.9, 100, 78.6], aspecto: 0.934 },
];
const ELEMENTOS: Figura[] = [
  { id: "sol", nombre: "Sol", img: "/images/figuras/sol.webp", caja: [2.7, 0.9, 94.4, 95.6], aspecto: 0.988 },
  { id: "cruz", nombre: "Cruz religiosa", img: "/images/figuras/cruz.webp", caja: [14.8, 0.8, 70.5, 96.8], aspecto: 0.728 },
  { id: "ala", nombre: "Ala", img: "/images/figuras/ala.webp", caja: [13, 1, 48, 95], aspecto: 0.505 },
  { id: "arcoiris", nombre: "Arcoíris", img: "/images/figuras/arcoiris.webp", caja: [0.9, 30.9, 96.8, 65.5], aspecto: 1.478 },
  { id: "estrella", nombre: "Estrella", img: "/images/figuras/estrella.webp", caja: [19.9, 22.3, 76.3, 74.2], aspecto: 1.028 },
  { id: "luna", nombre: "Luna", img: "/images/figuras/luna.webp", caja: [15.9, 21.7, 68.1, 74.7], aspecto: 0.912 },
  { id: "corazon", nombre: "Corazón", img: "/images/figuras/corazon.webp", caja: [12.1, 27.9, 75.7, 68.5], aspecto: 1.106 },
  { id: "hueso", nombre: "Hueso", img: "/images/figuras/hueso.webp", caja: [10.3, 53.3, 79.3, 43.1], aspecto: 1.839 },
  { id: "huella", nombre: "Huella", img: "/images/figuras/huella.webp", caja: [23.8, 55.2, 52.1, 41.3], aspecto: 1.261 },
  { id: "flor", nombre: "Flor", img: "/images/figuras/flor.webp", caja: [22.3, 4.9, 55.2, 91.5], aspecto: 0.603 },
  { id: "mariposa", nombre: "Mariposa", img: "/images/figuras/mariposa.webp", caja: [3.1, 25.9, 93.9, 70.5], aspecto: 1.332 },
  { id: "pluma", nombre: "Pluma", img: "/images/figuras/pluma.webp", caja: [31.1, 6.6, 37.7, 89.8], aspecto: 0.42 },
];

const ACABADOS=[
 {id:"cromada",nombre:"Metálica Cromada (Acabado extra brillante)",corto:"Cromada",filtro:"brightness(1.14) contrast(1.2) saturate(1.06)"},
 {id:"negra",nombre:"Negra brillante",corto:"Negra",filtro:"grayscale(1) brightness(.55) contrast(1.2)"},
 {id:"dorada",nombre:"Dorada brillante",corto:"Dorada",filtro:"sepia(.6) saturate(2.4) hue-rotate(-8deg) brightness(1.05)"},
 {id:"blanca",nombre:"Blanca perlada",corto:"Blanca",filtro:"brightness(1.35) saturate(.25) contrast(.95)"},
 {id:"grafito",nombre:"Grafito",corto:"Grafito",filtro:"grayscale(1) brightness(.8) contrast(1.15)"},
 {id:"cobre",nombre:"Cobre rosado",corto:"Cobre",filtro:"sepia(.65) saturate(1.8) hue-rotate(-22deg) brightness(1.02)"}];
const RAZAS:Record<string,string[]>={perro:["Golden Retriever","Labrador","Chihuahua","Poodle","Pastor alemán","Bulldog francés","Mestizo","Otra"],gato:["Siamés","Persa","Maine Coon","Doméstico","Otra"],conejo:["Mini lop","Holandés","Angora","Otra"],loro:["Guacamaya","Periquito","Cacatúa","Otra"],hamster:["Sirio","Ruso","Roborovski","Otra"],tortuga:["De tierra","De agua","Otra"],huron:["Sable","Albino","Otra"],cuyo:["Americano","Abisinio","Peruano","Otra"],erizo:["Pigmeo africano","Otra"],iguana:["Verde","Otra"],chinchilla:["Gris estándar","Otra"],cerdo:["Mini pig","Vietnamita","Otra"]};
const LETRAS=[{id:"clasica",nombre:"Clásica",fuente:"Georgia,serif",estilo:"italic" as const},{id:"elegante",nombre:"Elegante",fuente:"'Palatino Linotype',Georgia,serif",estilo:"italic" as const},{id:"moderna",nombre:"Moderna",fuente:"Inter,system-ui,sans-serif",estilo:"normal" as const},{id:"serif",nombre:"Serif",fuente:"'Times New Roman',serif",estilo:"normal" as const}];
const ESCENA=1.0;
function Encajada({img,caja,aspecto,alt,filtro}:{img:string;caja:Caja;aspecto:number;alt:string;filtro?:string}){
 const[x,y,w,h]=caja;return <span className="encajada" style={{aspectRatio:String(aspecto),["--asp" as string]:aspecto} as React.CSSProperties}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={img} alt={alt} draggable={false} style={{width:`${10000/w}%`,left:`${(-x/w)*100}%`,top:`${(-y/h)*100}%`,filter:filtro}}/></span>}
function Pata({relieve}:{relieve:boolean}){const id=React.useId().replace(/[:]/g,"");return <svg viewBox="0 0 100 100" aria-hidden="true" className="pata-svg" style={{filter:relieve?"drop-shadow(0 3px 3px rgba(0,0,0,.55)) drop-shadow(0 -1px 1px rgba(255,255,255,.5))":"none"}}><defs><radialGradient id={`p${id}`} cx="38%" cy="28%" r="82%"><stop offset="0%" stopColor={relieve?"#fff":"#111"}/><stop offset="48%" stopColor={relieve?"#c9ced6":"#111"}/><stop offset="100%" stopColor={relieve?"#59616d":"#111"}/></radialGradient></defs><g fill={`url(#p${id})`}><ellipse cx="50" cy="68" rx="23" ry="18"/><ellipse cx="19" cy="44" rx="9.5" ry="13.5" transform="rotate(-18 19 44)"/><ellipse cx="39" cy="32" rx="9.5" ry="14.5" transform="rotate(-6 39 32)"/><ellipse cx="61" cy="32" rx="9.5" ry="14.5" transform="rotate(6 61 32)"/><ellipse cx="81" cy="44" rx="9.5" ry="13.5" transform="rotate(18 81 44)"/></g></svg>}
const TITULOS=["","Elige tu urna","Selecciona un animal","Agrega la serigrafía","Agrega huellas","Vista previa de tu diseño"];
export default function Studio(){
 const[pantalla,setPantalla]=useState(0); //0 inicio 1..5 pasos 45 posición 6 final
 const[urna,setUrna]=useState(URNAS.find(u=>u.id==="cilindro")||URNAS[1]);const[acabado,setAcabado]=useState(ACABADOS[0]);
 const[animal,setAnimal]=useState<Figura|null>(ANIMALES[0]);const[raza,setRaza]=useState("Golden Retriever");
 const[elemento,setElemento]=useState<Figura|null>(null);
 const[nombre,setNombre]=useState("Luna");const[frase,setFrase]=useState("Siempre en mi corazón");const[fechas,setFechas]=useState("2015 – 2024");const[letra,setLetra]=useState(LETRAS[0]);
 const[tipoHuella,setTipoHuella]=useState<"marcada"|"relieve">("relieve");const[ubicacion,setUbicacion]=useState<"tapa"|"frente"|"lado">("tapa");const[posicion,setPosicion]=useState("Tapa - Centro");const[conHuella,setConHuella]=useState(true);
 const[rotacion,setRotacion]=useState(0);const[zoom,setZoom]=useState(1);
 useEffect(()=>{const on=()=>setPantalla(p=>p===45?4:Math.max(0,p-1));window.addEventListener("popstate",on);return()=>window.removeEventListener("popstate",on)},[]);
 const ir=(p:number)=>{history.pushState({p},"");setPantalla(p);window.scrollTo({top:0})};
 const paso=pantalla===45?4:pantalla;
 // Geometría proporcional: figura según alto de ESTE modelo, topes duros.
 const urnaAncho=Math.min(86,74*urna.aspecto/ESCENA),urnaAlto=urnaAncho*ESCENA/urna.aspecto,base=92,top=base-urnaAlto,tapaY=top+urnaAlto*urna.tapa;
 const figAlto=animal?Math.min(urnaAlto*urna.figura,urnaAlto*.68,(urnaAncho*.46*ESCENA)/animal.aspecto,Math.max(10,tapaY-2)):0;
 const figAncho=animal?figAlto*animal.aspecto/ESCENA:0;
 const posHuella:Record<string,[number,number]>={"Tapa - Centro":[50,tapaY+urnaAlto*.16],"Tapa - Derecha":[63,tapaY+urnaAlto*.16],"Tapa - Izquierda":[37,tapaY+urnaAlto*.16],"Frente - Derecha":[62,top+urnaAlto*.48],"Frente - Centro":[50,top+urnaAlto*.48],"Frente - Izquierda":[38,top+urnaAlto*.48],"Lado - Derecho":[70,top+urnaAlto*.55],"Lado - Izquierdo":[30,top+urnaAlto*.55]};
 const[hx,hy]=posHuella[posicion]||[50,top+urnaAlto*.45];
 const escena=(superior=false)=>(<div className={superior?"escena superior-escena":"escena"}>
   <div className="escena-inner" style={superior?{transform:"scale(1.65) translateY(14%)"}:{transform:`rotate(${rotacion}deg) scale(${zoom})`}}>
   <div className="pieza" style={{width:`${urnaAncho}%`,bottom:`${100-base}%`}}><Encajada img={urna.img} caja={urna.caja} aspecto={urna.aspecto} alt={`Urna ${urna.nombre}`} filtro={acabado.filtro}/></div>
   {animal&&<div className="pieza figura" style={{width:`${figAncho}%`,bottom:`${100-tapaY-7}%`}}><Encajada img={animal.img} caja={animal.caja} aspecto={animal.aspecto} alt={`Figura 3D de ${animal.nombre}`} filtro={acabado.filtro}/><span className="sombra"/></div>}
   {elemento&&<div className="pieza elemento" style={{width:`${Math.min(16,urnaAncho*.22)}%`,left:"50%",top:`${top+urnaAlto*.36}%`}}><Encajada img={elemento.img} caja={elemento.caja} aspecto={elemento.aspecto} alt={elemento.nombre} filtro={acabado.filtro}/></div>}
   {conHuella&&<div className="huella" style={{left:`${hx}%`,top:`${hy}%`,width:"11%"}}><Pata relieve={tipoHuella==="relieve"}/></div>}
   <div className="serigrafia" style={{top:`${top+urnaAlto*.70}%`,fontFamily:letra.fuente,fontStyle:letra.estilo}}><strong>{nombre||"Su nombre"}</strong>{frase&&<span>{frase}</span>}{fechas&&<span>{fechas}</span>}<span className="corazon">♥</span></div>
   <div className="brillo"/></div></div>);
 async function descargar(){const W=1200,H=1200,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d")!;const g=x.createRadialGradient(600,380,80,600,600,900);g.addColorStop(0,"#3a3328");g.addColorStop(1,"#090909");x.fillStyle=g;x.fillRect(0,0,W,H);
  const cargar=(s:string)=>new Promise<HTMLImageElement>((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=s});
  const dib=async(img:string,caja:Caja,dx:number,dy:number,dw:number,asp:number)=>{const i=await cargar(img);x.save();x.globalCompositeOperation="screen";x.filter=acabado.filtro;x.drawImage(i,caja[0]/100*i.width,caja[1]/100*i.height,caja[2]/100*i.width,caja[3]/100*i.height,dx,dy,dw,dw/asp);x.restore()};
  const uw=urnaAncho/100*W;await dib(urna.img,urna.caja,(W-uw)/2,(base-urnaAlto)/100*H,uw,urna.aspecto);
  if(animal){const fw=figAncho/100*W;await dib(animal.img,animal.caja,(W-fw)/2,tapaY/100*H-fw/animal.aspecto,fw,animal.aspecto)}
  if(elemento){const ew=Math.min(16,urnaAncho*.22)/100*W;await dib(elemento.img,elemento.caja,(W-ew)/2,(top+urnaAlto*.36)/100*H-ew/elemento.aspecto/2,ew,elemento.aspecto)}
  x.fillStyle="#111";x.textAlign="center";x.font=`italic 700 76px ${letra.fuente}`;x.fillText(nombre,W/2,(top+urnaAlto*.70)/100*H);x.font="italic 34px Georgia";x.fillText(frase,W/2,(top+urnaAlto*.70)/100*H+48);x.fillText(fechas,W/2,(top+urnaAlto*.70)/100*H+92);
  const a=document.createElement("a");a.download=`nextli-${urna.id}-${animal?.id||"sin-figura"}.png`;a.href=c.toDataURL("image/png");a.click()}
 async function compartir(){try{if(navigator.share){await navigator.share({title:"Mi urna NEXTLI",text:`Urna ${urna.nombre} para ${nombre}`,url:location.href});return}}catch{} descargar()}
 const cabecera=(titulo:string,p:number)=>(<><div className="barra-superior"><button className="atras" aria-label="Atrás" onClick={()=>ir(pantalla===45?4:Math.max(0,pantalla-1))}>‹</button><div><span className="mini-paso">🐾 Paso {p} de 5</span><h1>{titulo}</h1></div><span className="hueco"/></div>
  <nav className="progreso" aria-label="Progreso">{[1,2,3,4,5].map(n=><React.Fragment key={n}>{n>1&&<i className={n<=p?"linea hecha":"linea"}/>}<button aria-current={n===p?"step":undefined} className={n===p?"numero actual":n<p?"numero hecho":"numero"} onClick={()=>ir(n)}>{n}</button></React.Fragment>)}</nav></>);
 const tarjeta=(activa:boolean,fn:()=>void,img:string,caja:Caja,asp:number,nom:string)=>(<button key={nom} aria-pressed={activa} className={activa?"tarjeta activa":"tarjeta"} onClick={fn}>{activa&&<span className="check">✓</span>}<span className="mini"><Encajada img={img} caja={caja} aspecto={asp} alt={nom}/></span><span>{nom}</span></button>);
 const siguiente=(fn:()=>void,texto="Siguiente")=><button className="dorado" onClick={fn}>{texto} <span>›</span></button>;

 if(pantalla===0)return <main className="telefono inicio"><div className="logo"><span className="pata-logo">🐾</span><strong>NEXTLI</strong><small>Servicios Funerarios</small></div>
  <p className="lema">Personaliza una urna<br/>con amor para tu mascota</p>{escena()}
  <ul className="beneficios"><li>Urnas prediseñadas</li><li>Figura de tu animal 3D</li><li>Serigrafía personalizada</li><li>Huellas en tapa o frente</li><li>Vista frontal y ángulo superior</li></ul>
  {siguiente(()=>ir(1),"Comenzar diseño")}</main>;

 if(pantalla===6)return <main className="telefono"><div className="barra-superior"><button className="atras" aria-label="Atrás" onClick={()=>ir(5)}>‹</button><h1 className="titulo-final">🐾 Tu urna está lista</h1><span className="hueco"/></div>
  <div className="vistas"><figure>{escena()}<figcaption>Vista frontal</figcaption></figure><figure>{escena(true)}<figcaption>Vista en ángulo superior</figcaption></figure></div>
  <ul className="resumen"><li>✓ Urna: {urna.nombre} · {acabado.nombre}</li><li>✓ Figura: {animal?`${animal.nombre} (${raza}) 3D`:"Sin figura"}{elemento?` · Elemento: ${elemento.nombre}`:""}</li><li>✓ Serigrafía: {nombre}{frase?` · ${frase}`:""}{fechas?` · ${fechas}`:""}</li><li>✓ Huella: {conHuella?`${tipoHuella==="relieve"?"3D en relieve":"Marcada como pisada"} · ${posicion}`:"Sin huella"}</li></ul>
  <div className="acciones-final"><button className="dorado descargar" onClick={descargar}>⬇ Descargar imagen</button><button className="oscuro" onClick={compartir}>Compartir</button><button className="oscuro" onClick={()=>ir(1)}>✎ Editar diseño</button></div></main>;

 return <main className="telefono">{cabecera(pantalla===45?"Continúa (Paso 4 de 5)":TITULOS[paso],paso)}
  <section className="panel">
  {pantalla===1&&<><div className="rejilla dos">{URNAS.map(u=>tarjeta(urna.id===u.id,()=>setUrna(u),u.img,u.caja,u.aspecto,u.nombre))}</div>
   <h2>Acabado</h2><div className="chips">{ACABADOS.map(a=><button key={a.id} aria-pressed={acabado.id===a.id} className={acabado.id===a.id?"chip activo":"chip"} onClick={()=>setAcabado(a)}>{a.corto}</button>)}</div>{escena()}</>}
  {pantalla===2&&<><div className="rejilla tres">{ANIMALES.map(a=>tarjeta(animal?.id===a.id,()=>{setAnimal(a);setRaza((RAZAS[a.id]||["Otra"])[0])},a.img,a.caja,a.aspecto,a.nombre))}
   <button aria-pressed={!animal} className={!animal?"tarjeta activa":"tarjeta"} onClick={()=>setAnimal(null)}><span className="mini sin">Otro</span><span>Sin figura</span></button></div>
   {animal&&<label className="campo">Elige la raza<select value={raza} onChange={e=>setRaza(e.target.value)}>{(RAZAS[animal.id]||["Otra"]).map(r=><option key={r}>{r}</option>)}</select></label>}
   <h2>Elementos para la tapa</h2><div className="rejilla tres">{ELEMENTOS.map(e=>tarjeta(elemento?.id===e.id,()=>setElemento(elemento?.id===e.id?null:e),e.img,e.caja,e.aspecto,e.nombre))}</div>{escena()}</>}
  {pantalla===3&&<><label className="campo">Nombre<input value={nombre} maxLength={24} onChange={e=>setNombre(e.target.value)}/></label>
   <label className="campo">Frase (opcional)<input value={frase} maxLength={40} onChange={e=>setFrase(e.target.value)}/></label>
   <label className="campo">Fechas (opcional)<input value={fechas} maxLength={20} onChange={e=>setFechas(e.target.value)}/></label>
   <h2>Estilo de letra</h2><div className="letras">{LETRAS.map(l=><button key={l.id} aria-pressed={letra.id===l.id} className={letra.id===l.id?"letra activa":"letra"} onClick={()=>setLetra(l)}>{letra.id===l.id&&<span className="check">✓</span>}<span style={{fontFamily:l.fuente,fontStyle:l.estilo}}>Aa</span><small>{l.nombre}</small></button>)}</div>{escena()}</>}
  {pantalla===4&&<><h2>Tipo de huella</h2><div className="opciones-huella">
   <button aria-pressed={conHuella&&tipoHuella==="marcada"} className={conHuella&&tipoHuella==="marcada"?"opcion activa":"opcion"} onClick={()=>{setConHuella(true);setTipoHuella("marcada")}}><span className="huella-grande"><Pata relieve={false}/></span>Huella marcada<small>(como pisada)</small></button>
   <button aria-pressed={conHuella&&tipoHuella==="relieve"} className={conHuella&&tipoHuella==="relieve"?"opcion activa":"opcion"} onClick={()=>{setConHuella(true);setTipoHuella("relieve")}}>{conHuella&&tipoHuella==="relieve"&&<span className="check">✓</span>}<span className="huella-grande"><Pata relieve/></span>Huella 3D<small>(en relieve)</small></button></div>
   <button className={conHuella?"chip":"chip activo"} onClick={()=>setConHuella(!conHuella)}>{conHuella?"Quitar huella":"Sin huella"}</button>
   <h2>Ubicación de la huella</h2><div className="rejilla tres">
   {([["tapa","En la tapa (superior)","Tapa - Centro"],["frente","En el frente de la urna","Frente - Centro"],["lado","En el lado (lateral)","Lado - Derecho"]] as const).map(([id,nom,pos])=><button key={id} aria-pressed={ubicacion===id} className={ubicacion===id?"tarjeta activa":"tarjeta"} onClick={()=>{setUbicacion(id);setPosicion(pos)}}>{ubicacion===id&&<span className="check">✓</span>}<span className="mini"><Encajada img={urna.img} caja={urna.caja} aspecto={urna.aspecto} alt={nom}/></span><span>{nom}</span></button>)}
   </div>{escena()}</>}
  {pantalla===45&&<><h2>Selecciona la posición</h2><div className="rejilla dos">
   {(ubicacion==="tapa"?["Tapa - Centro","Tapa - Derecha","Tapa - Izquierda","Frente - Derecha"]:ubicacion==="frente"?["Frente - Centro","Frente - Derecha","Frente - Izquierda","Tapa - Centro"]:["Lado - Derecho","Lado - Izquierdo","Frente - Derecha","Tapa - Centro"]).map(pos=><button key={pos} aria-pressed={posicion===pos} className={posicion===pos?"tarjeta activa":"tarjeta"} onClick={()=>setPosicion(pos)}>{posicion===pos&&<span className="check">✓</span>}<span className="mini"><Encajada img={urna.img} caja={urna.caja} aspecto={urna.aspecto} alt={pos}/></span><span>{pos}</span></button>)}
   </div><div className="puntos">● ○ ○ ›</div>{escena()}</>}
  {pantalla===5&&<>{escena()}<div className="giro">⟲ &nbsp;360°&nbsp; ⟳</div>
   <div className="controles"><button onClick={()=>setRotacion(r=>(r+45)%360)}>⟳ Rotar</button><button onClick={()=>setZoom(z=>z>=1.3?1:+(z+.15).toFixed(2))}>⌕ Zoom</button></div></>}
  </section>
  {pantalla===5?<button className="dorado" onClick={()=>ir(6)}>✓ Generar imagen final</button>:siguiente(()=>ir(pantalla===4?45:pantalla===45?5:pantalla+1))}
 </main>}

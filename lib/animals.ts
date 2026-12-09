/**
 * Animales — tabla ASPECTO por especie (lib/animals.ts)
 *
 * Idea adaptada del kit estudio-stickman (personaje.tsx: tabla ASPECTO por
 * tipo de personaje — ropa/pelo/gorro). Aquí no hay dibujos 2D ni stickman:
 * la tabla describe proporciones y rasgos 3D reales por especie, y el
 * estudio sigue construyendo la figura con geometría de verdad.
 *
 * Las 25 especies de la app se mantienen. Las 9 de la tabla tienen rasgos
 * propios; el resto usa GENERIC, que es el genérico actual mejorado
 * (cuerpo/cabeza/patas/cara con ojos, brillo, nariz y hocico).
 */
import * as THREE from "three";

export type EarShape = "punta" | "caidas" | "largas" | "redondas" | "ninguna";
export type TailShape = "enroscada" | "larga" | "corta" | "pluma" | "pico" | "aleta" | "ninguna";

export type AnimalAspect = {
  /** Escala [x,y,z] del cuerpo (referencia: 0.30 x 0.43 x 0.25). */
  body: [number, number, number];
  /** Escala de la cabeza (referencia: 0.25 x 0.25 x 0.23). */
  head: [number, number, number];
  ears: EarShape;
  tail: TailShape;
  /** Longitud del hocico: 0 = chato, 1 = hocico de perro. */
  snout: number;
  /** Altura de las patas (0.28 = referencia). */
  legHeight: number;
  /** Escala global de la figura. */
  scale: number;
};

const GENERIC: AnimalAspect = {
  body: [0.3, 0.43, 0.25], head: [0.25, 0.25, 0.23],
  ears: "redondas", tail: "corta", snout: 0.4, legHeight: 0.28, scale: 1,
};

export const ANIMAL_ASPECT: Record<string, AnimalAspect> = {
  Perro: {
    body: [0.32, 0.46, 0.26], head: [0.26, 0.26, 0.24],
    ears: "caidas", tail: "larga", snout: 1, legHeight: 0.3, scale: 1.05,
  },
  Gato: {
    body: [0.27, 0.4, 0.23], head: [0.24, 0.24, 0.22],
    ears: "punta", tail: "enroscada", snout: 0.25, legHeight: 0.28, scale: 0.95,
  },
  Conejo: {
    body: [0.28, 0.42, 0.24], head: [0.23, 0.24, 0.21],
    ears: "largas", tail: "corta", snout: 0.3, legHeight: 0.26, scale: 0.95,
  },
  Hámster: {
    body: [0.26, 0.3, 0.24], head: [0.24, 0.22, 0.21],
    ears: "redondas", tail: "corta", snout: 0.3, legHeight: 0.2, scale: 0.7,
  },
  "Loro / Periquito": {
    body: [0.19, 0.32, 0.18], head: [0.2, 0.2, 0.19],
    ears: "ninguna", tail: "pluma", snout: 0.7, legHeight: 0.22, scale: 0.9,
  },
  Tortuga: {
    body: [0.34, 0.2, 0.32], head: [0.18, 0.16, 0.18],
    ears: "ninguna", tail: "corta", snout: 0.2, legHeight: 0.14, scale: 1,
  },
  Búho: {
    body: [0.26, 0.38, 0.22], head: [0.27, 0.26, 0.22],
    ears: "punta", tail: "corta", snout: 0.4, legHeight: 0.24, scale: 0.95,
  },
  Rana: {
    body: [0.32, 0.24, 0.28], head: [0.28, 0.2, 0.24],
    ears: "ninguna", tail: "ninguna", snout: 0.2, legHeight: 0.2, scale: 0.9,
  },
  "Pez Betta / Goldfish": {
    body: [0.36, 0.22, 0.16], head: [0.2, 0.18, 0.16],
    ears: "ninguna", tail: "aleta", snout: 0.1, legHeight: 0, scale: 0.9,
  },
};

export function aspectFor(animal: string): AnimalAspect {
  return ANIMAL_ASPECT[animal] ?? GENERIC;
}

/**
 * Pelaje atigrado de verdad: rayas oscuras sobre el color base, dibujadas
 * en canvas (como las texturas PBR de lib/textures.ts, 100% offline).
 * Antes era solo un tono café plano; ahora hay rayas visibles.
 * La textura se cachea por color base para no regenerarla en cada render.
 */
const tabbyCache = new Map<string, THREE.CanvasTexture>();

export function tabbyTexture(baseColor: string): THREE.CanvasTexture {
  const cached = tabbyCache.get(baseColor);
  if (cached) return cached;
  const canvas = document.createElement("canvas");
  canvas.width = 256; canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo crear el lienzo de pelaje");
  ctx.fillStyle = baseColor; ctx.fillRect(0, 0, 256, 256);
  // Rayas verticales irregulares, más oscuras, con puntas redondeadas.
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 26; i++) {
    const x = rand() * 256;
    ctx.strokeStyle = "rgba(35,22,14,0.55)";
    ctx.lineWidth = 4 + rand() * 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, -10);
    ctx.bezierCurveTo(x + (rand() - 0.5) * 30, 80, x + (rand() - 0.5) * 30, 170, x + (rand() - 0.5) * 20, 266);
    ctx.stroke();
  }
  // Motas claras entre rayas para que no se vea plano.
  for (let i = 0; i < 120; i++) {
    ctx.fillStyle = `rgba(255,235,200,${0.04 + rand() * 0.08})`;
    ctx.fillRect(rand() * 256, rand() * 256, 3, 3);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tabbyCache.set(baseColor, tex);
  return tex;
}

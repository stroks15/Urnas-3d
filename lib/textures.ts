import * as THREE from "three";

/**
 * Texturas PBR procedurales, generadas por canvas en el propio dispositivo.
 * Sin descargas, sin internet: la APK sigue 100% offline.
 * Son una mejora real sobre el color plano, pero NO sustituyen a un modelo
 * GLB real ni a fotos de textura: las vetas son dibujadas, no escaneadas.
 */

function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvasTexture(size: number, draw: (ctx: CanvasRenderingContext2D, rand: () => number) => void): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo crear el lienzo de textura");
  draw(ctx, seeded(42));
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function marbleDraw(base: string, vein: string) {
  return (ctx: CanvasRenderingContext2D, rand: () => number) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, 512, 512);
    // Vetas: recorridos aleatorios con ramificaciones, como el mármol Carrara.
    for (let v = 0; v < 16; v++) {
      let x = rand() * 512, y = rand() * 512;
      ctx.strokeStyle = vein; ctx.globalAlpha = 0.12 + rand() * 0.25;
      ctx.lineWidth = 0.6 + rand() * 1.8; ctx.beginPath(); ctx.moveTo(x, y);
      for (let s = 0; s < 24; s++) { x += (rand() - 0.5) * 90; y += (rand() - 0.5) * 90; ctx.lineTo(x, y); }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = `rgba(120,120,125,${0.03 + rand() * 0.06})`;
      ctx.fillRect(rand() * 512, rand() * 512, 1.5, 1.5);
    }
  };
}

function crackleDraw(base: string) {
  return (ctx: CanvasRenderingContext2D, rand: () => number) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, 512, 512);
    // Craquelado cerámico sutil: red de líneas claras muy finas.
    ctx.strokeStyle = "rgba(255,255,255,0.16)"; ctx.lineWidth = 0.7;
    for (let i = 0; i < 260; i++) {
      const x = rand() * 512, y = rand() * 512, a = rand() * Math.PI * 2, l = 12 + rand() * 42;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke();
    }
    // Brillo cerámico irregular.
    for (let i = 0; i < 40; i++) {
      const g = ctx.createRadialGradient(rand() * 512, rand() * 512, 0, rand() * 512, rand() * 512, 60 + rand() * 90);
      g.addColorStop(0, "rgba(255,255,255,0.05)"); g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 512);
    }
  };
}

function talaveraDraw() {
  return (ctx: CanvasRenderingContext2D, rand: () => number) => {
    ctx.fillStyle = "#f4f1e6"; ctx.fillRect(0, 0, 512, 512);
    // Motivo Talavera pintado: retícula azul con flor central por baldosa.
    const cell = 128;
    for (let gx = 0; gx < 4; gx++) for (let gy = 0; gy < 4; gy++) {
      const x = gx * cell, y = gy * cell;
      ctx.strokeStyle = "#174e91"; ctx.lineWidth = 5; ctx.strokeRect(x + 6, y + 6, cell - 12, cell - 12);
      ctx.fillStyle = "#174e91";
      ctx.beginPath(); ctx.arc(x + cell / 2, y + cell / 2, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#c96a2e";
      ctx.beginPath(); ctx.arc(x + cell / 2, y + cell / 2, 7, 0, Math.PI * 2); ctx.fill();
      for (let p = 0; p < 4; p++) {
        const a = (p * Math.PI) / 2 + Math.PI / 4;
        ctx.fillStyle = "#174e91";
        ctx.beginPath(); ctx.ellipse(x + cell / 2 + Math.cos(a) * 34, y + cell / 2 + Math.sin(a) * 34, 12, 6, a, 0, Math.PI * 2); ctx.fill();
      }
      void rand;
    }
  };
}

function brushedRoughness() {
  return (ctx: CanvasRenderingContext2D, rand: () => number) => {
    ctx.fillStyle = "#8a8a8a"; ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 500; i++) {
      ctx.strokeStyle = `rgba(${rand() > 0.5 ? 255 : 0},${rand() > 0.5 ? 255 : 0},${rand() > 0.5 ? 255 : 0},0.08)`;
      const y = rand() * 512;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y + (rand() - 0.5) * 6); ctx.stroke();
    }
  };
}

export type FinishTextures = {
  map?: THREE.CanvasTexture;
  bumpMap?: THREE.CanvasTexture;
  roughnessMap?: THREE.CanvasTexture;
};

/** Devuelve texturas según acabado y base. Solo acabado con textura real. */
export function makeFinishTextures(finishId: string, baseId: string): FinishTextures {
  if (typeof document === "undefined") return {};
  const isTalavera = baseId.includes("talavera");
  if (isTalavera) {
    const map = canvasTexture(512, talaveraDraw());
    return { map, bumpMap: canvasTexture(512, crackleDraw("#888888")) };
  }
  if (finishId === "marble") {
    return {
      map: canvasTexture(512, marbleDraw("#eeeae2", "#8d8f96")),
      bumpMap: canvasTexture(512, marbleDraw("#808080", "#5a5a5a")),
    };
  }
  if (finishId === "ceramic") {
    return {
      map: canvasTexture(512, crackleDraw("#174e91")),
      bumpMap: canvasTexture(512, crackleDraw("#808080")),
    };
  }
  // Cromado espejo extra: sin mapa de rugosidad — cualquier veta cepillada
  // rompería el espejo. El pulido es perfecto por material, no por textura.
  if (finishId === "mirror") return {};
  // Metales: sin mapa de color (conserva el color del acabado), solo rugosidad cepillada.
  return { roughnessMap: canvasTexture(512, brushedRoughness()) };
}

export function disposeTextures(t: FinishTextures) {
  t.map?.dispose(); t.bumpMap?.dispose(); t.roughnessMap?.dispose();
}

/**
 * Cromo espejo extra — lib/chrome.ts
 *
 * Entorno de estudio profesional para cromo pulido, 100% offline.
 *
 * Idea adaptada del kit estudio-stickman (entornoEstudio en dibujo.ts /
 * motor: paneles emisivos que se reflejan en el metal, y luces.producto
 * con recortes cálido/frío). Aquí NO hay look de dibujo ni stickman: los
 * paneles son solo luz, para que el cromo tenga líneas de brillo
 * verticales profesionales en vez de un reflejo plano o gris.
 *
 * Cómo funciona: se parte del RoomEnvironment (que ya usaba la app) y se
 * le añaden paneles emisivos verticales — tira cálida a la izquierda,
 * tira fría a la derecha, caja de luz superior y tira cálida trasera — con
 * colores por encima de 1 (HDR) para que brillen en el PMREM. El entorno
 * se genera en el propio dispositivo con PMREMGenerator; no se descarga
 * ningún HDR, así que la APK sigue 100% offline.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** Cromado espejo extra: el acabado por defecto de la urna y de la figura. */
export const MIRROR_CHROME = {
  id: "mirror",
  label: "Cromado espejo extra",
  color: "#aeb9c4",
  metalness: 1.0,
  roughness: 0.13,
  clearcoat: 1,
  clearcoatRoughness: 0.05,
  /** Cuánto refleja el entorno: 1.8 en la urna, 2.1 en la tapa (más clara). */
  envMapIntensity: 0.92,
  envMapIntensityLid: 1.08,
} as const;

/** Intensidad de reflejo del entorno según el acabado de la pieza. */
export function chromeEnvIntensity(finishId: string, metalness: number): number {
  if (finishId === "mirror") return MIRROR_CHROME.envMapIntensity;
  if (finishId === "chrome") return 1.5;
  return metalness > 0.8 ? 1.2 : 0.7;
}

/** Intensidad de reflejo de la tapa (siempre un poco más que el cuerpo). */
export function chromeEnvIntensityLid(finishId: string, metalness: number): number {
  if (finishId === "mirror") return MIRROR_CHROME.envMapIntensityLid;
  return chromeEnvIntensity(finishId, metalness) + 0.3;
}

type PanelSpec = {
  /** Posición del panel en la escena del entorno. */
  pos: [number, number, number];
  /** Tamaño [ancho, alto] del panel. */
  size: [number, number];
  /** Color HDR (componentes > 1 = brilla): [r, g, b]. */
  color: [number, number, number];
  /** true = panel horizontal mirando hacia abajo (caja de luz superior). */
  top?: boolean;
};

const PANELS: PanelSpec[] = [
  // Tira cálida vertical a la izquierda: línea de brillo ámbar en el cromo.
  { pos: [-7, 3, 3], size: [2.2, 8], color: [3.4, 2.3, 1.15] },
  // Tira fría vertical a la derecha: línea de brillo azul en el cromo.
  { pos: [7, 3, 1], size: [1.4, 9], color: [1.1, 2.2, 3.4] },
  // Tira cálida trasera: recorte que separa la urna del fondo oscuro.
  { pos: [0, 3, -7], size: [5, 2], color: [2.4, 1.45, 0.6] },
  // Tira fría baja delante: brillo frío en la parte baja de la pieza.
  { pos: [-3, 1.5, 7], size: [3, 1.5], color: [0.75, 1.5, 2.5] },
  // Caja de luz superior: brillo blanco grande en la tapa.
  { pos: [0, 7, 0], size: [7, 3], color: [2.4, 2.4, 2.4], top: true },
];

function addPanel(scene: THREE.Scene, spec: PanelSpec): THREE.Mesh {
  const mat = new THREE.MeshBasicMaterial();
  mat.color.setRGB(spec.color[0], spec.color[1], spec.color[2]);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(spec.size[0], spec.size[1]), mat);
  mesh.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
  if (spec.top) {
    // El plano mira hacia abajo (normal +z girado a -y).
    mesh.rotation.x = Math.PI / 2;
  } else {
    mesh.lookAt(0, 1, 0);
  }
  scene.add(mesh);
  return mesh;
}

export type StudioEnvironment = {
  texture: THREE.Texture;
  /** Libera textura, PMREM y geometrías/materiales de los paneles. */
  dispose: () => void;
};

/**
 * Genera el entorno de estudio (RoomEnvironment + paneles emisivos) y lo
 * convierte a mapa de entorno con PMREM. Llamar una vez por montaje del
 * Canvas; el dispose va en el cleanup del efecto.
 */
export function createStudioEnvironment(gl: THREE.WebGLRenderer): StudioEnvironment {
  const pmrem = new THREE.PMREMGenerator(gl);
  const envScene = new RoomEnvironment();
  const panels = PANELS.map((spec) => addPanel(envScene, spec));
  const texture = pmrem.fromScene(envScene, 0.04).texture;
  const dispose = () => {
    texture.dispose();
    pmrem.dispose();
    for (const panel of panels) {
      panel.geometry.dispose();
      (panel.material as THREE.Material).dispose();
    }
  };
  return { texture, dispose };
}

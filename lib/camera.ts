/**
 * Cámara por planos — lib/camera.ts
 *
 * Idea adaptada del kit estudio-stickman (camara.ts: nadie escribe
 * coordenadas de cámara; cada plano dice A QUIÉN se mira y CÓMO).
 * Aquí el "sujeto" es la urna: el plano se calcula desde su bounding box
 * real (centro y tamaño medidos en la escena), no con posiciones
 * hardcodeadas por base. Si cambia la base, el encuadre sigue siendo válido.
 */
import * as THREE from "three";

export type ShotType = "general" | "entero" | "detalle" | "superior";
export type ShotAngle = "frente" | "izquierda" | "derecha" | "perfil" | "espalda";
export type ShotHeight = "normal" | "baja" | "alta";

export type Shot = { type: ShotType; angle: ShotAngle; height: ShotHeight };

/** Altura visible (m) que encuadra cada tipo de plano, como en el kit. */
const SHOT_HEIGHT: Record<ShotType, number> = {
  general: 2.9, entero: 1.75, detalle: 0.5, superior: 3.8,
};
/** Giro de cámara según el ángulo, en radianes (0 = frente, +z). */
const SHOT_YAW: Record<ShotAngle, number> = {
  frente: 0, izquierda: 0.62, derecha: -0.62, perfil: 1.3, espalda: Math.PI - 0.45,
};
/** Elevación según la altura pedida. */
const SHOT_ELEV: Record<ShotHeight, number> = { normal: 0.1, baja: -0.22, alta: 0.5 };

const FOV = 38;

export type CameraShot = { position: [number, number, number]; target: [number, number, number]; distance: number };

/**
 * Calcula posición y objetivo de cámara desde el bounding box real de la urna.
 * center/size vienen de THREE.Box3 sobre el modelo (coordenadas de mundo).
 */
export function computeShot(
  center: THREE.Vector3,
  size: THREE.Vector3,
  shot: Shot,
): CameraShot {
  const biggest = Math.max(size.x, size.y, size.z, 0.5);
  // El plano detalle encuadra la huella/grabado (0.5 m); los demás, la urna entera.
  const frameHeight = shot.type === "detalle"
    ? SHOT_HEIGHT.detalle
    : Math.max(SHOT_HEIGHT[shot.type], biggest * 0.95);
  const yaw = SHOT_YAW[shot.angle];
  const elev = shot.type === "superior" ? 0.85 : shot.type === "general" ? 0.22 : SHOT_ELEV[shot.height];
  const distance = frameHeight / Math.tan(((FOV / 2) * Math.PI) / 180);
  const look = new THREE.Vector3(center.x, center.y - 0.18 * frameHeight * Math.cos(elev), center.z);
  const pos = look.clone().add(new THREE.Vector3(
    Math.sin(yaw) * Math.cos(elev),
    Math.sin(elev),
    Math.cos(yaw) * Math.cos(elev),
  ).multiplyScalar(distance));
  return { position: [pos.x, pos.y, pos.z], target: [look.x, look.y, look.z], distance };
}

export const SHOT_LABELS: Record<ShotType, string> = {
  general: "General", entero: "Entero", detalle: "Detalle", superior: "Superior",
};
export const SHOT_ANGLES: Record<ShotAngle, string> = {
  frente: "Frente", izquierda: "Izquierda", derecha: "Derecha", perfil: "Perfil", espalda: "Espalda",
};
export const SHOT_HEIGHTS: Record<ShotHeight, string> = {
  normal: "Normal", baja: "Baja", alta: "Alta",
};

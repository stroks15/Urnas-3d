/**
 * Revisor automático — lib/revisor.ts
 *
 * Idea adaptada del kit estudio-stickman (revisor.tsx: mira la escena de
 * verdad y avisa de choques, cámara dentro de algo, cara tapada, imagen
 * quemada o negra). Aquí es una versión en vivo y discreta, sin bloquear:
 * recibe medidas reales (raycasting y bounding boxes de la escena) y
 * devuelve avisos con código y mensaje. Nunca inventa medidas: si un dato
 * no se pudo medir, ese aviso simplemente no se emite.
 */

export type RevisorWarning = { code: string; message: string };

export type RevisorInput = {
  showAnimal: boolean;
  showPaw: boolean;
  showEngraving: boolean;
  /** ¿Pudo el raycasting encontrar superficie bajo la figura? */
  figureSupported: boolean | null;
  /** Distancia estimada figura-superficie en metros (null = no medida). */
  figureGap: number | null;
  /** ¿Pudo el raycasting encontrar superficie bajo la huella? */
  pawSupported: boolean | null;
  /** Distancia estimada huella-superficie en metros (null = no medida). */
  pawGap: number | null;
  /** La huella o el grabado están en el borde del rango de desplazamiento. */
  atEdge: boolean;
  /** Ancho estimado del texto de grabado en metros (null = sin grabado). */
  engravingWidth: number | null;
  /** Ancho útil de la zona de grabado en metros. */
  engravingZoneWidth: number;
  /** El animal está encima de la zona del grabado (tapa). */
  animalOverEngraving: boolean;
  /** Distancia cámara-centro de la urna en metros (null = no medida). */
  cameraDistance: number | null;
  /** % de píxeles quemados (los 3 canales > 250) medidos del lienzo (null = no medido). */
  burnedPercent?: number | null;
  /** Brillo medio de la imagen (0-255, null = no medido). */
  meanBrightness?: number | null;
};

const TOL_FIGURE = 0.15; // m: patas + tolerancia de la figura procedural
const TOL_PAW = 0.04; // m: la huella es casi plana; más que eso, flota

export function checkRevisor(input: RevisorInput): RevisorWarning[] {
  const out: RevisorWarning[] = [];
  if (input.showAnimal && input.figureSupported === false) {
    out.push({ code: "animal-sin-apoyo", message: "La figura no encontró superficie bajo ella: puede estar flotando." });
  }
  if (input.showAnimal && input.figureGap !== null && input.figureGap > TOL_FIGURE) {
    out.push({ code: "animal-flotando", message: `La figura flota ${Math.round(input.figureGap * 100)} cm sobre la urna.` });
  }
  if (input.showPaw && input.pawSupported === false) {
    out.push({ code: "huella-sin-apoyo", message: "La huella no encontró superficie en esa zona: se usó la más cercana." });
  }
  if (input.showPaw && input.pawGap !== null && input.pawGap > TOL_PAW) {
    out.push({ code: "huella-flotando", message: `La huella flota ${Math.round(input.pawGap * 100)} cm sobre la superficie.` });
  }
  if (input.atEdge) {
    out.push({ code: "al-borde", message: "La huella o el grabado están al límite del desplazamiento: pueden salirse de la urna." });
  }
  if (
    input.showEngraving && input.engravingWidth !== null
    && input.engravingWidth > input.engravingZoneWidth
  ) {
    out.push({ code: "grabado-cortado", message: "El grabado es más ancho que su zona: el texto puede salir cortado." });
  }
  if (input.showEngraving && input.animalOverEngraving) {
    out.push({ code: "animal-tapa-grabado", message: "La figura está sobre la tapa y puede tapar el grabado." });
  }
  if (input.cameraDistance !== null && input.cameraDistance < 1.5) {
    out.push({ code: "camara-muy-cerca", message: "La cámara está demasiado cerca: la urna puede salir cortada." });
  }
  if (input.cameraDistance !== null && input.cameraDistance > 8) {
    out.push({ code: "camara-muy-lejos", message: "La cámara está demasiado lejos: la urna se ve muy pequeña." });
  }
  if (input.burnedPercent !== null && input.burnedPercent !== undefined && input.burnedPercent > 5) {
    out.push({ code: "imagen-quemada", message: `La imagen está quemada en el ${Math.round(input.burnedPercent)}% de la vista: el cromo pierde detalle en blanco. Baja la exposición o aleja las luces.` });
  }
  return out;
}

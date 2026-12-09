/**
 * Modelos GLB reales — REGISTRO VACÍO, LISTO PARA USAR.
 *
 * HOY NO HAY NINGÚN MODELO GLB EN EL PROYECTO: las urnas y los animales son
 * geometría procedural. Este registro es el hueco donde irán los GLB reales
 * cuando Edgar los genere con su cuenta GRATUITA (ver docs/modelos-3d-gratis.md).
 *
 * Cómo se usa cuando exista un modelo:
 *  1. Edgar genera el GLB (three.ws Forge gratis, Meshy, Tripo o 3D AI Studio,
 *     todos con plan gratis — nunca de pago) y lo descarga.
 *  2. El archivo se optimiza (gltfpack / Draco, < 2 MB por modelo) y se copia
 *     a public/models/ con el nombre de la clave de abajo, p. ej.
 *     public/models/urnas/luna.glb y public/models/animales/perro.glb.
 *  3. Se registra aquí su ruta y el estudio lo carga con useGLTF, con el
 *     modelo procedural actual como fallback si el GLB no está o falla.
 *  4. Atribución: si el modelo es de Meshy gratis (CC BY 4.0) hay que
 *     acreditar a Meshy en la app; los de three.ws draft y Tripo gratis
 *     tienen sus propias condiciones (ver la guía).
 *
 * NO se ha generado ni descargado ningún GLB en esta fase: no había ninguna
 * cuenta gratuita conectada y no se gasta ningún crédito sin Edgar.
 */

export type GlbModelEntry = {
  /** Ruta en public/, p. ej. "models/urnas/luna.glb". null = aún no existe. */
  path: string | null;
  /** Origen gratuito del modelo, p. ej. "three.ws (draft TRELLIS)". */
  source: string | null;
  /** Atribución obligatoria, si la licencia la exige (Meshy CC BY 4.0). */
  attribution: string | null;
};

export const URN_GLB_MODELS: Record<string, GlbModelEntry> = {
  luna: { path: null, source: null, attribution: null },
  clasica: { path: null, source: null, attribution: null },
  corazon: { path: null, source: null, attribution: null },
  "casita-lisa": { path: null, source: null, attribution: null },
};

export const ANIMAL_GLB_MODELS: Record<string, GlbModelEntry> = {
  Perro: { path: null, source: null, attribution: null },
  Gato: { path: null, source: null, attribution: null },
  Conejo: { path: null, source: null, attribution: null },
  Tortuga: { path: null, source: null, attribution: null },
};

export function glbPathForUrn(baseId: string): string | null {
  return URN_GLB_MODELS[baseId]?.path ?? null;
}

export function glbPathForAnimal(animal: string): string | null {
  return ANIMAL_GLB_MODELS[animal]?.path ?? null;
}

/** Hoy siempre es 0: ningún GLB real registrado todavía. */
export const REGISTERED_GLB_COUNT =
  Object.values(URN_GLB_MODELS).filter((m) => m.path).length +
  Object.values(ANIMAL_GLB_MODELS).filter((m) => m.path).length;

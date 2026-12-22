/**
 * Modelos GLB reales de three.ws Forge (cuenta gratuita) — Fase 6.
 *
 * Integrados el 2026-12-21 desde los GLB generados gratis en Forge el
 * 2026-12-08 y guardados en ~/workspace/urnas-3d-analisis/models/.
 * Optimizados con gltf-transform + meshopt (herramienta gratuita local):
 * se retiraron las texturas horneadas porque la app aplica su propio
 * acabado (cromo espejo extra y demás acabados / pelaje) sobre la
 * geometría, y cada archivo quedó muy por debajo de 2 MB.
 *
 * Regla de Edgar: las urnas son limpias, sin animal ni huella; los
 * animales son modelos separados que se agregan como capa en la app.
 * La Luna de Forge nunca salió usable y NO está integrada: sigue la
 * Luna procedural creada desde su foto.
 *
 * Si un GLB falta o falla al cargar, el estudio usa el modelo
 * procedural de siempre como fallback (ver lib/glb-model.tsx).
 */

export type GlbModelEntry = {
  /** Ruta en public/, p. ej. "/models/urnas/clasica.glb". null = aún no existe. */
  path: string | null;
  /** Origen gratuito del modelo. */
  source: string | null;
  /** Atribución obligatoria, si la licencia la exige. */
  attribution: string | null;
  /** Advertencia conocida del modelo, si la hay. */
  caveat: string | null;
};

const FORGE = "three.ws Forge (cuenta gratuita)";

export const URN_GLB_MODELS: Record<string, GlbModelEntry> = {
  luna: { path: null, source: null, attribution: null, caveat: "Foto de Edgar 11053_1_8oj1.jpg: contenedor acostado con tapa plana; el GLB Rodin acostado se lee como gota, por eso manda la Luna procedural por foto. El archivo luna.glb queda guardado sin usar." },
  clasica: { path: "/models/urnas/clasica.glb", source: FORGE, attribution: null, caveat: null },
  corazon: {
    path: "/models/urnas/corazon.glb",
    source: FORGE,
    attribution: null,
    caveat: "Trae un anillo/bulto pequeño arriba, como dije; revisar si se quiere quitar.",
  },
  "casita-lisa": {
    path: "/models/urnas/casita-lisa.glb",
    source: FORGE,
    attribution: null,
    caveat: "La versión cromo solo existía en el archivo local descargado; esa es la integrada.",
  },
  huesito: {
    path: "/models/urnas/huesito.glb",
    source: FORGE,
    attribution: null,
    caveat: "Hueso delgado, extremos poco marcados.",
  },
};

export const ANIMAL_GLB_MODELS: Record<string, GlbModelEntry> = {
  Perro: { path: "/models/animales/perro.glb", source: FORGE, attribution: null, caveat: null },
  Gato: { path: "/models/animales/gato.glb", source: FORGE, attribution: null, caveat: null },
  Conejo: { path: "/models/animales/conejo.glb", source: "Hyper3D Rodin (créditos gratuitos)", attribution: null, caveat: null },
  "Loro / Periquito": { path: "/models/animales/loro.glb", source: "Hyper3D Rodin (créditos gratuitos)", attribution: null, caveat: "Trae una ramita pequeña bajo las patas." },
  "Hámster": { path: "/models/animales/hamster.glb", source: "Hyper3D Rodin (créditos gratuitos)", attribution: null, caveat: null },
  Tortuga: { path: "/models/animales/tortuga.glb", source: "Hyper3D Rodin (créditos gratuitos)", attribution: null, caveat: null },
};

export function glbPathForUrn(baseId: string): string | null {
  return URN_GLB_MODELS[baseId]?.path ?? null;
}

export function glbPathForAnimal(animal: string): string | null {
  return ANIMAL_GLB_MODELS[animal]?.path ?? null;
}

/** Modelos GLB reales registrados: 4 urnas GLB limpias + Luna procedural por foto + 6 animales separados. */
export const REGISTERED_GLB_COUNT =
  Object.values(URN_GLB_MODELS).filter((m) => m.path).length +
  Object.values(ANIMAL_GLB_MODELS).filter((m) => m.path).length;

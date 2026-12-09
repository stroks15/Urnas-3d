/**
 * Huellas procedurales reales — lib/paw.ts
 *
 * Antes pawStyle solo giraba/escalaba la misma huella (3 dedos + almohadilla).
 * Ahora cada variante es una forma distinta: almohadilla principal + 4 dedos
 * con tamaños y posiciones propios, como una huella real de perro/gato.
 * La huella sigue siendo una capa opcional sobre la urna: nunca forma parte
 * de la urna limpia. El apoyo en la superficie real lo hace el raycasting
 * de useSurfaceSpots en components/studio.tsx; aquí solo va la geometría.
 */

export type PawToe = { x: number; y: number; rx: number; ry: number };
export type PawVariant = {
  id: string;
  label: string;
  /** Almohadilla principal (elipse en el plano de la huella). */
  pad: { rx: number; ry: number };
  /** 4 dedos, de izquierda a derecha, con su tamaño propio. */
  toes: [PawToe, PawToe, PawToe, PawToe];
  /** Escala global de la variante (1 = tamaño de referencia). */
  scale: number;
};

export const PAW_VARIANTS: PawVariant[] = [
  {
    id: "redonda", label: "Redonda",
    pad: { rx: 0.105, ry: 0.1 },
    toes: [
      { x: -0.115, y: 0.115, rx: 0.052, ry: 0.062 },
      { x: -0.04, y: 0.15, rx: 0.055, ry: 0.066 },
      { x: 0.04, y: 0.15, rx: 0.055, ry: 0.066 },
      { x: 0.115, y: 0.115, rx: 0.052, ry: 0.062 },
    ],
    scale: 1,
  },
  {
    id: "ovalada", label: "Ovalada",
    pad: { rx: 0.095, ry: 0.115 },
    toes: [
      { x: -0.105, y: 0.13, rx: 0.048, ry: 0.068 },
      { x: -0.036, y: 0.165, rx: 0.05, ry: 0.072 },
      { x: 0.036, y: 0.165, rx: 0.05, ry: 0.072 },
      { x: 0.105, y: 0.13, rx: 0.048, ry: 0.068 },
    ],
    scale: 1,
  },
  {
    id: "grande", label: "Grande",
    pad: { rx: 0.13, ry: 0.125 },
    toes: [
      { x: -0.14, y: 0.14, rx: 0.065, ry: 0.075 },
      { x: -0.048, y: 0.18, rx: 0.068, ry: 0.08 },
      { x: 0.048, y: 0.18, rx: 0.068, ry: 0.08 },
      { x: 0.14, y: 0.14, rx: 0.065, ry: 0.075 },
    ],
    scale: 1.25,
  },
  {
    id: "pequena", label: "Pequeña",
    pad: { rx: 0.08, ry: 0.075 },
    toes: [
      { x: -0.088, y: 0.09, rx: 0.04, ry: 0.048 },
      { x: -0.03, y: 0.115, rx: 0.042, ry: 0.052 },
      { x: 0.03, y: 0.115, rx: 0.042, ry: 0.052 },
      { x: 0.088, y: 0.09, rx: 0.04, ry: 0.048 },
    ],
    scale: 0.75,
  },
  {
    id: "alargada", label: "Alargada",
    pad: { rx: 0.09, ry: 0.13 },
    toes: [
      { x: -0.1, y: 0.16, rx: 0.045, ry: 0.07 },
      { x: -0.034, y: 0.2, rx: 0.047, ry: 0.075 },
      { x: 0.034, y: 0.2, rx: 0.047, ry: 0.075 },
      { x: 0.1, y: 0.16, rx: 0.045, ry: 0.07 },
    ],
    scale: 1.05,
  },
  {
    id: "gato", label: "De gato",
    pad: { rx: 0.095, ry: 0.085 },
    toes: [
      { x: -0.1, y: 0.1, rx: 0.042, ry: 0.05 },
      { x: -0.035, y: 0.125, rx: 0.044, ry: 0.054 },
      { x: 0.035, y: 0.125, rx: 0.044, ry: 0.054 },
      { x: 0.1, y: 0.1, rx: 0.042, ry: 0.05 },
    ],
    scale: 0.9,
  },
  {
    id: "perro", label: "De perro",
    pad: { rx: 0.115, ry: 0.11 },
    toes: [
      { x: -0.125, y: 0.125, rx: 0.058, ry: 0.068 },
      { x: -0.042, y: 0.16, rx: 0.06, ry: 0.072 },
      { x: 0.042, y: 0.16, rx: 0.06, ry: 0.072 },
      { x: 0.125, y: 0.125, rx: 0.058, ry: 0.068 },
    ],
    scale: 1.1,
  },
  {
    id: "huella-doble", label: "Doble huella",
    pad: { rx: 0.1, ry: 0.095 },
    toes: [
      { x: -0.11, y: 0.11, rx: 0.05, ry: 0.06 },
      { x: -0.038, y: 0.145, rx: 0.053, ry: 0.064 },
      { x: 0.038, y: 0.145, rx: 0.053, ry: 0.064 },
      { x: 0.11, y: 0.11, rx: 0.05, ry: 0.06 },
    ],
    scale: 1,
  },
];

/** Variante por índice, con ciclo seguro si llega un índice antiguo (0-11). */
export function pawVariant(style: number): PawVariant {
  const i = ((Math.floor(style) % PAW_VARIANTS.length) + PAW_VARIANTS.length) % PAW_VARIANTS.length;
  return PAW_VARIANTS[i];
}

/**
 * Pedido de urnas — HUECO PREPARADO, SIN PRECIOS REALES.
 *
 * PENDIENTE DE EDGAR: ningún precio, tamaño ni plazo de este archivo es real.
 * Todos los valores están vacíos / a cero y la UI NO muestra ningún precio
 * hasta que Edgar confirme los precios y tamaños reales por base.
 * Cuando los confirme, se rellena esta única constante y el resto de la app
 * (panel de pedido, resumen y WhatsApp) los lee de aquí, sin tocar el 3D.
 */

export type UrnSize = {
  id: string;
  label: string;
  /** Medidas en cm — PENDIENTE DE EDGAR. */
  widthCm: number | null;
  heightCm: number | null;
  depthCm: number | null;
  /** Precio en MXN — PENDIENTE DE EDGAR. null = sin precio confirmado. */
  priceMxn: number | null;
};

export const ORDER_PENDING_NOTE =
  "Precios y tamaños pendientes de confirmar por NEXTLI. No se muestra ningún precio en la app hasta entonces.";

export const URN_SIZES: UrnSize[] = [
  { id: "s", label: "Pequeña", widthCm: null, heightCm: null, depthCm: null, priceMxn: null },
  { id: "m", label: "Mediana", widthCm: null, heightCm: null, depthCm: null, priceMxn: null },
  { id: "l", label: "Grande", widthCm: null, heightCm: null, depthCm: null, priceMxn: null },
];

/** true solo cuando Edgar haya rellenado precio y medidas de un tamaño. */
export function hasConfirmedPrice(size: UrnSize): boolean {
  return size.priceMxn !== null && size.priceMxn > 0;
}

export const CONFIRMED_PRICES_COUNT = URN_SIZES.filter(hasConfirmedPrice).length;

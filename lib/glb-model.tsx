"use client";
import { Component, Suspense, useEffect, useMemo, useRef } from "react";
import type { ReactNode } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";

/**
 * Carga de modelos GLB reales (Fase 6, three.ws Forge gratuito).
 *
 * - Sin Draco: el decodificador Draco de drei se descarga de un CDN y
 *   rompería el modo offline de la APK. Los GLB van comprimidos con
 *   meshopt, cuyo decodificador viaja empaquetado en el bundle.
 * - El acabado lo pone la app (cromo espejo extra, demás acabados o
 *   pelaje mate) sobre la geometría, igual que en el modelo procedural.
 * - Si el archivo falta o falla, se muestra el modelo procedural.
 */

type GlbModelProps = {
  path: string;
  material: THREE.Material;
  /** Alto final en unidades de la escena. Se usa este o targetWidth. */
  targetHeight?: number;
  /** Ancho final en unidades de la escena. Se usa este o targetHeight. */
  targetWidth?: number;
  maxWidth?: number;
  maxDepth?: number;
  /** Y donde queda la base del modelo ya normalizado. */
  bottomY?: number;
  /** Giro inicial en Y (radianes) para que el frente mire a +Z. */
  rotationY?: number;
  /** Giro inicial en X (p. ej. huesito GLB viene acostado plano). */
  rotationX?: number;
  /** Giro inicial en Z (Luna Arco: media luna convexa). */
  rotationZ?: number;
  /** Estiramiento vertical extra (p. ej. el huesito de Forge es muy delgado). */
  scaleY?: number;
  /** Escala en profundidad (Luna acostada: acorta el fondo sin deformar el frente). */
  scaleZ?: number;
  onReady?: () => void;
};

function GlbModel({ path, material, targetHeight, targetWidth, maxWidth, maxDepth, bottomY = 0, rotationY = 0, rotationX = 0, rotationZ = 0, scaleY = 1, scaleZ = 1, onReady }: GlbModelProps) {
  const gltf = useGLTF(path, false, true);
  const readyFor = useRef<string | null>(null);

  const object = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.material = material;
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    clone.rotation.x = rotationX;
    clone.rotation.z = rotationZ;
    clone.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    let scale = targetWidth
      ? targetWidth / Math.max(size.x, 0.0001)
      : (targetHeight ?? 1) / Math.max(size.y, 0.0001);
    if (maxWidth) scale = Math.min(scale, maxWidth / Math.max(size.x, 0.0001));
    if (maxDepth) scale = Math.min(scale, maxDepth / Math.max(size.z, 0.0001));
    const group = new THREE.Group();
    clone.position.set(-center.x, -box.min.y, -center.z);
    group.add(clone);
    group.scale.set(scale, scale * scaleY, scale * scaleZ);
    group.rotation.y = rotationY;
    group.position.y = bottomY;
    return group;
  }, [gltf, material, targetHeight, targetWidth, maxWidth, maxDepth, bottomY, rotationY, rotationX, rotationZ, scaleY, scaleZ]);

  useEffect(() => {
    if (readyFor.current !== path) {
      readyFor.current = path;
      onReady?.();
    }
  }, [path, onReady]);

  return <primitive object={object} />;
}

class GlbBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * Muestra el GLB si existe y carga bien; mientras carga o si falla,
 * muestra el modelo procedural (children) sin romper la escena.
 */
export function GlbOrFallback(props: Omit<GlbModelProps, "path"> & { path: string | null; children: ReactNode }) {
  const { children, path, ...rest } = props;
  if (!path) return <>{children}</>;
  return (
    <GlbBoundary key={path} fallback={children}>
      <Suspense fallback={children}>
        <GlbModel path={path} {...rest} />
      </Suspense>
    </GlbBoundary>
  );
}

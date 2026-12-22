"use client";
import {
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { saveDesign } from "@/lib/supabase";
import { makeFinishTextures, disposeTextures } from "@/lib/textures";
import { ORDER_PENDING_NOTE } from "@/lib/order";
import { deliverFile, isNativeApp } from "@/lib/deliver-file";
import {
  Download,
  Menu,
  RotateCcw,
  RotateCw,
  Save,
  Upload,
  PawPrint,
  Box,
  Smartphone,
  TriangleAlert,
} from "lucide-react";
import { pawVariant, PAW_VARIANTS } from "@/lib/paw";
import { aspectFor, tabbyTexture } from "@/lib/animals";
import {
  computeShot,
  SHOT_LABELS,
  SHOT_ANGLES,
  SHOT_HEIGHTS,
} from "@/lib/camera";
import type { Shot } from "@/lib/camera";
import { checkRevisor } from "@/lib/revisor";
import type { RevisorWarning } from "@/lib/revisor";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import {
  ContactShadows,
  OrbitControls,
  RoundedBox,
  Text,
} from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import {
  MIRROR_CHROME,
  createStudioEnvironment,
  chromeEnvIntensity,
  chromeEnvIntensityLid,
} from "@/lib/chrome";
import { glbPathForUrn, glbPathForAnimal } from "@/lib/models";
import { GlbOrFallback } from "@/lib/glb-model";
import { STLExporter } from "three/examples/jsm/exporters/STLExporter.js";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
const bases = [
  ["luna", "Luna acostada", "☾"],
  ["casita-lisa", "Casita lisa", "⌂"],
  ["casita-teja", "Casita con teja", "⌂"],
  ["clasica", "Clásica", "♜"],
  ["corazon", "Corazón liso", "♥"],
  ["corazon-talavera-pewter", "Corazón Talavera Pewter", "❦"],
  ["huesito", "Huesito", "━"],
  ["cilindro", "Cilíndrica", "▤"],
  ["hexagonal", "Hexagonal", "⬡"],
  ["cofre", "Cofre / Baúl", "▣"],
  ["huellita", "Huellita 3D", "🐾"],
  ["estrella", "Estrella", "✦"],
  ["nube", "Nube", "☁"],
  ["gota", "Gota", "♦"],
  ["libro", "Libro", "▱"],
  ["flor", "Flor de loto", "❀"],
  ["talavera-pewter", "Talavera Pewter", "❖"],
  ["talavera-azul", "Talavera azul", "❖"],
  ["redonda-dos-huellas", "Redonda dos huellas", "🐾"],
  ["hueso-cromado", "Huesito cromado", "━"],
  ["hueso-huella", "Huesito con huella", "🐾"],
] as const;
const animals = [
  "Perro",
  "Gato",
  "Conejo",
  "Hámster",
  "Cuyo",
  "Chinchilla",
  "Hurón",
  "Erizo",
  "Ratón / Rata",
  "Petauro del azúcar",
  "Mini pig",
  "Loro / Periquito",
  "Ninfa / Cacatúa",
  "Canario / Agapornis",
  "Búho",
  "Tortuga",
  "Iguana",
  "Gecko / Dragón barbudo",
  "Camaleón",
  "Serpiente / Pitón bola",
  "Ajolote",
  "Rana",
  "Pez Betta / Goldfish",
  "Tarántula / Araña saltarina",
  "Cangrejo ermitaño",
];
const emojis = [
  "🐕",
  "🐈",
  "🐇",
  "🐹",
  "🐹",
  "🐭",
  "🦦",
  "🦔",
  "🐁",
  "🐿️",
  "🐖",
  "🦜",
  "🦜",
  "🐦",
  "🦉",
  "🐢",
  "🦎",
  "🦎",
  "🦎",
  "🐍",
  "🦎",
  "🐸",
  "🐠",
  "🕷️",
  "🦀",
];
const furColors = [
  ["negro", "Negro", "#211d1a"],
  ["cafe", "Café", "#6b4a2f"],
  ["miel", "Miel", "#c89a5a"],
  ["blanco", "Blanco", "#f2ede6"],
  ["gris", "Gris", "#8a8f96"],
  ["atigrado", "Atigrado", "#7a5c3e"],
] as const;
const finishes = [
  ["mirror", "Cromado espejo extra", "#aeb9c4", 1, 0.13],
  ["chrome", "Cromado", "#98a4b0", 0.97, 0.16],
  ["ceramic", "Azul cerámico", "#174e91", 0.18, 0.15],
  ["titanium", "Titanio seda", "#7a828e", 0.35, 0.38],
  ["bronze", "Bronce rosado", "#c89b7b", 0.88, 0.24],
  ["marble", "Mármol Carrara", "#eeeae2", 0.05, 0.22],
  ["pewter", "Pewter satinado", "#a9a7a0", 0.86, 0.3],
] as const;
type Base = (typeof bases)[number][0];
function Urn({
  base,
  color,
  metal,
  rough,
  animal,
  showAnimal,
  showPaw,
  name,
  dates,
  angle,
  pawStyle,
  relief,
  engravingZone,
  dedication,
  showEngraving,
  furTabby,
  animalColor,
  animalMetal,
  animalRough,
  animalChrome,
  animalAngle,
  animalTilt,
  moonFlipped,
  pawZone,
  pawDX,
  pawDY,
  engDX,
  engDY,
  finishId,
  pose,
  furDark,
  onReview,
}: {
  base: Base;
  color: string;
  metal: number;
  rough: number;
  animal: string;
  showAnimal: boolean;
  showPaw: boolean;
  name: string;
  dates: string;
  angle: number;
  pawStyle: number;
  relief: string;
  engravingZone: string;
  dedication: string;
  showEngraving: boolean;
  furTabby: boolean;
  animalColor: string;
  animalMetal: number;
  animalRough: number;
  animalChrome: boolean;
  animalAngle: number;
  animalTilt: number;
  moonFlipped: boolean;
  pawZone: string;
  pawDX: number;
  pawDY: number;
  engDX: number;
  engDY: number;
  finishId: string;
  pose: string;
  furDark: string;
  onReview?: (w: RevisorWarning[]) => void;
}) {
  const textures = useMemo(
    () => makeFinishTextures(finishId, base),
    [finishId, base],
  );
  const mat = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({
      color,
      metalness: metal,
      roughness: rough,
      clearcoat: finishId === "mirror" ? 1 : 0.7,
      clearcoatRoughness: finishId === "mirror" ? 0.05 : 0.25,
      envMapIntensity: chromeEnvIntensity(finishId, metal),
    });
    if (textures.map) m.map = textures.map;
    if (textures.bumpMap) {
      m.bumpMap = textures.bumpMap;
      m.bumpScale = 0.015;
    }
    if (textures.roughnessMap) m.roughnessMap = textures.roughnessMap;
    if (base === "luna" && finishId === "mirror") {
      // Cromo de la foto: gris plateado con volumen, no blanco lavado.
      m.color.multiplyScalar(0.8);
      m.roughness = 0.27;
      m.envMapIntensity = 0.72;
    }
    return m;
  }, [color, metal, rough, textures, finishId, base]);
  const lidMat = useMemo(() => {
    const m = mat.clone();
    if (finishId === "mirror") m.color.multiplyScalar(base === "luna" ? 0.8 : 0.82);
    m.clearcoat = base === "luna" ? 0.55 : 1;
    m.clearcoatRoughness = base === "luna" ? 0.28 : 0.12;
    m.envMapIntensity =
      base === "luna" ? 0.38 : chromeEnvIntensityLid(finishId, metal);
    if (m.roughness)
      m.roughness =
        base === "luna"
          ? 0.38
          : Math.max(finishId === "mirror" ? 0.12 : 0.08, rough * 0.9);
    return m;
  }, [mat, metal, rough, finishId, base]);
  useEffect(
    () => () => {
      mat.dispose();
      lidMat.dispose();
      disposeTextures(textures);
    },
    [mat, lidMat, textures],
  );
  const aspect = useMemo(() => aspectFor(animal), [animal]);
  const furTex = useMemo(
    () =>
      furTabby && !animalChrome && typeof document !== "undefined"
        ? tabbyTexture(animalColor)
        : null,
    [furTabby, animalChrome, animalColor],
  );
  const bodyRef = useRef<THREE.Group>(null);
  const [glbReady, setGlbReady] = useState(0);
  const urnGlb = glbPathForUrn(base);
  const animalGlb = glbPathForAnimal(animal);
  const animalMat = useMemo(
    () =>
      animalChrome
        ? new THREE.MeshPhysicalMaterial({
            color:
              animal === "Gato"
                ? "#c9d2da"
                : animal === "Loro / Periquito"
                  ? "#aebbc6"
                  : MIRROR_CHROME.color,
            metalness: 1,
            roughness:
              animal === "Gato" || animal === "Loro / Periquito"
                ? 0.16
                : MIRROR_CHROME.roughness,
            clearcoat: 1,
            clearcoatRoughness: MIRROR_CHROME.clearcoatRoughness,
            envMapIntensity:
              animal === "Gato" || animal === "Loro / Periquito"
                ? 1.15
                : MIRROR_CHROME.envMapIntensity,
          })
        : new THREE.MeshPhysicalMaterial({
            color: animalColor,
            map: furTex ?? undefined,
            metalness: animalMetal,
            roughness: animalRough,
            clearcoat: 0,
          }),
    [animalChrome, animalColor, furTex, animalMetal, animalRough, animal],
  );
  useEffect(() => () => animalMat.dispose(), [animalMat]);
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    if (base === "luna") {
      /* Fotos 11053_1_8oj1.jpg y 1000065663_0_jy5c.jpg: contenedor
         acostado en media luna. En planta: punta trasera izquierda,
         extremo derecho fino y afilado, curva exterior convexa al frente
         y curva interior cóncava atrás; el cuerpo es grueso a la
         izquierda y se afina hacia la punta derecha. +Y de la forma =
         atrás al extruir. */
      s.moveTo(-1.45, 0.88); // extremo trasero izquierdo grueso
      // Curva exterior convexa (frente del contenedor)
      s.bezierCurveTo(-1.75, -0.2, -0.55, -1.14, 0.55, -0.95);
      s.bezierCurveTo(1.18, -0.72, 1.52, -0.34, 1.7, -0.02); // punta derecha fina
      // Curva interior cóncava (hueco de la media luna, atrás)
      s.bezierCurveTo(1.0, 0.42, 0.1, 0.58, -0.62, 0.45);
      s.bezierCurveTo(-1.12, 0.36, -1.38, 0.55, -1.45, 0.88);
      s.closePath();
    } else if (base === "corazon" || base === "corazon-talavera-pewter") {
      s.moveTo(0, -0.7);
      s.bezierCurveTo(-1.2, 0, -1.2, 0.9, -0.5, 0.9);
      s.bezierCurveTo(-0.1, 0.9, 0, 0.6, 0, 0.6);
      s.bezierCurveTo(0.4, 1.1, 1.2, 0.8, 1.2, 0.2);
      s.bezierCurveTo(1.1, -0.1, 0.4, -0.5, 0, -0.7);
      s.closePath();
    } else if (
      base === "huesito" ||
      base === "hueso-cromado" ||
      base === "hueso-huella"
    ) {
      s.moveTo(-0.58, -0.28);
      s.bezierCurveTo(-0.92, -0.72, -1.12, -0.25, -0.78, 0.02);
      s.bezierCurveTo(-0.58, 0.18, -0.45, 0.08, -0.32, 0.02);
      s.lineTo(0.32, 0.02);
      s.bezierCurveTo(0.45, 0.08, 0.58, 0.18, 0.78, 0.02);
      s.bezierCurveTo(1.12, -0.25, 0.92, -0.72, 0.58, -0.28);
      s.lineTo(-0.58, -0.28);
      s.closePath();
    } else if (base === "huellita") {
      const pad = new THREE.Shape();
      pad.moveTo(-0.62, -0.34);
      pad.bezierCurveTo(-0.82, -0.72, -0.35, -0.9, 0, -0.72);
      pad.bezierCurveTo(0.35, -0.9, 0.82, -0.72, 0.62, -0.34);
      pad.bezierCurveTo(0.5, -0.02, 0.35, 0.12, 0, 0.12);
      pad.bezierCurveTo(-0.35, 0.12, -0.5, -0.02, -0.62, -0.34);
      const toes = (
        [
          [-0.57, 0.58, 0.17, 0.23, 0.35],
          [-0.21, 0.8, 0.17, 0.23, 0.12],
          [0.21, 0.8, 0.17, 0.23, -0.12],
          [0.57, 0.58, 0.17, 0.23, -0.35],
        ] as const
      ).map(([x, y, rx, ry, r]) => {
        const t = new THREE.Shape();
        t.absellipse(x, y, rx, ry, 0, Math.PI * 2, false, r);
        return t;
      });
      return [pad, ...toes];
    } else if (base === "gota") {
      s.moveTo(0, 1);
      s.bezierCurveTo(0.2, 0.55, 0.85, 0.08, 0.72, -0.38);
      s.bezierCurveTo(0.6, -0.9, -0.6, -0.9, -0.72, -0.38);
      s.bezierCurveTo(-0.85, 0.08, -0.2, 0.55, 0, 1);
    } else if (base === "nube") {
      s.moveTo(-1, -0.25);
      s.bezierCurveTo(-1.25, 0.18, -0.8, 0.48, -0.48, 0.43);
      s.bezierCurveTo(-0.4, 0.95, 0.18, 1.02, 0.42, 0.58);
      s.bezierCurveTo(0.92, 0.72, 1.2, 0.3, 0.92, -0.08);
      s.bezierCurveTo(0.9, -0.48, 0.48, -0.62, 0.18, -0.48);
      s.bezierCurveTo(-0.2, -0.72, -0.78, -0.62, -1, -0.25);
    } else if (base === "libro") {
      s.moveTo(-0.95, -0.62);
      s.quadraticCurveTo(-0.95, -0.78, -0.78, -0.78);
      s.lineTo(0, -0.66);
      s.lineTo(0.78, -0.78);
      s.quadraticCurveTo(0.95, -0.78, 0.95, -0.62);
      s.lineTo(0.95, 0.62);
      s.quadraticCurveTo(0.95, 0.78, 0.78, 0.78);
      s.lineTo(0, 0.66);
      s.lineTo(-0.78, 0.78);
      s.quadraticCurveTo(-0.95, 0.78, -0.95, 0.62);
      s.closePath();
    } else if (base === "flor") {
      for (let i = 0; i < 16; i++) {
        const a = Math.PI / 2 + (i * Math.PI) / 8,
          r = i % 2 ? 0.76 : 1.02;
        s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
      }
      s.closePath();
    } else {
      for (let i = 0; i < 10; i++) {
        const a = Math.PI / 2 + (i * Math.PI) / 5,
          r = i % 2 ? 0.5 : 1;
        s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
      }
    }
    return s;
  }, [base]);
  const isHouse = base.startsWith("casita");
  const spots = useSurfaceSpots(
    bodyRef,
    base,
    showAnimal,
    moonFlipped,
    glbReady,
  );
  const prevWarnings = useRef("");
  useEffect(() => {
    if (!onReview || !spots) return;
    const w = checkRevisor({
      showAnimal,
      showPaw,
      showEngraving,
      figureSupported: true,
      figureGap: 0.01,
      pawSupported: true,
      pawGap: pawZone === "tapa" ? 0.012 : 0.025,
      atEdge:
        Math.abs(pawDX) >= 0.19 ||
        Math.abs(pawDY) >= 0.19 ||
        Math.abs(engDX) >= 0.19 ||
        Math.abs(engDY) >= 0.19,
      engravingWidth: (() => {
        const t = [name, dates, dedication].filter(Boolean).join(" · ");
        return t
          ? t.length * (engravingZone === "frontal" ? 0.1 : 0.09) * 0.55
          : null;
      })(),
      engravingZoneWidth: engravingZone === "lateral" ? 0.8 : 1.1,
      animalOverEngraving: showAnimal && engravingZone === "tapa",
      cameraDistance: null,
    });
    const key = JSON.stringify(w);
    if (key !== prevWarnings.current) {
      prevWarnings.current = key;
      onReview(w);
    }
  }, [
    onReview,
    spots,
    showAnimal,
    showPaw,
    showEngraving,
    pawZone,
    pawDX,
    pawDY,
    engDX,
    engDY,
    name,
    dates,
    dedication,
    engravingZone,
  ]);
  const engraving = useMemo(
    () => [name, dates, dedication].filter(Boolean).join(" · "),
    [name, dates, dedication],
  );
  const pawFrontal =
    (base === "corazon" || base === "huesito") && pawZone === "tapa";
  const pawSpot = !spots
    ? null
    : pawFrontal || pawZone === "frontal"
      ? spots.front
      : pawZone === "trasera"
        ? spots.back
        : pawZone === "lateral"
          ? spots.side
          : spots.paw;
  const pawVertical = pawFrontal || pawZone !== "tapa";
  const pawYaw =
    pawZone === "trasera" ? Math.PI : pawZone === "lateral" ? Math.PI / 2 : 0;
  const pawOffset: [number, number, number] = pawFrontal
    ? [
          pawDX + (base === "huesito" ? 0.86 : 0.5),
          pawDY + (base === "huesito" ? 0.02 : 0.38),
          0.03,
        ]
    : pawZone === "tapa"
      ? [pawDX, 0, pawDY]
      : pawZone === "lateral"
        ? [0, pawDY, pawDX]
        : [pawDX, pawDY, 0];
  return (
    <group name="NEXTLI_URN_MODEL" rotation={[0, (angle * Math.PI) / 180, 0]}>
      <group ref={bodyRef}>
        <GlbOrFallback
          path={urnGlb}
          material={mat}
          targetHeight={
            base === "huesito" || base === "luna"
              ? undefined
              : base === "clasica"
                ? 1.32
                : base === "corazon"
                  ? 1.6
                  : 1.5
          }
          targetWidth={
            base === "huesito" ? 3.15 : base === "luna" ? 2.85 : undefined
          }
          scaleY={base === "huesito" ? 2.7 : 1}
          scaleZ={base === "luna" ? 0.62 : 1}
          bottomY={base === "corazon" ? -0.72 : base === "casita-lisa" ? -0.715 : -0.705}
          rotationY={base === "casita-lisa" ? -Math.PI / 4 : 0}
          rotationX={
            base === "luna" ? (moonFlipped ? Math.PI / 2 : -Math.PI / 2) : 0
          }
          rotationZ={0}
          onReady={() => setGlbReady((v) => v + 1)}
        >
          {base === "corazon-talavera-pewter" ? (
            <group>
              {/* Cuerpo de la urna: la parte superior queda bajo la tapa, sin hueco visible. */}
              <mesh
                castShadow
                receiveShadow
                position={[0, 0.14, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <extrudeGeometry
                  args={[
                    shape,
                    {
                      depth: 0.64,
                      bevelEnabled: true,
                      bevelSegments: 6,
                      bevelSize: 0.075,
                      bevelThickness: 0.07,
                      curveSegments: 64,
                    },
                  ]}
                />
                <primitive object={mat} attach="material" />
              </mesh>
              {/* Tapa completa apoyada sobre el borde superior; sobresale ligeramente y cierra la urna. */}
              <mesh
                castShadow
                receiveShadow
                position={[0, 0.755, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                scale={[1.025, 1.025, 1]}
              >
                <extrudeGeometry
                  args={[
                    shape,
                    {
                      depth: 0.115,
                      bevelEnabled: true,
                      bevelSegments: 5,
                      bevelSize: 0.045,
                      bevelThickness: 0.035,
                      curveSegments: 64,
                    },
                  ]}
                />
                <primitive object={lidMat} attach="material" />
              </mesh>
              {/* Filete metálico fino que marca la unión de la tapa cerrada con el cuerpo. */}
              <mesh
                position={[0, 0.765, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                scale={[1.012, 1.012, 1]}
              >
                <extrudeGeometry
                  args={[
                    shape,
                    {
                      depth: 0.018,
                      bevelEnabled: true,
                      bevelSegments: 3,
                      bevelSize: 0.012,
                      bevelThickness: 0.01,
                      curveSegments: 64,
                    },
                  ]}
                />
                <meshPhysicalMaterial
                  color="#4b5055"
                  metalness={0.9}
                  roughness={0.27}
                />
              </mesh>
              {/* Ornamentos en relieve integrados en la cara superior de la tapa, no flotando. */}
              {[-1, 1].map((side) => (
                <group
                  key={side}
                  position={[side * 0.31, 0.875, 0.02]}
                  rotation={[-Math.PI / 2, 0, 0]}
                >
                  <mesh rotation={[0, 0, side * 0.42]}>
                    <torusGeometry
                      args={[0.19, 0.022, 8, 40, Math.PI * 1.55]}
                    />
                    <meshPhysicalMaterial
                      color="#33383d"
                      metalness={0.82}
                      roughness={0.28}
                    />
                  </mesh>
                  <mesh
                    position={[side * -0.055, 0, 0.02]}
                    rotation={[0, 0, -side * 0.7]}
                  >
                    <torusGeometry
                      args={[0.105, 0.016, 8, 32, Math.PI * 1.65]}
                    />
                    <meshPhysicalMaterial
                      color="#d5d8d9"
                      metalness={0.92}
                      roughness={0.22}
                    />
                  </mesh>
                  <mesh position={[side * -0.12, 0, 0.025]}>
                    <sphereGeometry args={[0.03, 12, 12]} />
                    <meshPhysicalMaterial
                      color="#45494d"
                      metalness={0.9}
                      roughness={0.25}
                    />
                  </mesh>
                </group>
              ))}
              <mesh position={[0, 0.88, 0.04]} rotation={[-Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.07, 0.018, 8, 32]} />
                <meshPhysicalMaterial
                  color="#30353a"
                  metalness={0.9}
                  roughness={0.24}
                />
              </mesh>
            </group>
          ) : base === "luna" ? (
            <group
              position={[0, -0.72, 0]}
              rotation={[0, moonFlipped ? Math.PI : 0, 0]}
            >
              {/* Contenedor Luna acostado según foto: cuerpo grueso de
                  paredes verticales, tapa plana fina con borde biselado
                  que sobresale apenas y filete oscuro de cierre. Sin
                  placa ni escalón sobre la tapa: la foto no los tiene. */}
              <mesh
                castShadow
                receiveShadow
                position={[0, 0.04, 0.08]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <extrudeGeometry
                  args={[
                    shape,
                    {
                      depth: 0.6,
                      bevelEnabled: true,
                      bevelSegments: 5,
                      bevelSize: 0.035,
                      bevelThickness: 0.035,
                      curveSegments: 72,
                    },
                  ]}
                />
                <primitive object={mat} attach="material" />
              </mesh>
              {/* Filete de cierre entre cuerpo y tapa */}
              <mesh
                position={[0, 0.645, 0.08]}
                rotation={[-Math.PI / 2, 0, 0]}
                scale={[1.012, 1.012, 1]}
              >
                <extrudeGeometry
                  args={[
                    shape,
                    {
                      depth: 0.016,
                      bevelEnabled: true,
                      bevelSegments: 2,
                      bevelSize: 0.008,
                      bevelThickness: 0.008,
                      curveSegments: 72,
                    },
                  ]}
                />
                <meshPhysicalMaterial
                  color="#2e343a"
                  metalness={0.85}
                  roughness={0.35}
                />
              </mesh>
              {/* Tapa plana superior con borde/filete biselado */}
              <mesh
                castShadow
                receiveShadow
                position={[0, 0.665, 0.08]}
                rotation={[-Math.PI / 2, 0, 0]}
                scale={[1.022, 1.022, 1]}
              >
                <extrudeGeometry
                  args={[
                    shape,
                    {
                      depth: 0.085,
                      bevelEnabled: true,
                      bevelSegments: 6,
                      bevelSize: 0.045,
                      bevelThickness: 0.045,
                      curveSegments: 72,
                    },
                  ]}
                />
                <primitive object={lidMat} attach="material" />
              </mesh>
            </group>
          ) : base === "talavera-pewter" ? (
            <group>
              <RoundedBox
                args={[1.45, 0.72, 1.02]}
                radius={0.06}
                smoothness={4}
                position={[0, 0.16, 0]}
                castShadow
                receiveShadow
              >
                <primitive object={mat} attach="material" />
              </RoundedBox>
              <RoundedBox
                args={[1.58, 0.16, 1.12]}
                radius={0.05}
                smoothness={4}
                position={[0, 0.57, 0]}
                castShadow
                receiveShadow
              >
                <primitive object={mat} attach="material" />
              </RoundedBox>
              <mesh position={[0, 0.67, 0]}>
                <boxGeometry args={[1.42, 0.035, 0.96]} />
                <meshPhysicalMaterial
                  color="#4b4f52"
                  metalness={0.9}
                  roughness={0.3}
                />
              </mesh>
              {[-0.38, -0.13, 0.13, 0.38].map((x, i) => (
                <mesh
                  key={i}
                  position={[x, 0.7, 0]}
                  rotation={[0, 0, Math.PI / 2]}
                >
                  <torusGeometry args={[0.17, 0.018, 8, 24, Math.PI * 1.65]} />
                  <meshPhysicalMaterial
                    color="#d5d7d8"
                    metalness={0.92}
                    roughness={0.23}
                  />
                </mesh>
              ))}
            </group>
          ) : base === "talavera-azul" ? (
            <group>
              <RoundedBox
                args={[1.42, 0.72, 1.02]}
                radius={0.06}
                smoothness={4}
                position={[0, 0.12, 0]}
                castShadow
                receiveShadow
              >
                <primitive object={mat} attach="material" />
              </RoundedBox>
              <mesh
                position={[0, 0.6, 0]}
                castShadow
                receiveShadow
                scale={[0.78, 0.25, 0.55]}
              >
                <sphereGeometry args={[1, 32, 20]} />
                <primitive object={mat} attach="material" />
              </mesh>
              <mesh position={[0, 0.61, 0]}>
                <boxGeometry args={[1.5, 0.08, 1.08]} />
                <meshPhysicalMaterial
                  color="#174e91"
                  metalness={0.35}
                  roughness={0.18}
                  clearcoat={0.9}
                />
              </mesh>
              {[-0.42, -0.14, 0.14, 0.42].map((x, i) => (
                <mesh
                  key={i}
                  position={[x, 0.7, 0.0]}
                  rotation={[0, 0, Math.PI / 2]}
                >
                  <torusGeometry args={[0.1, 0.018, 8, 24]} />
                  <meshPhysicalMaterial
                    color="#f3f1e8"
                    metalness={0.08}
                    roughness={0.22}
                  />
                </mesh>
              ))}
            </group>
          ) : base === "redonda-dos-huellas" ? (
            <group>
              <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.72, 0.78, 0.82, 64]} />
                <primitive object={mat} attach="material" />
              </mesh>
              <mesh
                position={[0, 0.58, 0]}
                scale={[0.73, 0.22, 0.73]}
                castShadow
              >
                <sphereGeometry args={[1, 40, 24]} />
                <primitive object={mat} attach="material" />
              </mesh>
              {[-0.28, 0.28].map((x, i) => (
                <group
                  key={i}
                  position={[x, 0.76, 0.08]}
                  scale={[0.65, 0.65, 0.65]}
                >
                  <mesh>
                    <sphereGeometry args={[0.11, 16, 12]} />
                    <meshPhysicalMaterial
                      color="#171a1e"
                      metalness={0.35}
                      roughness={0.4}
                    />
                  </mesh>
                  {[-1, 0, 1].map((v, j) => (
                    <mesh key={j} position={[v * 0.12, 0.1, 0.02]}>
                      <sphereGeometry args={[0.06, 12, 10]} />
                      <meshPhysicalMaterial
                        color="#171a1e"
                        metalness={0.35}
                        roughness={0.4}
                      />
                    </mesh>
                  ))}
                </group>
              ))}
            </group>
          ) : [
              "corazon",
              "huellita",
              "estrella",
              "nube",
              "gota",
              "libro",
              "flor",
            ].includes(base) ? (
            <group>
              <mesh
                castShadow
                receiveShadow
                position={[0, 0.08, 0.32]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <extrudeGeometry
                  args={[
                    shape,
                    {
                      depth: 0.64,
                      bevelEnabled: true,
                      bevelSegments: 5,
                      bevelSize: 0.055,
                      bevelThickness: 0.05,
                      curveSegments: 48,
                    },
                  ]}
                />
                <primitive object={mat} attach="material" />
              </mesh>
              <mesh
                castShadow
                receiveShadow
                position={[0, 0.7, 0.32]}
                rotation={[-Math.PI / 2, 0, 0]}
                scale={[1.025, 1.025, 1]}
              >
                <extrudeGeometry
                  args={[
                    shape,
                    {
                      depth: 0.1,
                      bevelEnabled: true,
                      bevelSegments: 4,
                      bevelSize: 0.035,
                      bevelThickness: 0.03,
                      curveSegments: 48,
                    },
                  ]}
                />
                <primitive object={mat} attach="material" />
              </mesh>
            </group>
          ) : isHouse ? (
            <>
              <RoundedBox
                args={[1.5, 0.8, 1]}
                radius={0.05}
                smoothness={4}
                position={[0, 0.1, 0]}
                castShadow
              >
                <primitive object={mat} attach="material" />
              </RoundedBox>
              <group position={[0, 0.825, 0]} scale={[1.17, 1, 0.8]}>
                <mesh rotation={[0, Math.PI / 4, 0]} castShadow>
                  <coneGeometry args={[1, 0.65, 4]} />
                  <primitive object={mat} attach="material" />
                </mesh>
                {base === "casita-teja" &&
                  [0, 1, 2, 3].map((i) => {
                    const radius = 1 - i * 0.22;
                    return (
                      <mesh
                        key={i}
                        position={[0, -0.3 + i * 0.143, 0]}
                        rotation={[0, Math.PI / 4, 0]}
                        castShadow
                      >
                        <cylinderGeometry
                          args={[radius - 0.05, radius + 0.045, 0.045, 4]}
                        />
                        <meshPhysicalMaterial
                          color="#6b4436"
                          metalness={0.15}
                          roughness={0.6}
                        />
                      </mesh>
                    );
                  })}
              </group>
            </>
          ) : base === "huesito" ||
            base === "hueso-cromado" ||
            base === "hueso-huella" ? (
            <group position={[0, 0.12, 0]}>
              <mesh
                rotation={[0, 0, Math.PI / 2]}
                scale={[0.95, 1.25, 1.3]}
                castShadow
              >
                <capsuleGeometry args={[0.3, 0.6, 8, 24]} />
                <primitive object={mat} attach="material" />
              </mesh>
              {[-1, 1].flatMap((x) =>
                [-1, 1].map((z) => (
                  <mesh
                    key={`${x}${z}`}
                    position={[x * 0.82, 0, z * 0.24]}
                    castShadow
                  >
                    <sphereGeometry args={[0.32, 32, 24]} />
                    <primitive object={mat} attach="material" />
                  </mesh>
                )),
              )}
            </group>
          ) : base === "cilindro" ||
            base === "clasica" ||
            base === "hexagonal" ? (
            <>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry
                  args={[0.72, 0.78, 1.2, base === "hexagonal" ? 6 : 48]}
                />
                <primitive object={mat} attach="material" />
              </mesh>
              <mesh position={[0, 0.8, 0]}>
                <cylinderGeometry
                  args={[0.7, 0.7, 0.14, base === "hexagonal" ? 6 : 48]}
                />
                <primitive object={mat} attach="material" />
              </mesh>
            </>
          ) : (
            <>
              <RoundedBox
                args={[1.55, 0.7, 1.05]}
                radius={0.06}
                smoothness={4}
                position={[0, 0.12, 0]}
              >
                <primitive object={mat} attach="material" />
              </RoundedBox>
              <RoundedBox
                args={[1.62, 0.15, 1.12]}
                radius={0.05}
                smoothness={4}
                position={[0, 0.52, 0]}
              >
                <primitive object={mat} attach="material" />
              </RoundedBox>
            </>
          )}
        </GlbOrFallback>
      </group>
      {showAnimal && spots && (
        <group
          position={[
            spots.figure[0],
            spots.figure[1] + (animalGlb ? (pose === "acostado" ? 0.04 : 0.01) : 0.18),
            spots.figure[2] + (animalGlb && pose === "acostado" ? 0.3 : 0),
          ]}
          rotation={[
            (animalTilt * Math.PI) / 180 +
              (pose === "acostado" && animalGlb ? -1.38 : 0),
            (animalAngle * Math.PI) / 180,
            0,
          ]}
        >
          <GlbOrFallback
            path={animalGlb}
            material={animalMat}
            targetHeight={
              animal === "Tortuga"
                ? 0.72
                : animal === "Hámster"
                  ? 0.85
                  : animal === "Loro / Periquito"
                    ? 1.3
                    : 1.22
            }
            bottomY={-0.02}
            rotationY={animal === "Loro / Periquito" ? Math.PI - 0.55 : 0}
          >
            {/* Escultura animal diferenciada por especie; todas las piezas comparten acabado PBR. */}
            {(() => {
              const i = animals.indexOf(animal);
              const metalMaterial = () =>
                animalChrome ? (
                  <meshPhysicalMaterial
                    color={MIRROR_CHROME.color}
                    metalness={1}
                    roughness={MIRROR_CHROME.roughness}
                    clearcoat={1}
                    clearcoatRoughness={MIRROR_CHROME.clearcoatRoughness}
                    envMapIntensity={MIRROR_CHROME.envMapIntensity}
                  />
                ) : (
                  <meshPhysicalMaterial
                    color={animalColor}
                    map={furTex ?? undefined}
                    metalness={animalMetal}
                    roughness={animalRough}
                    clearcoat={0}
                  />
                );
              const darkMaterial = () => (
                <meshStandardMaterial color={furDark} roughness={0.9} />
              );
              const part = (
                x: number,
                y: number,
                z: number,
                sx: number,
                sy: number,
                sz: number,
              ) => (
                <mesh position={[x, y, z]} scale={[sx, sy, sz]} castShadow>
                  <sphereGeometry args={[1, 24, 18]} />
                  {metalMaterial()}
                </mesh>
              );
              return (
                <group
                  rotation={[pose === "acostado" ? -0.95 : 0, 0, 0]}
                  position={[0, pose === "acostado" ? -0.16 : 0, 0]}
                >
                  {part(
                    0,
                    0.25,
                    0,
                    aspect.body[0],
                    aspect.body[1],
                    aspect.body[2],
                  )}
                  {part(
                    0,
                    0.78,
                    0.03,
                    aspect.head[0],
                    aspect.head[1],
                    aspect.head[2],
                  )}
                  {[
                    0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 20, 21,
                  ].includes(i) && (
                    <>
                      <mesh position={[-0.09, 0.84, 0.22]}>
                        <sphereGeometry args={[0.035, 12, 10]} />
                        <meshStandardMaterial
                          color="#14100e"
                          roughness={0.35}
                        />
                      </mesh>
                      <mesh position={[0.09, 0.84, 0.22]}>
                        <sphereGeometry args={[0.035, 12, 10]} />
                        <meshStandardMaterial
                          color="#14100e"
                          roughness={0.35}
                        />
                      </mesh>
                      <mesh position={[-0.078, 0.852, 0.245]}>
                        <sphereGeometry args={[0.011, 8, 8]} />
                        <meshStandardMaterial color="#ffffff" roughness={0.2} />
                      </mesh>
                      <mesh position={[0.102, 0.852, 0.245]}>
                        <sphereGeometry args={[0.011, 8, 8]} />
                        <meshStandardMaterial color="#ffffff" roughness={0.2} />
                      </mesh>
                      <mesh position={[0, 0.7, 0.25]}>
                        <sphereGeometry args={[0.045, 12, 10]} />
                        <meshStandardMaterial
                          color="#14100e"
                          roughness={0.55}
                        />
                      </mesh>
                      {part(0, 0.66, 0.24, 0.09, 0.06, 0.05)}
                      {i === 1 && (
                        <>
                          {[-1, 1].map((s) => (
                            <group key={s}>
                              {[0, 1, 2].map((w) => (
                                <mesh
                                  key={w}
                                  position={[s * 0.2, 0.68 + w * 0.03, 0.24]}
                                  rotation={[0, 0, s * (0.5 + w * 0.25)]}
                                >
                                  <boxGeometry args={[0.16, 0.006, 0.006]} />
                                  <meshStandardMaterial
                                    color="#e8e8e8"
                                    roughness={0.6}
                                  />
                                </mesh>
                              ))}
                            </group>
                          ))}
                        </>
                      )}
                      {[0, 1].includes(i) && (
                        <>
                          {[-1, 1].map((s) => (
                            <mesh
                              key={s}
                              position={[s * 0.15, 0.95, 0.05]}
                              scale={[0.05, 0.09, 0.03]}
                            >
                              <sphereGeometry args={[1, 12, 10]} />
                              {darkMaterial()}
                            </mesh>
                          ))}
                        </>
                      )}
                    </>
                  )}
                  {[
                    [-0.17, 0.04, 0.02],
                    [0.17, 0.04, 0.02],
                    [-0.17, 0.04, -0.02],
                    [0.17, 0.04, -0.02],
                  ].map((p, j) => (
                    <mesh
                      key={j}
                      position={[p[0], p[1], p[2]]}
                      scale={[0.09, 0.28, 0.09]}
                      castShadow
                    >
                      <capsuleGeometry args={[0.5, 0.6, 5, 12]} />
                      {metalMaterial()}
                    </mesh>
                  ))}
                  {[0, 1].includes(i) ? (
                    <>
                      {part(
                        0,
                        0.68,
                        0.23,
                        0.12,
                        0.1,
                        0.05 + 0.08 * aspect.snout,
                      )}
                      {i === 0 ? (
                        <>
                          {part(-0.23, 0.83, 0.01, 0.12, 0.2, 0.13)}
                          {part(0.23, 0.83, 0.01, 0.12, 0.2, 0.13)}
                          {part(0, 0.78, 0.3, 0.12, 0.08, 0.1)}
                        </>
                      ) : (
                        <>
                          {[-1, 1].map((x) => (
                            <mesh
                              key={x}
                              position={[x * 0.15, 1.02, 0.02]}
                              rotation={[0, 0, x * -0.22]}
                            >
                              <coneGeometry args={[0.105, 0.25, 20]} />
                              {metalMaterial()}
                            </mesh>
                          ))}
                          <mesh
                            position={[0.25, 0.28, 0]}
                            rotation={[0, 0, -0.7]}
                          >
                            <torusGeometry
                              args={[0.22, 0.045, 10, 24, Math.PI * 1.4]}
                            />
                            {metalMaterial()}
                          </mesh>
                        </>
                      )}
                    </>
                  ) : null}
                  {i === 2 ? (
                    <>
                      {[-1, 1].map((x) => (
                        <mesh
                          key={x}
                          position={[x * 0.1, 1.13, 0.02]}
                          rotation={[0, 0, x * -0.12]}
                          scale={[0.09, 0.34, 0.07]}
                        >
                          <capsuleGeometry args={[0.5, 0.7, 6, 12]} />
                          {metalMaterial()}
                        </mesh>
                      ))}
                    </>
                  ) : null}
                  {[3, 4, 5, 6, 7, 8, 9, 10].includes(i) ? (
                    <>
                      {[-1, 1].map((x) => (
                        <mesh
                          key={x}
                          position={[x * 0.17, 0.9, 0.01]}
                          scale={[0.1, 0.12, 0.08]}
                        >
                          <sphereGeometry args={[1, 18, 14]} />
                          {metalMaterial()}
                        </mesh>
                      ))}
                      {i === 7 ? (
                        <mesh position={[0, 0.98, 0.04]}>
                          <icosahedronGeometry args={[0.23, 1]} />
                          {metalMaterial()}
                        </mesh>
                      ) : null}
                    </>
                  ) : null}
                  {[11, 12, 13, 14].includes(i) ? (
                    <>
                      {part(0, 0.62, 0, 0.19, 0.32, 0.18)}
                      {[-1, 1].map((x) => (
                        <mesh
                          key={x}
                          position={[x * 0.24, 0.62, 0]}
                          rotation={[0, 0, x * 0.4]}
                          scale={[0.12, 0.28, 0.07]}
                        >
                          <sphereGeometry args={[1, 18, 14]} />
                          {metalMaterial()}
                        </mesh>
                      ))}
                      <mesh
                        position={[0, 0.78, 0.23]}
                        rotation={[Math.PI / 2, 0, 0]}
                      >
                        <coneGeometry args={[0.08, 0.18, 3]} />
                        {metalMaterial()}
                      </mesh>
                    </>
                  ) : null}
                  {[15, 16, 17, 18, 19].includes(i) ? (
                    <>
                      {i === 15 ? (
                        <mesh position={[0, 0.42, 0]} scale={[0.34, 0.2, 0.32]}>
                          <sphereGeometry args={[1, 24, 18]} />
                          {metalMaterial()}
                        </mesh>
                      ) : (
                        part(0, 0.4, 0, 0.18, 0.42, 0.16)
                      )}
                      {i === 15 ? (
                        <mesh
                          position={[0, 0.59, 0]}
                          scale={[0.18, 0.16, 0.18]}
                        >
                          <sphereGeometry args={[1, 20, 14]} />
                          {metalMaterial()}
                        </mesh>
                      ) : null}
                    </>
                  ) : null}
                  {[20, 21].includes(i) ? (
                    <>
                      {part(0, 0.38, 0, 0.32, 0.24, 0.28)}
                      {[-1, 1].map((x) => (
                        <mesh key={x} position={[x * 0.2, 0.56, 0.08]}>
                          <sphereGeometry args={[0.07, 14, 12]} />
                          {metalMaterial()}
                        </mesh>
                      ))}
                    </>
                  ) : null}
                  {i === 22 ? (
                    <>
                      {part(0, 0.53, 0, 0.36, 0.22, 0.16)}
                      <mesh
                        position={[0.4, 0.53, 0]}
                        rotation={[0, 0, -Math.PI / 2]}
                      >
                        <coneGeometry args={[0.2, 0.28, 4]} />
                        {metalMaterial()}
                      </mesh>
                    </>
                  ) : null}
                  {i === 23 || i === 24 ? (
                    <>
                      {part(0, 0.48, 0, 0.24, 0.22, 0.22)}
                      {Array.from({ length: 6 }, (_, j) => (
                        <mesh
                          key={j}
                          position={[
                            Math.cos((j * Math.PI) / 3) * 0.22,
                            0.34,
                            Math.sin((j * Math.PI) / 3) * 0.22,
                          ]}
                          rotation={[0, 0, (j % 2 ? 1 : -1) * 0.6]}
                        >
                          <capsuleGeometry args={[0.035, 0.26, 4, 8]} />
                          {metalMaterial()}
                        </mesh>
                      ))}
                    </>
                  ) : null}
                  {aspect.tail === "larga" && (
                    <mesh
                      position={[0, 0.28, -0.28]}
                      rotation={[Math.PI / 2.4, 0, 0]}
                    >
                      <capsuleGeometry args={[0.04, 0.3, 4, 8]} />
                      {metalMaterial()}
                    </mesh>
                  )}
                  {aspect.tail === "enroscada" && animal !== "Gato" && (
                    <mesh position={[0.24, 0.26, 0]} rotation={[0, 0, -0.7]}>
                      <torusGeometry
                        args={[0.2, 0.04, 10, 24, Math.PI * 1.4]}
                      />
                      {metalMaterial()}
                    </mesh>
                  )}
                  {aspect.tail === "pluma" && (
                    <mesh
                      position={[0, 0.35, -0.3]}
                      rotation={[Math.PI / 2, 0, 0]}
                    >
                      <coneGeometry args={[0.12, 0.35, 4]} />
                      {metalMaterial()}
                    </mesh>
                  )}
                  {aspect.tail === "aleta" && (
                    <mesh
                      position={[0.38, 0.5, 0]}
                      rotation={[0, 0, -Math.PI / 2]}
                    >
                      <coneGeometry args={[0.18, 0.26, 4]} />
                      {metalMaterial()}
                    </mesh>
                  )}
                </group>
              );
            })()}
          </GlbOrFallback>
          {animal === "Gato" && animalGlb && (
            <group>
              {[-0.07, 0.07].map((x) => (
                <mesh key={x} position={[x, 0.96, 0.23]} scale={[1, 1.25, 0.35]}>
                  <sphereGeometry args={[0.042, 16, 12]} />
                  <meshStandardMaterial color="#0b0d10" roughness={0.55} />
                </mesh>
              ))}
              <mesh position={[0, 0.88, 0.26]} scale={[1.25, 0.75, 0.35]}>
                <sphereGeometry args={[0.032, 16, 12]} />
                <meshStandardMaterial color="#14100e" roughness={0.6} />
              </mesh>
            </group>
          )}
        </group>
      )}
      {showPaw &&
        spots &&
        pawSpot &&
        (() => {
          const v = pawVariant(pawStyle);
          const th = relief === "raised" ? 0.028 : 0.012;
          const ellipse = (rx: number, ry: number) => {
            const sh = new THREE.Shape();
            sh.absellipse(0, 0, rx, ry, 0, Math.PI * 2);
            return sh;
          };
          const pawMat = (
            <meshStandardMaterial
              color="#05070a"
              roughness={0.8}
              metalness={0.1}
            />
          );
          return (
            <group
              position={[
                pawSpot[0] + pawOffset[0],
                pawSpot[1] + pawOffset[1],
                pawSpot[2] + pawOffset[2],
              ]}
              rotation={[0, pawYaw, 0]}
            >
              <group rotation={pawVertical ? [0, 0, 0] : [-Math.PI / 2, 0, 0]}>
                <group
                  scale={
                    v.scale *
                    (base === "huesito" && pawFrontal
                      ? 0.6
                      : pawFrontal
                        ? 0.82
                        : 1.12)
                  }
                >
                  <mesh position={[0, 0, -0.004]}>
                    <extrudeGeometry
                      args={[
                        ellipse(v.pad.rx * 0.84, v.pad.ry * 0.84),
                        {
                          depth: th,
                          bevelEnabled: true,
                          bevelSize: 0.008,
                          bevelThickness: 0.006,
                          bevelSegments: 2,
                          curveSegments: 32,
                        },
                      ]}
                    />
                    {pawMat}
                  </mesh>
                  {v.toes.map((t, j) => (
                    <mesh key={j} position={[t.x * 1.38, t.y * 1.72, -0.004]}>
                      <extrudeGeometry
                        args={[
                          ellipse(t.rx * 0.8, t.ry * 0.82),
                          {
                            depth: th,
                            bevelEnabled: true,
                            bevelSize: 0.006,
                            bevelThickness: 0.005,
                            bevelSegments: 2,
                            curveSegments: 24,
                          },
                        ]}
                      />
                      {pawMat}
                    </mesh>
                  ))}
                </group>
              </group>
            </group>
          );
        })()}
      {showEngraving &&
        engraving &&
        spots &&
        (() => {
          const spot =
            engravingZone === "tapa"
              ? spots.top
              : engravingZone === "lateral"
                ? spots.side
                : engravingZone === "trasera"
                  ? spots.back
                  : spots.front;
          const rotation: [number, number, number] =
            engravingZone === "tapa"
              ? [-Math.PI / 2, 0, 0]
              : engravingZone === "lateral"
                ? [0, Math.PI / 2, 0]
                : engravingZone === "trasera"
                  ? [0, Math.PI, 0]
                  : [0, 0, 0];
          const off: [number, number, number] =
            engravingZone === "tapa"
              ? [engDX, 0, engDY]
              : engravingZone === "lateral"
                ? [0, engDY, engDX]
                : [
                    engDX +
                      (engravingZone === "frontal" &&
                      base === "huesito" &&
                      showAnimal
                        ? -0.62
                        : engravingZone === "frontal" && base === "luna"
                          ? -0.18
                          : 0),
                    engDY +
                      (engravingZone === "frontal" && base === "corazon"
                        ? 0.18
                        : engravingZone === "frontal" && base === "luna"
                          ? -0.08
                          : 0),
                    0,
                  ];
          return (
            <Suspense fallback={null}>
              <Text
                font="/fonts/DejaVuSans.ttf"
                position={[
                  spot[0] + off[0],
                  spot[1] + off[1],
                  spot[2] + off[2],
                ]}
                rotation={rotation}
                fontSize={
                  engravingZone === "frontal"
                    ? base === "huesito"
                      ? 0.085
                      : base === "luna"
                        ? 0.078
                        : Math.min(
                            0.1,
                            spots.width * 0.062,
                            spots.height * 0.16,
                          )
                    : 0.09
                }
                color="#111111"
                anchorX="center"
                anchorY="middle"
                textAlign="center"
                whiteSpace="nowrap"
                maxWidth={
                  engravingZone === "lateral"
                    ? 0.8
                    : base === "luna" ? 1.55 : Math.max(0.7, spots.width * 0.66)
                }
                outlineWidth={0.004}
                outlineColor="#f2f2ee"
              >
                {engraving}
              </Text>
            </Suspense>
          );
        })()}
    </group>
  );
}
type Vec3 = [number, number, number];
type Spots = {
  figure: Vec3;
  paw: Vec3;
  pawNormal: Vec3;
  top: Vec3;
  front: Vec3;
  back: Vec3;
  side: Vec3;
  width: number;
  height: number;
};
/** Casts rays against the urn body so figure, paw and engraving sit on the real surface of every base. */
/**
 * Puntos de apoyo reales por raycasting (corregido Fase 6 tras preview PR #3):
 * - Figura: Y de apoyo = mediana de una rejilla sobre su huella, no el punto
 *   más alto (anillo del Corazón, cumbrera de la Casita, botón de la Clásica
 *   hacían flotar la base plana del animal GLB).
 * - Huella en tapa: se busca la zona alta más plana y frontal a la derecha
 *   de la figura y se devuelve su normal para acostarla sobre la superficie
 *   (antes caía en el borde y se veía como una línea fina).
 * - Frente/espalda/lateral: alturas relativas al alto real de la base y rayo
 *   por el centro, no alturas fijas ni el Z máximo entre varios X (eso
 *   recortaba el grabado en el Huesito y en curvas de la Clásica).
 */
function useSurfaceSpots(
  ref: React.RefObject<THREE.Group | null>,
  base: Base,
  showAnimal: boolean,
  moonFlipped: boolean,
  glbReady: number,
) {
  const [spots, setSpots] = useState<Spots | null>(null);
  useLayoutEffect(() => {
    const body = ref.current;
    if (!body) return;
    body.updateWorldMatrix(true, true);
    const inverse = body.matrixWorld.clone().invert();
    const bounds = new THREE.Box3();
    body.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.computeBoundingBox();
        bounds.union(
          object.geometry
            .boundingBox!.clone()
            .applyMatrix4(inverse.clone().multiply(object.matrixWorld)),
        );
      }
    });
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    const ray = new THREE.Raycaster();
    type Hit = { point: THREE.Vector3; normal: THREE.Vector3 };
    const castHit = (origin: Vec3, direction: Vec3): Hit | null => {
      ray.set(
        body.localToWorld(new THREE.Vector3(...origin)),
        new THREE.Vector3(...direction).transformDirection(body.matrixWorld),
      );
      const hit = ray.intersectObject(body, true)[0];
      if (!hit) return null;
      const point = body.worldToLocal(hit.point.clone());
      let normal = new THREE.Vector3(0, 1, 0);
      if (hit.face) {
        normal = hit.face.normal
          .clone()
          .applyNormalMatrix(
            new THREE.Matrix3().getNormalMatrix(hit.object.matrixWorld),
          )
          .transformDirection(inverse)
          .normalize();
      }
      return { point, normal };
    };
    const cast = (origin: Vec3, direction: Vec3) =>
      castHit(origin, direction)?.point ?? null;
    const topHit = (x: number, z: number) => castHit([x, 5, z], [0, -1, 0]);
    // Figura: mediana de alturas bajo su huella (asienta en cumbrera/hendidura).
    const supportYs: number[] = [];
    for (const dx of [-0.24, -0.12, 0, 0.12, 0.24])
      for (const dz of [-0.24, -0.12, 0, 0.12, 0.24]) {
        const h = topHit(center.x + dx, center.z + dz);
        if (h) supportYs.push(h.point.y);
      }
    supportYs.sort((a, b) => a - b);
    let figureY = supportYs.length
      ? supportYs[Math.floor(supportYs.length * 0.55)]
      : bounds.max.y;
    if (base === "luna") {
      const dip = topHit(center.x - size.x * 0.16, center.z + size.z * 0.08);
      if (dip) figureY = dip.point.y;
    }
    // Huella: zona alta plana/frontal a la derecha de la figura, con su normal.
    let pawHit: Hit | null = null;
    let pawScore = -Infinity;
    for (const fx of [0.34, 0.46, 0.58])
      for (const fz of [0.2, 0.35, 0.5]) {
        const x = center.x + (fx * size.x) / 2,
          z = center.z + (fz * size.z) / 2;
        const h = topHit(x, z);
        if (!h || h.point.y < bounds.min.y + size.y * 0.5 || h.normal.y < 0.55)
          continue;
        const dist = Math.hypot(x - center.x, z - center.z);
        const score =
          h.normal.y * 1.6 +
          h.normal.z * 0.5 -
          dist * 0.35 -
          (showAnimal && dist < 0.4 ? (0.4 - dist) * 2.5 : 0);
        if (score > pawScore) {
          pawScore = score;
          pawHit = h;
        }
      }
    if (!pawHit)
      pawHit = topHit(center.x + size.x * 0.18, center.z + size.z * 0.12) ?? {
        point: new THREE.Vector3(center.x, bounds.max.y, center.z),
        normal: new THREE.Vector3(0, 1, 0),
      };
    const pawPoint = pawHit.point.clone().addScaledVector(pawHit.normal, 0.004);
    // Tapa (grabado superior): delante de la figura si la hay.
    const top =
      topHit(center.x, center.z + (showAnimal ? size.z * 0.24 : 0))?.point ??
      topHit(center.x, center.z)?.point ??
      new THREE.Vector3(center.x, bounds.max.y, center.z);
    // Caras a altura relativa al alto real, rayo por el centro de la cara.
    const faceY = (frac: number) => bounds.min.y + size.y * frac;
    const faceHit = (make: (y: number) => [Vec3, Vec3], fallback: Vec3) => {
      for (const frac of base === "luna" ? [0.46, 0.38, 0.54] : [0.42, 0.34, 0.5, 0.26]) {
        const [origin, direction] = make(faceY(frac));
        const hit = cast(origin, direction);
        if (hit) return hit;
      }
      return new THREE.Vector3(...fallback);
    };
    const front = faceHit(
      (y) => [
        [center.x, y, 5],
        [0, 0, -1],
      ],
      [center.x, faceY(0.42), bounds.max.z],
    );
    const back = faceHit(
      (y) => [
        [center.x, y, -5],
        [0, 0, 1],
      ],
      [center.x, faceY(0.42), bounds.min.z],
    );
    const side = faceHit(
      (y) => [
        [5, y, center.z],
        [-1, 0, 0],
      ],
      [bounds.max.x, faceY(0.42), center.z],
    );
    setSpots({
      figure: [
        base === "luna" ? center.x - size.x * 0.16 : center.x,
        figureY,
        base === "luna" ? center.z + size.z * 0.08 : center.z,
      ],
      paw: [pawPoint.x, pawPoint.y, pawPoint.z],
      pawNormal: [pawHit.normal.x, pawHit.normal.y, pawHit.normal.z],
      top: [top.x, top.y + 0.02, top.z],
      front: [front.x, front.y, front.z + 0.03],
      back: [back.x, back.y, back.z - 0.03],
      side: [side.x + 0.03, side.y, side.z],
      width: size.x,
      height: size.y,
    });
  }, [ref, base, showAnimal, moonFlipped, glbReady]);
  return spots;
}
/** Copies only solid meshes: troika text uses instanced quads that would corrupt STL/GLB files. */
function solidCopy(model: THREE.Object3D) {
  const group = new THREE.Group();
  group.name = model.name;
  model.updateWorldMatrix(true, true);
  model.traverse((object) => {
    if (
      object instanceof THREE.Mesh &&
      !(object.geometry instanceof THREE.InstancedBufferGeometry)
    ) {
      const mesh = new THREE.Mesh(object.geometry, object.material);
      mesh.applyMatrix4(object.matrixWorld);
      group.add(mesh);
    }
  });
  group.updateMatrixWorld(true);
  return group;
}
function ExportBridge() {
  const { scene, gl, camera } = useThree();
  useEffect(() => {
    const status = (message: string) =>
      window.dispatchEvent(
        new CustomEvent("nextli-export-status", { detail: message }),
      );
    const handler = async (event: Event) => {
      const kind = (event as CustomEvent<string>).detail;
      const model = scene.getObjectByName("NEXTLI_URN_MODEL");
      if (!model) {
        status("El modelo 3D todavía no está listo.");
        return;
      }
      model.updateMatrixWorld(true);
      try {
        if (kind === "png") {
          const size = 2048;
          const oldSize = gl.getSize(new THREE.Vector2());
          const oldRatio = gl.getPixelRatio();
          const perspective =
            camera instanceof THREE.PerspectiveCamera ? camera : null;
          const oldAspect = perspective?.aspect;
          const canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("No se pudo crear el lienzo PNG");
          /* Render to the visible framebuffer so tone mapping and sRGB match what the user sees. */
          try {
            gl.setPixelRatio(1);
            gl.setSize(size, size, false);
            if (perspective) {
              perspective.aspect = 1;
              perspective.updateProjectionMatrix();
            }
            gl.render(scene, camera);
            ctx.drawImage(gl.domElement, 0, 0, size, size);
          } finally {
            if (perspective && oldAspect !== undefined) {
              perspective.aspect = oldAspect;
              perspective.updateProjectionMatrix();
            }
            gl.setPixelRatio(oldRatio);
            gl.setSize(oldSize.x, oldSize.y, false);
            gl.render(scene, camera);
          }
          const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, "image/png"),
          );
          if (!blob) throw new Error("No fue posible generar el PNG HD");
          await deliverFile(blob, "NEXTLI-urna-2048.png");
          status("PNG HD de 2048 × 2048 listo.");
        } else if (kind === "stl") {
          const data = new STLExporter().parse(solidCopy(model));
          await deliverFile(
            new Blob([data], { type: "model/stl" }),
            "NEXTLI-urna.stl",
          );
          status(
            "STL listo (sin texto de grabado). Verifica escala, espesores y malla antes de fabricar.",
          );
        } else if (kind === "glb") {
          const data = await new Promise<ArrayBuffer>((resolve, reject) =>
            new GLTFExporter().parse(
              solidCopy(model),
              (result) => {
                if (result instanceof ArrayBuffer) resolve(result);
                else reject(new Error("El exportador no generó GLB binario."));
              },
              reject,
              { binary: true },
            ),
          );
          await deliverFile(
            new Blob([data], { type: "model/gltf-binary" }),
            "NEXTLI-urna.glb",
          );
          status("GLB listo (sin texto de grabado).");
        }
      } catch (error) {
        status(
          "Error al exportar: " +
            (error instanceof Error ? error.message : "intenta de nuevo"),
        );
      }
    };
    window.addEventListener("nextli-export-model", handler);
    return () => window.removeEventListener("nextli-export-model", handler);
  }, [scene, gl, camera]);
  return null;
}
/** Entorno de estudio profesional (lib/chrome.ts): RoomEnvironment + paneles emisivos verticales (tiras cálida/fría + caja de luz superior) generados con PMREM en local — sin HDR descargado, la APK sigue 100% offline. Las tiras dibujan las líneas de brillo verticales del cromo pulido. */
function StudioLights() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const env = createStudioEnvironment(gl);
    scene.environment = env.texture;
    scene.environmentIntensity = 1;
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [gl, scene]);
  return null;
}
/** Mide el % de píxeles quemados del lienzo (los 3 canales > 250) y avisa al revisor. Lee el framebuffer en la misma tarea que el render, así funciona con preserveDrawingBuffer:false. Si la medida falla, no se avisa de nada. */
function BurnCheck({
  watch,
  onBurn,
}: {
  watch: string;
  onBurn?: (pct: number, mean: number) => void;
}) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let alive = true;
    const id = setTimeout(() => {
      try {
        gl.render(scene, camera);
        const fw = gl.domElement.width,
          fh = gl.domElement.height;
        const w = Math.floor(fw / 2),
          h = Math.floor(fh / 2);
        const px = new Uint8Array(w * h * 4);
        const ctx2 = gl.getContext();
        ctx2.readPixels(
          Math.floor(fw / 4),
          Math.floor(fh / 4),
          w,
          h,
          ctx2.RGBA,
          ctx2.UNSIGNED_BYTE,
          px,
        );
        let burned = 0,
          total = 0,
          sum = 0;
        for (let i = 0; i < px.length; i += 32) {
          const r = px[i],
            g = px[i + 1],
            b = px[i + 2];
          sum += 0.2126 * r + 0.7152 * g + 0.0722 * b;
          total++;
          if (r > 250 && g > 250 && b > 250) burned++;
        }
        if (alive && total > 0) onBurn?.((burned / total) * 100, sum / total);
      } catch {
        /* sin medida: no se avisa */
      }
    }, 400);
    return () => {
      alive = false;
      clearTimeout(id);
    };
  }, [gl, scene, camera, watch, onBurn]);
  return null;
}
function CameraRig({
  view,
  shot,
  onCameraDistance,
}: {
  view: { name: string; n: number };
  shot: Shot & { n: number };
  onCameraDistance?: (d: number) => void;
}) {
  const camera = useThree((s) => s.camera);
  const scene = useThree((s) => s.scene);
  const size = useThree((s) => s.size);
  useEffect(() => {
    if (size.width < size.height) camera.position.set(0, 3.5, 8.3);
  }, [size, camera]);
  const controls = useThree((s) => s.controls) as unknown as {
    target: { set: (x: number, y: number, z: number) => void };
    update: () => void;
  } | null;
  const lastDist = useRef(0);
  useEffect(() => {
    if (!controls) return;
    if (shot.n > 0) {
      const model = scene.getObjectByName("NEXTLI_URN_MODEL");
      const box = model
        ? new THREE.Box3().setFromObject(model)
        : new THREE.Box3(
            new THREE.Vector3(-1.3, -0.7, -0.75),
            new THREE.Vector3(1.3, 0.9, 0.75),
          );
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const c = computeShot(center, size, shot);
      camera.position.set(c.position[0], c.position[1], c.position[2]);
      controls.target.set(c.target[0], c.target[1], c.target[2]);
      controls.update();
      if (onCameraDistance && Math.abs(c.distance - lastDist.current) > 0.05) {
        lastDist.current = c.distance;
        onCameraDistance(c.distance);
      }
      return;
    }
    if (!view.n) return;
    if (view.name === "acercar" || view.name === "alejar") {
      const target = controls.target as unknown as THREE.Vector3;
      const dir = camera.position.clone().sub(target);
      const len = Math.max(
        2.2,
        Math.min(8, dir.length() * (view.name === "acercar" ? 0.82 : 1.22)),
      );
      camera.position.copy(
        target.clone().add(dir.normalize().multiplyScalar(len)),
      );
      controls.update();
      return;
    }
    if (view.name === "superior") camera.position.set(0, 6.5, 0.01);
    else if (view.name === "frontal") camera.position.set(0, 1.4, 5.4);
    else if (view.name === "lateral") camera.position.set(5.4, 1.4, 0);
    else if (view.name === "trasera") camera.position.set(0, 1.4, -5.4);
    controls.target.set(0, 0.5, 0);
    controls.update();
  }, [view, shot, camera, controls, scene, onCameraDistance]);
  return null;
}
function Scene(
  props: Parameters<typeof Urn>[0] & {
    view: { name: string; n: number };
    shot: Shot & { n: number };
    dragMode: string;
    onCameraDistance?: (d: number) => void;
    onBurn?: (pct: number, mean: number) => void;
  },
) {
  const { view, shot, dragMode, onCameraDistance, onBurn, ...urnProps } = props;
  return (
    <Canvas
      shadows
      frameloop="demand"
      dpr={[1, 1.6]}
      camera={{ position: [0, 2.95, 5.9], fov: 38 }}
      gl={{
        preserveDrawingBuffer: false,
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 0.9,
      }}
    >
      <color attach="background" args={["#141b26"]} />
      <ambientLight intensity={0.25} />
      <directionalLight
        position={[4, 6, 5]}
        intensity={1.15}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[-4, 3, 2]} intensity={0.45} />
      <directionalLight position={[0, 4, -5]} intensity={0.4} />
      <directionalLight
        position={[-5, 4, -5]}
        intensity={0.85}
        color="#ffb46b"
      />
      <directionalLight position={[5, 3, -5]} intensity={1.4} color="#7fc4ff" />
      <StudioLights />
      <BurnCheck watch={urnProps.finishId} onBurn={onBurn} />
      <CameraRig view={view} shot={shot} onCameraDistance={onCameraDistance} />
      <Urn {...urnProps} />
      <ExportBridge />
      <mesh
        position={[0, -0.71, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial
          color="#101722"
          roughness={1}
          metalness={0}
          envMapIntensity={0.12}
        />
      </mesh>
      <mesh position={[0, -0.705, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.35, 2.39, 64]} />
        <meshBasicMaterial color="#2dd4ee" transparent opacity={0.16} />
      </mesh>
      <ContactShadows
        position={[0, -0.7, 0]}
        opacity={0.85}
        scale={6}
        blur={1.6}
        far={2.5}
      />
      <OrbitControls
        makeDefault
        target={[0, 0.3, 0]}
        enableRotate={dragMode === "camara"}
        enablePan={dragMode === "camara"}
        enableZoom={false}
        minDistance={2}
        maxDistance={8}
        maxPolarAngle={1.48}
      />
    </Canvas>
  );
}
export default function Studio() {
  const [base, setBase] = useState<Base>("luna"),
    [finish, setFinish] = useState(0),
    [animal, setAnimal] = useState(1),
    [mode, setMode] = useState("both"),
    [name, setName] = useState("Luna"),
    [dates, setDates] = useState("2018 – 2026"),
    [angle, setAngle] = useState(338),
    [status, setStatus] = useState(""),
    [photo, setPhoto] = useState(""),
    [pawStyle, setPawStyle] = useState(0),
    [relief, setRelief] = useState("sunken"),
    [engravingZone, setEngravingZone] = useState("frontal"),
    [dedication, setDedication] = useState(""),
    [figureFinish, setFigureFinish] = useState(0),
    [finishTarget, setFinishTarget] = useState("all"),
    [fur, setFur] = useState(1),
    [menuOpen, setMenuOpen] = useState(false),
    [animalAngle, setAnimalAngle] = useState(0),
    [moonFlipped, setMoonFlipped] = useState(false),
    [pawZone, setPawZone] = useState("tapa"),
    [pawDX, setPawDX] = useState(0),
    [pawDY, setPawDY] = useState(0),
    [engDX, setEngDX] = useState(0),
    [engDY, setEngDY] = useState(0),
    [cameraView, setCameraView] = useState({ name: "", n: 0 }),
    [pose, setPose] = useState("sentado"),
    [showIntro, setShowIntro] = useState(true);
  const [paso, setPaso] = useState(1);
  const [animalElegido, setAnimalElegido] = useState(false);
  const [shot, setShot] = useState<Shot>({
    type: "entero",
    angle: "frente",
    height: "normal",
  });
  const [figureChrome, setFigureChrome] = useState(true);
  const [dragMode, setDragMode] = useState("urna");
  const [animalTilt, setAnimalTilt] = useState(0);
  const dragRef = useRef<{ x: number; y: number } | null>(null);
  const giroObjetivo = useRef({ urna: 338, figura: 0, inclinacion: 0 });
  const giroActual = useRef({ urna: 338, figura: 0, inclinacion: 0 });
  const giroRaf = useRef(0);
  const giroTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fijarGiro = (v: { urna: number; figura: number; inclinacion: number }) => {
    giroObjetivo.current = { ...v };
    giroActual.current = { ...v };
    cancelAnimationFrame(giroRaf.current);
    if (giroTimer.current) clearTimeout(giroTimer.current);
    setAngle(v.urna);
    setAnimalAngle(v.figura);
    setAnimalTilt(v.inclinacion);
  };
  const suavizarGiro = () => {
    cancelAnimationFrame(giroRaf.current);
    if (giroTimer.current) clearTimeout(giroTimer.current);
    const desde = { ...giroActual.current };
    const hasta = { ...giroObjetivo.current };
    const mayor = Math.max(
      Math.abs(hasta.urna - desde.urna),
      Math.abs(hasta.figura - desde.figura),
      Math.abs(hasta.inclinacion - desde.inclinacion),
    );
    const duracion = Math.min(450, Math.max(160, mayor * 8));
    const inicio = performance.now();
    let terminado = false;
    const aplicar = (v: typeof hasta) => {
      giroActual.current = { ...v };
      setAngle(Math.round(v.urna * 100) / 100);
      setAnimalAngle(Math.round(v.figura * 100) / 100);
      setAnimalTilt(Math.round(v.inclinacion * 100) / 100);
    };
    const terminar = () => {
      if (terminado) return;
      terminado = true;
      cancelAnimationFrame(giroRaf.current);
      aplicar(hasta); // llegada exacta aunque rAF se pause en móvil
    };
    const pasoSuave = (ahora: number) => {
      const progreso = Math.min(1, (ahora - inicio) / duracion);
      const suave = 1 - Math.pow(1 - progreso, 3);
      aplicar({
        urna: desde.urna + (hasta.urna - desde.urna) * suave,
        figura: desde.figura + (hasta.figura - desde.figura) * suave,
        inclinacion:
          desde.inclinacion + (hasta.inclinacion - desde.inclinacion) * suave,
      });
      if (progreso < 1) giroRaf.current = requestAnimationFrame(pasoSuave);
      else terminar();
    };
    giroRaf.current = requestAnimationFrame(pasoSuave);
    giroTimer.current = setTimeout(terminar, duracion + 80);
  };
  // Giro por modo con objetivo entero exacto: +45 siempre suma 45.
  const girar = (clave: "urna" | "figura", delta: number) => {
    const base = Math.round(giroObjetivo.current[clave]);
    giroObjetivo.current[clave] = ((base + delta) % 360 + 360) % 360;
    // Si el tween cruza 360, partir del equivalente para no girar al revés.
    if (Math.abs(giroObjetivo.current[clave] - giroActual.current[clave]) > 180) {
      giroActual.current[clave] += giroObjetivo.current[clave] > giroActual.current[clave] ? -360 : 360;
    }
    suavizarGiro();
  };
  useEffect(() => () => { cancelAnimationFrame(giroRaf.current); if (giroTimer.current) clearTimeout(giroTimer.current); }, []);
  // Atrás del teléfono: pila de pasos 1→2→3.
  useEffect(() => {
    const alVolver = (e: PopStateEvent) => {
      const p = (e.state as { paso?: number } | null)?.paso;
      if (p === 1 || p === 2 || p === 3) setPaso(p);
    };
    window.addEventListener("popstate", alVolver);
    return () => window.removeEventListener("popstate", alVolver);
  }, []);
  const irAPaso = (p: number) => {
    if (p !== paso) window.history.pushState({ paso: p }, "");
    setPaso(p);
  };
  const [shotN, setShotN] = useState(0);
  const [warnings, setWarnings] = useState<RevisorWarning[]>([]);
  const applyShot = (p: Partial<Shot>) => {
    setShot((s) => ({ ...s, ...p }));
    setShotN((n) => n + 1);
  };
  const handleReview = (w: RevisorWarning[]) =>
    setWarnings((prev) => [
      ...prev.filter((x) => !x.code.startsWith("camara-")),
      ...w,
    ]);
  const handleCameraDistance = (d: number) =>
    setWarnings((prev) => [
      ...prev.filter((x) => !x.code.startsWith("camara-")),
      ...checkRevisor({
        showAnimal: false,
        showPaw: false,
        showEngraving: false,
        figureSupported: null,
        figureGap: null,
        pawSupported: null,
        pawGap: null,
        atEdge: false,
        engravingWidth: null,
        engravingZoneWidth: 1.1,
        animalOverEngraving: false,
        cameraDistance: d,
      }),
    ]);
  const handleBurn = (pct: number, mean: number) =>
    setWarnings((prev) => [
      ...prev.filter((x) => x.code !== "imagen-quemada"),
      ...checkRevisor({
        showAnimal: false,
        showPaw: false,
        showEngraving: false,
        figureSupported: null,
        figureGap: null,
        pawSupported: null,
        pawGap: null,
        atEdge: false,
        engravingWidth: null,
        engravingZoneWidth: 1.1,
        animalOverEngraving: false,
        cameraDistance: null,
        burnedPercent: pct,
        meanBrightness: mean,
      }),
    ]);
  const wrap = useRef<HTMLDivElement>(null);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const f = finishes[finish];
  useEffect(() => {
    if (!isNativeApp() && "serviceWorker" in navigator)
      navigator.serviceWorker
        .register("/sw.js", { updateViaCache: "none" })
        .then((reg) => reg.update())
        .catch(() => {});
    const exportStatus = (event: Event) =>
      setStatus(String((event as CustomEvent).detail || ""));
    window.addEventListener("nextli-export-status", exportStatus);
    const before = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const installed = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
      setStatus("NEXTLI quedó instalada en tu dispositivo.");
    };
    window.addEventListener("beforeinstallprompt", before);
    window.addEventListener("appinstalled", installed);
    return () => {
      window.removeEventListener("beforeinstallprompt", before);
      window.removeEventListener("appinstalled", installed);
      window.removeEventListener("nextli-export-status", exportStatus);
    };
  }, []);
  const installApp = async () => {
    if (isInstalled) {
      setStatus("La aplicación ya está instalada.");
      return;
    }
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      setStatus(
        choice?.outcome === "accepted"
          ? "Instalación aceptada."
          : "Puedes instalarla más tarde desde el menú del navegador.",
      );
      setInstallPrompt(null);
      return;
    }
    const ua = navigator.userAgent;
    const isIOS = /iPad|iPhone|iPod/.test(ua);
    setStatus(
      isIOS
        ? "En Safari: toca Compartir y elige “Agregar a pantalla de inicio”. En Android, abre el menú ⋮ y elige “Instalar aplicación” o “Añadir a pantalla de inicio”."
        : "Si no aparece el aviso automático, abre el menú ⋮ del navegador y selecciona “Instalar aplicación” o “Añadir a pantalla de inicio”.",
    );
  };
  const saveProject = async () => {
    setStatus("Respaldando diseño…");
    const result = await saveDesign("Diseño " + (name || "NEXTLI"), {
      base,
      finish: f[0],
      figureFinish: finishes[figureFinish][0],
      finishTarget,
      animal: animals[animal],
      mode,
      name,
      dates,
      angle,
      urnAngle: angle,
      animalAngle,
      moonFlipped,
      pawZone,
      pawDX,
      pawDY,
      engDX,
      engDY,
      pawStyle,
      relief,
      engravingZone,
      dedication,
      pose,
      animalTilt,
      shotType: shot.type,
      shotAngle: shot.angle,
      shotHeight: shot.height,
      pawVariant: pawVariant(pawStyle).id,
      figureChrome,
    });
    setStatus(result.message);
  };
  const resetDesign = () => {
    setBase("luna");
    setFinish(0);
    setAnimal(1);
    setMode("both");
    setName("Luna");
    setDates("2018 – 2026");
    setDedication("");
    fijarGiro({ urna: 338, figura: 0, inclinacion: 0 });
    setMoonFlipped(false);
    setPawZone("tapa");
    setPawDX(0);
    setPawDY(0);
    setEngDX(0);
    setEngDY(0);
    setFur(1);
    setFigureFinish(0);
    setFinishTarget("all");
    setFigureChrome(true);
    setPose("sentado");
    setShot({ type: "entero", angle: "frente", height: "normal" });
    setShotN(0);
    setWarnings([]);
    setPaso(1);
    setAnimalElegido(false);
    setStatus("Diseño reiniciado a la urna Luna.");
  };
  const png = () => {
    setStatus("Generando imagen HD de 2048 × 2048…");
    window.dispatchEvent(
      new CustomEvent("nextli-export-model", { detail: "png" }),
    );
  };
  return (
    <main className="app">
      {showIntro && (
        <div
          className="intro"
          role="dialog"
          aria-label="Bienvenida a NEXTLI Urnas 3D"
        >
          <div className="intro-card">
            <h1>Personaliza la urna de tu mejor amigo</h1>
            <p>
              Una urna conmemorativa para tu mascota, diseñada por ti en 3D.
            </p>
            <ol>
              <li>
                <strong>1 · Elige</strong> la base, la especie y el pelaje.
              </li>
              <li>
                <strong>2 · Personaliza</strong> el nombre, las fechas, la
                huella y el grabado.
              </li>
              <li>
                <strong>3 · Guarda</strong> el PNG o respalda el diseño en la
                nube.
              </li>
            </ol>
            <button
              className="primary"
              onClick={() => {
                try {
                  localStorage.setItem("nextli-intro-visto", "1");
                } catch {}
                setShowIntro(false);
              }}
            >
              Empezar a diseñar
            </button>
            <button
              className="btn"
              onClick={() => {
                try {
                  localStorage.setItem("nextli-intro-visto", "1");
                } catch {}
                setShowIntro(false);
              }}
            >
              Ver el estudio directamente
            </button>
            <small className="note">
              Funciona sin internet una vez instalada. Los precios y tamaños se
              confirman con NEXTLI.
            </small>
          </div>
        </div>
      )}
      <header className="bar">
        <button
          className="btn"
          aria-label="Menú"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          <Menu size={18} />
        </button>
        <div className="brand">PERSONALIZADOR DE URNAS 3D</div>
        <div className="actions">
          <button className="btn" onClick={installApp}>
            <Smartphone size={16} />
            <span>{isInstalled ? "App instalada" : "Instalar app"}</span>
          </button>
          <button className="btn" onClick={png} aria-label="Descargar PNG">
            <Download size={16} />
          </button>
        </div>
      </header>
      {menuOpen && (
        <div
          role="dialog"
          aria-label="Ayuda y opciones"
          style={{
            position: "absolute",
            top: 64,
            left: 12,
            zIndex: 10,
            maxWidth: 340,
            background: "#131722",
            border: "1px solid #334155",
            borderRadius: 12,
            padding: 16,
            lineHeight: 1.55,
            fontSize: 13,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <strong>Ayuda · NEXTLI Urnas 3D</strong>
            <button
              className="btn"
              aria-label="Cerrar menú"
              onClick={() => setMenuOpen(false)}
            >
              ✕
            </button>
          </div>
          <p style={{ color: "#aab6c5" }}>
            1 · Escoge primero tu urna limpia. 2 · Añade el nombre, las
            fechas y una dedicatoria. 3 · Guarda el PNG o respalda el diseño en
            la nube.
          </p>
          <p style={{ color: "#aab6c5" }}>
            Tus diseños se respaldan con «Respaldar en la nube». STL y GLB no
            incluyen el texto del grabado y deben validarse antes de fabricar.
          </p>
          <button
            className="btn"
            onClick={() => {
              setMenuOpen(false);
              setShowIntro(true);
            }}
          >
            Cómo funciona
          </button>
          <button
            className="btn"
            onClick={() => {
              setMenuOpen(false);
              installApp();
            }}
          >
            <Smartphone size={16} /> Instalar app
          </button>
          <p style={{ color: "#aab6c5" }}>
            <strong>Mis diseños:</strong> usa «Respaldar en la nube» para
            guardar el diseño actual. <strong>Contacto:</strong> el número de
            WhatsApp de NEXTLI está pendiente de confirmar; no se muestra ningún
            número inventado.
          </p>
          <button
            className="btn"
            onClick={() => {
              setMenuOpen(false);
              resetDesign();
            }}
          >
            <RotateCcw size={16} /> Reiniciar diseño
          </button>
        </div>
      )}
      <div className={"layout paso paso-" + paso}>
        <section className="preview">
          <div className="previewhead">
            <span>
              <strong>VISTA PREVIA DE TU URNA</strong>
            </span>
            <span>360° · táctil</span>
          </div>
          <nav className="pasos" aria-label="Pasos del diseño">
            <button type="button" className={"paso-btn " + (paso === 1 ? "activo" : "")} aria-current={paso === 1 ? "step" : undefined} onClick={() => irAPaso(1)}>1 · Escoger urna</button>
            <button type="button" className={"paso-btn " + (paso === 2 ? "activo" : "")} aria-current={paso === 2 ? "step" : undefined} onClick={() => irAPaso(2)}>2 · Escoger animal</button>
            <button type="button" className={"paso-btn " + (paso === 3 ? "activo" : "")} aria-current={paso === 3 ? "step" : undefined} disabled={!animalElegido} title={animalElegido ? "Personalizar" : "Primero escoge un animal"} onClick={() => irAPaso(3)}>3 · Personalizar</button>
            <span className="paso-ayuda">{paso === 1 ? "Toca una urna para avanzar →" : paso === 2 ? "Toca un animal para avanzar →" : "Ajusta huella, grabado y giro"}</span>
            {paso > 1 && (
              <button type="button" className="btn" onClick={() => irAPaso(1)}>
                ← Volver a urnas
              </button>
            )}
            {paso === 3 && (
              <>
                <button type="button" className="btn" onClick={() => irAPaso(2)}>
                  Cambiar animal
                </button>
              </>
            )}
          </nav>
          <div
            className="scene"
            data-pose={pose}
            data-angle={Math.round(angle)} data-figura-angle={Math.round(animalAngle)}
            ref={wrap}
            onPointerDown={(e) => {
              if (dragMode !== "camara") {
                dragRef.current = { x: e.clientX, y: e.clientY };
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              }
            }}
            onPointerMove={(e) => {
              const d = dragRef.current;
              if (!d || dragMode === "camara") return;
              const dx = e.clientX - d.x,
                dy = e.clientY - d.y;
              dragRef.current = { x: e.clientX, y: e.clientY };
              if (dragMode === "urna") giroObjetivo.current.urna += dx * 0.45;
              else {
                giroObjetivo.current.figura += dx * 0.45;
                giroObjetivo.current.inclinacion = Math.max(
                  -25,
                  Math.min(25, giroObjetivo.current.inclinacion + dy * 0.18),
                );
              }
              suavizarGiro();
            }}
            onPointerUp={() => {
              dragRef.current = null;
            }}
            onPointerCancel={() => {
              dragRef.current = null;
            }}
          >
            <div
              className="dragmode"
              onPointerDown={(e) => e.stopPropagation()}
            >
              {[
                ["urna", "Girar urna"],
                ["figura", "Girar figura"],
                ["camara", "Cámara"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={dragMode === id}
                  data-drag-mode={id}
                  className={"btn " + (dragMode === id ? "active" : "")}
                  onClick={() => setDragMode(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <Scene
              base={base}
              color={f[2]}
              metal={f[3]}
              rough={f[4]}
              animal={animals[animal]}
              showAnimal={animalElegido && (mode === "both" || mode === "animal")}
              showPaw={paso === 3 && (mode === "both" || mode === "paw")}
              showEngraving={paso === 3 && mode !== "urn"}
              furTabby={furColors[fur][0] === "atigrado"}
              name={name}
              dates={dates}
              angle={angle}
              pawStyle={pawStyle}
              relief={relief}
              engravingZone={engravingZone}
              dedication={dedication}
              animalColor={
                figureChrome ? MIRROR_CHROME.color : furColors[fur][2]
              }
              animalMetal={figureChrome ? 1 : 0}
              animalRough={figureChrome ? MIRROR_CHROME.roughness : 0.9}
              animalChrome={figureChrome}
              animalAngle={animalAngle}
              animalTilt={animalTilt}
              dragMode={dragMode}
              moonFlipped={moonFlipped}
              finishId={f[0]}
              pose={pose}
              furDark={
                figureChrome
                  ? "#3a3f45"
                  : "#" +
                    new THREE.Color(furColors[fur][2])
                      .multiplyScalar(0.6)
                      .getHexString()
              }
              pawZone={pawZone}
              pawDX={pawDX}
              pawDY={pawDY}
              engDX={engDX}
              engDY={engDY}
              view={cameraView}
              shot={{ ...shot, n: shotN }}
              onReview={handleReview}
              onCameraDistance={handleCameraDistance}
              onBurn={handleBurn}
            />
            {status && (
              <div className="toast" aria-hidden="true">
                {status}
              </div>
            )}
            {base === "luna" && (
              <div className="hint" style={{ bottom: 32 }}>
                Urna Luna ·{" "}
                {moonFlipped
                  ? "Arco (convexa hacia arriba, cuernos hacia abajo)"
                  : "acostada · tapa plana, como tu foto"}
              </div>
            )}
            <div className="hint">
              {dragMode === "urna"
                ? "Arrastra la urna para girarla"
                : dragMode === "figura"
                  ? "Arrastra la figura para girarla e inclinarla"
                  : "Arrastra para mover la cámara"}{" "}
              · usa + / − para zoom
            </div>
            {paso === 3 && animalElegido && (
              <div
                className="posebar"
                role="group"
                aria-label="Pose de la figura"
                onPointerDown={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  aria-pressed={pose === "sentado"}
                  className={"btn " + (pose === "sentado" ? "active" : "")}
                  onClick={() => setPose("sentado")}
                >
                  {pose === "sentado" ? "✓ " : ""}Sentado
                </button>
                <button
                  type="button"
                  aria-pressed={pose === "acostado"}
                  className={"btn " + (pose === "acostado" ? "active" : "")}
                  onClick={() => setPose("acostado")}
                >
                  {pose === "acostado" ? "✓ " : ""}Acostado
                </button>
              </div>
            )}
            <div className="turn" onPointerDown={(e) => e.stopPropagation()}>
              <button
                type="button"
                data-giro="-45"
                aria-label={dragMode === "figura" ? "Girar figura −45 grados" : "Girar urna −45 grados"}
                onClick={() => girar(dragMode === "figura" ? "figura" : "urna", -45)}
              >
                <RotateCcw size={14} /> −45°
              </button>
              <button
                type="button"
                data-giro="+45"
                aria-label={dragMode === "figura" ? "Girar figura +45 grados" : "Girar urna +45 grados"}
                onClick={() => girar(dragMode === "figura" ? "figura" : "urna", 45)}
              >
                <RotateCw size={14} /> +45°
              </button>
              <button
                type="button"
                aria-label="Acercar"
                onClick={() =>
                  setCameraView({ name: "acercar", n: cameraView.n + 1 })
                }
              >
                +
              </button>
              <button
                type="button"
                aria-label="Alejar"
                onClick={() =>
                  setCameraView({ name: "alejar", n: cameraView.n + 1 })
                }
              >
                −
              </button>
            </div>
          </div>
          {warnings.length > 0 && (
            <div
              role="status"
              style={{
                margin: "8px 12px 0",
                padding: "10px 12px",
                borderRadius: 10,
                background: "#2a2113",
                border: "1px solid #8a6d1f",
                color: "#f5d98a",
                fontSize: 13,
                lineHeight: 1.5,
              }}
            >
              <strong style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <TriangleAlert size={14} /> Revisión automática
              </strong>
              <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
                {warnings.map((w) => (
                  <li key={w.code}>{w.message}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
        <aside className="panel">
          <section className="section">
            <div className="heading">
              <h2>01 · DISEÑO DE URNA</h2>
              <small>21 modelos</small>
            </div>
            <div className="grid">
              {bases.map(([id, label, glyph]) => (
                <button
                  key={id}
                  className={"choice " + (base === id ? "active" : "")}
                  aria-label={"Base: " + label}
                  onClick={() => {
                    setBase(id);
                    fijarGiro({
                      ...giroActual.current,
                      urna: id === "luna" ? 338 : 0,
                    });
                    irAPaso(2);
                    if (id === "corazon-talavera-pewter") setFinish(6);
                  }}
                >
                  <span className="art" aria-hidden="true">
                    {glyph}
                  </span>
                  {label}
                </button>
              ))}
            </div>
          </section>
          <section className="section">
            <div className="heading">
              <h2>02 · SELECCIONAR ESPECIE</h2>
              <small>25 especies</small>
            </div>
            <div className="grid species">
              {animals.map((s, i) => (
                <button
                  key={s}
                  className={"choice " + (animalElegido && animal === i ? "active" : "")}
                  aria-label={"Especie: " + s}
                  onClick={() => {
                    setAnimal(i);
                    setAnimalElegido(true);
                    irAPaso(3);
                  }}
                >
                  <span className="animal" aria-hidden="true">
                    {emojis[i]}
                  </span>
                  {s}
                </button>
              ))}
            </div>
            <label className="upload">
              <Upload size={14} style={{ display: "inline" }} /> Subir foto de
              mi mascota
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    if (photo) URL.revokeObjectURL(photo);
                    setPhoto(URL.createObjectURL(file));
                    e.target.value = "";
                    setStatus(
                      "Foto cargada como referencia; falta el servicio de reconstrucción de malla 3D.",
                    );
                  }
                }}
              />
            </label>
            {photo && (
              <div className="photo-preview">
                <img src={photo} alt="Foto de referencia de la mascota" />
                <button
                  className="btn"
                  onClick={() => {
                    URL.revokeObjectURL(photo);
                    setPhoto("");
                  }}
                >
                  Quitar foto
                </button>
                <small className="note">
                  Foto de referencia; la conversión automática a escultura 3D
                  aún no está conectada.
                </small>
              </div>
            )}
            <div className="field">
              <label>Pelaje de la figura</label>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(6,minmax(0,1fr))",
                  gap: 5,
                }}
              >
                {furColors.map((x, i) => (
                  <button
                    key={x[0]}
                    className={"finish " + (fur === i ? "active" : "")}
                    onClick={() => setFur(i)}
                  >
                    <span className="swatch" style={{ background: x[2] }} />
                    {x[1]}
                  </button>
                ))}
              </div>
              <small className="note">
                Color de pelo mate, independiente del acabado metálico de la
                urna.
                {furColors[fur][0] === "atigrado"
                  ? " Atigrado: rayas reales dibujadas sobre el color base."
                  : ""}
              </small>
            </div>
            <div className="field">
              <label>Acabado de la figura</label>
              <div className="seg">
                <button
                  className={"btn " + (figureChrome ? "active" : "")}
                  onClick={() => setFigureChrome(true)}
                >
                  Cromado espejo
                </button>
                <button
                  className={"btn " + (!figureChrome ? "active" : "")}
                  onClick={() => setFigureChrome(false)}
                >
                  Pelaje mate
                </button>
              </div>
              <small className="note">
                {figureChrome
                  ? "La figura lleva el mismo cromo espejo extra que la urna; ojos, nariz y hocico siguen oscuros para que se lean."
                  : "Pelaje mate con el color elegido arriba; el atigrado lleva rayas reales."}
              </small>
            </div>
            <div className="field">
              <label>Pose de la figura</label>
              <div className="seg">
                <button
                  className={"btn " + (pose === "sentado" ? "active" : "")}
                  onClick={() => setPose("sentado")}
                >
                  Sentado
                </button>
                <button
                  className={"btn " + (pose === "acostado" ? "active" : "")}
                  onClick={() => setPose("acostado")}
                >
                  Acostado
                </button>
              </div>
              <small className="note">
                Acostado: la figura se recuesta sobre la urna; en modelos 3D reales es una inclinación del modelo sentado, no una escultura acostada nueva.
              </small>
            </div>
          </section>
          <section className="section">
            <div className="heading">
              <h2>03 · Huellas y composición</h2>
              <small>Negro mate</small>
            </div>
            <div className="seg">
              {[
                ["both", "Animal + huella"],
                ["animal", "Solo animal"],
                ["paw", "Solo huella"],
                ["urn", "Solo urna"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  className={"btn " + (mode === id ? "active" : "")}
                  onClick={() => setMode(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="paws" style={{ marginTop: 10 }}>
              {PAW_VARIANTS.map((v, i) => (
                <button
                  key={v.id}
                  onClick={() => setPawStyle(i)}
                  className={"paw " + (pawStyle === i ? "active" : "")}
                  aria-label={"Huella " + v.label}
                  title={v.label}
                >
                  <PawPrint size={20} fill="#050608" />
                </button>
              ))}
            </div>
            <small className="note">
              8 formas reales: {PAW_VARIANTS.map((v) => v.label).join(" · ")}.
              La activa: {PAW_VARIANTS[pawStyle]?.label}.
            </small>
            <div className="seg" style={{ marginTop: 9 }}>
              <button
                className={"btn " + (relief === "sunken" ? "active" : "")}
                onClick={() => setRelief("sunken")}
              >
                Hundida
              </button>
              <button
                className={"btn " + (relief === "raised" ? "active" : "")}
                onClick={() => setRelief("raised")}
              >
                Sobresaliente
              </button>
            </div>
            <div className="field">
              <label>Posición de la huella</label>
              <div className="seg">
                {[
                  ["tapa", "En tapa"],
                  ["frontal", "En frontal"],
                  ["trasera", "En trasera"],
                  ["lateral", "En lateral"],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    className={"btn " + (pawZone === id ? "active" : "")}
                    onClick={() => setPawZone(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <small className="note">
                La huella se apoya sobre la superficie real de la zona elegida;
                si esa zona no tiene superficie en la base, se usa la más
                cercana y nunca queda flotando.
              </small>
            </div>
            <div className="field">
              <label>Desplazar huella · horizontal {pawDX.toFixed(2)}</label>
              <input
                type="range"
                min={-0.2}
                max={0.2}
                step={0.01}
                value={pawDX}
                onChange={(e) => setPawDX(Number(e.target.value))}
                aria-label="Desplazar huella en horizontal"
              />
            </div>
            <div className="field">
              <label>Desplazar huella · vertical {pawDY.toFixed(2)}</label>
              <input
                type="range"
                min={-0.2}
                max={0.2}
                step={0.01}
                value={pawDY}
                onChange={(e) => setPawDY(Number(e.target.value))}
                aria-label="Desplazar huella en vertical"
              />
            </div>
          </section>
          <section className="section">
            <div className="heading">
              <h2>04 · Acabado PBR</h2>
              <small>7 acabados</small>
            </div>
            <div className="seg" style={{ marginBottom: 9 }}>
              {[
                ["all", "Toda la pieza"],
                ["base", "Solo base"],
                ["figure", "Solo figura"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  className={"btn " + (finishTarget === id ? "active" : "")}
                  onClick={() => setFinishTarget(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="finishes">
              {finishes.map((x, i) => (
                <button
                  key={x[0]}
                  className={"finish " + (finish === i ? "active" : "")}
                  onClick={() => {
                    if (finishTarget !== "figure") setFinish(i);
                    if (finishTarget !== "base") setFigureFinish(i);
                    if (finishTarget === "figure")
                      setStatus(
                        "El acabado de la figura se elige en «Acabado de la figura» (sección 02): Cromado espejo o Pelaje mate.",
                      );
                  }}
                >
                  <span className="swatch" style={{ background: x[2] }} />
                  {x[1]}
                </button>
              ))}
            </div>
          </section>
          <section className="section">
            <div className="heading">
              <h2>05 · Grabado personalizado</h2>
              <small>Vista previa</small>
            </div>
            <div className="field">
              <label>Nombre de mascota</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={28}
              />
            </div>
            <div className="field">
              <label>Fechas</label>
              <input
                value={dates}
                onChange={(e) => setDates(e.target.value)}
                maxLength={38}
              />
            </div>
            <div className="field">
              <label>Dedicatoria adicional</label>
              <input
                value={dedication}
                onChange={(e) => setDedication(e.target.value)}
                maxLength={70}
                placeholder="Siempre estarás en nuestro corazón"
              />
            </div>
            <div className="field">
              <label>Ubicación del grabado</label>
              <div className="seg">
                {[
                  ["frontal", "Frontal"],
                  ["tapa", "Tapa superior"],
                  ["trasera", "Trasera"],
                  ["lateral", "Lateral derecho"],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    className={"btn " + (engravingZone === id ? "active" : "")}
                    onClick={() => setEngravingZone(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="field">
              <label>Desplazar grabado · horizontal {engDX.toFixed(2)}</label>
              <input
                type="range"
                min={-0.2}
                max={0.2}
                step={0.01}
                value={engDX}
                onChange={(e) => setEngDX(Number(e.target.value))}
                aria-label="Desplazar grabado en horizontal"
              />
            </div>
            <div className="field">
              <label>Desplazar grabado · vertical {engDY.toFixed(2)}</label>
              <input
                type="range"
                min={-0.2}
                max={0.2}
                step={0.01}
                value={engDY}
                onChange={(e) => setEngDY(Number(e.target.value))}
                aria-label="Desplazar grabado en vertical"
              />
            </div>
          </section>
          <section className="section">
            <div className="heading">
              <h2>06 · Giro y posición</h2>
              <small>Urna, figura y luna</small>
            </div>
            <div className="field">
              <label>Giro de la urna · {Math.round(((angle % 360) + 360) % 360)}°</label>
              <input
                type="range"
                min={0}
                max={360}
                step={1}
                value={Math.round(((angle % 360) + 360) % 360)}
                onChange={(e) => { const v = Number(e.target.value); fijarGiro({ ...giroObjetivo.current, urna: v }); }}
                aria-label="Giro de la urna en grados"
              />
            </div>
            <div className="seg">
              {[
                ["frontal", "Vista frontal"],
                ["lateral", "Vista lateral"],
                ["trasera", "Vista trasera"],
                ["superior", "Vista superior"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  className="btn"
                  onClick={() => {
                    if (id === "frontal") {
                      giroObjetivo.current.urna = 0; suavizarGiro();
                      applyShot({ angle: "frente", type: "entero" });
                    } else if (id === "lateral") {
                      giroObjetivo.current.urna = 90; suavizarGiro();
                      applyShot({ angle: "derecha", type: "entero" });
                    } else if (id === "trasera") {
                      giroObjetivo.current.urna = 180; suavizarGiro();
                      applyShot({ angle: "espalda", type: "entero" });
                    } else applyShot({ type: "superior" });
                    setCameraView((v) => ({ name: id, n: v.n + 1 }));
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="field">
              <label>Vista por plano · desde la urna real</label>
              <div className="seg">
                {(
                  Object.keys(SHOT_LABELS) as Array<keyof typeof SHOT_LABELS>
                ).map((k) => (
                  <button
                    key={k}
                    className={"btn " + (shot.type === k ? "active" : "")}
                    onClick={() => applyShot({ type: k })}
                  >
                    {SHOT_LABELS[k]}
                  </button>
                ))}
              </div>
            </div>
            <div className="field">
              <label>Ángulo de la vista</label>
              <div className="seg">
                {(
                  Object.keys(SHOT_ANGLES) as Array<keyof typeof SHOT_ANGLES>
                ).map((k) => (
                  <button
                    key={k}
                    className={"btn " + (shot.angle === k ? "active" : "")}
                    onClick={() => applyShot({ angle: k })}
                  >
                    {SHOT_ANGLES[k]}
                  </button>
                ))}
              </div>
            </div>
            <div className="field">
              <label>Altura de la cámara</label>
              <div className="seg">
                {(
                  Object.keys(SHOT_HEIGHTS) as Array<keyof typeof SHOT_HEIGHTS>
                ).map((k) => (
                  <button
                    key={k}
                    className={"btn " + (shot.height === k ? "active" : "")}
                    onClick={() => applyShot({ height: k })}
                  >
                    {SHOT_HEIGHTS[k]}
                  </button>
                ))}
              </div>
              <small className="note">
                La cámara se calcula desde el tamaño real de la urna elegida, no
                con posiciones fijas por base. Detalle encuadra la huella o el
                grabado.
              </small>
            </div>
            <div className="field">
              <label>
                Giro de la figura · {Math.round(((animalAngle % 360) + 360) % 360)}°
              </label>
              <input
                type="range"
                min={0}
                max={360}
                step={1}
                value={Math.round(((animalAngle % 360) + 360) % 360)}
                onChange={(e) => { const v = Number(e.target.value); fijarGiro({ ...giroObjetivo.current, figura: v }); }}
                aria-label="Giro de la figura en grados"
              />
            </div>
            <div className="seg">
              <button
                className="btn"
                onClick={() => girar("figura", -45)}
              >
                Figura −45°
              </button>
              <button
                className="btn"
                onClick={() => girar("figura", 45)}
              >
                Figura +45°
              </button>
            </div>
            <small className="note">
              El giro de la figura es independiente: el animal puede mirar al
              frente, de lado o de espaldas sin mover la urna.
            </small>
            {base === "luna" && (
              <div className="field">
                <label>Voltear luna · la misma urna, del otro lado</label>
                <div className="seg">
                  <button
                    className={"btn " + (!moonFlipped ? "active" : "")}
                    onClick={() => setMoonFlipped(false)}
                  >
                    Acostada ☾
                  </button>
                  <button
                    className={"btn " + (moonFlipped ? "active" : "")}
                    onClick={() => setMoonFlipped(true)}
                  >
                    Arco ∩
                  </button>
                </div>
                <small className="note">
                  Acostada: tapa plana arriba y cuerpo grueso abajo, como tu
                  foto. Arco: convexa
                  hacia arriba, con los cuernos hacia abajo, como la foto del
                  producto real. La figura, la huella y el grabado se recolocan
                  sobre la nueva superficie.
                </small>
              </div>
            )}
          </section>
          <button className="primary desktop-save" onClick={png}>
            <Download size={16} /> Guardar diseño PNG
          </button>
          <button className="btn cloud-save" onClick={saveProject}>
            <Save size={16} /> Respaldar en la nube
          </button>
          <div className="export-row">
            <button
              className="btn"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent("nextli-export-model", { detail: "stl" }),
                )
              }
            >
              <Box size={16} /> Descargar STL
            </button>
            <button
              className="btn"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent("nextli-export-model", { detail: "glb" }),
                )
              }
            >
              <Box size={16} /> Descargar GLB
            </button>
          </div>
          <button
            className="btn"
            style={{
              width: "100%",
              justifyContent: "center",
              minHeight: 48,
              marginTop: 8,
            }}
            onClick={resetDesign}
          >
            <RotateCcw size={16} /> Reiniciar diseño
          </button>
          <p className="note">{ORDER_PENDING_NOTE}</p>
          <div className="status" role="status">
            {status}
          </div>
          <p className="note">
            Clásica, Corazón liso, Casita lisa y Huesito usan modelos 3D reales
            limpios (sin animal ni huella) y Perro y Gato son figuras 3D
            separadas; el resto de bases y especies sigue procedural. La luna
            sigue la foto de referencia de Edgar (1000065663_0_jy5c.jpg). STL y
            GLB no incluyen el texto del grabado y deben validarse antes de
            fabricar.
          </p>
        </aside>
      </div>
      <div className="mobilebar">
        <button className="btn" onClick={() => girar("urna", -45)}>
          <RotateCcw size={17} />
        </button>
        <button className="primary" onClick={png}>
          <Download size={17} /> Guardar PNG
        </button>
        <button
          className="btn"
          onClick={saveProject}
          aria-label="Respaldar diseño en la nube"
        >
          <Save size={17} />
        </button>
      </div>
    </main>
  );
}

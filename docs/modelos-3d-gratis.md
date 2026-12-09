# Modelos 3D reales (GLB) — solo con cuentas GRATUITAS

> **Estado: NADA generado todavía.** No hay ningún MCP de modelos 3D conectado
> en Muse, no se ha gastado ningún crédito y no se ha descargado ningún GLB.
> Esta guía deja el paso listo para que Edgar lo haga con su propia cuenta
> gratuita. Nada de pago: si una herramienta pide tarjeta, NO se usa.

## Opciones gratuitas verificadas (diciembre 2026)

| Herramienta | Gratis | Qué da | Licencia / límite a tener en cuenta |
|---|---|---|---|
| **three.ws — Forge / MCP** (recomendado para empezar) | Cuenta gratis, sin tarjeta. Borrador texto→3D (TRELLIS, vía NVIDIA NIM), GLB, sin rigging. Al menos 60 generaciones/hora según su documentación. | GLB con textura, ~12k triángulos en Draft, ~30k en Standard | Modelos guardados sin publicar. MCP: `https://three.ws/api/mcp-3d`, herramienta gratuita `forge_free` (paquete `@three-ws/mcp-server`). Sin llave ni pago para el borrador. |
| **3D AI Studio** | 100 créditos/mes, sin tarjeta (~2 modelos; imagen→3D cuesta 20 créditos). MCP incluido. | Varios motores en una sola interfaz, rigging incluido | Créditos de bienvenida; los de pago no se tocan. |
| **Meshy** | 100 créditos/mes, sin tarjeta (~5 modelos; texto→3D cuesta 20). 10 descargas/mes de Meshy 6 Lite. | Texto/imagen→3D, rigging | **CC BY 4.0: hay que acreditar a Meshy** si se usa el modelo gratis. Descargas gratis solo Meshy 6 Lite (sin textura completa según comparativas recientes). |
| **Tripo** | 200 créditos/mes (~13 modelos), sin tarjeta | Texto/imagen→3D, malla limpia | **Modelos públicos y NO comerciales** en el plan gratis. Solo para probar / prototipo, NO para vender la urna con ese modelo. |

> **MeltFlex NO sirve aquí:** es solo para muebles e interiores, no está
> conectado y no genera urnas de mascotas.

## Qué pedir primero (orden recomendado, para no gastar créditos)

1. **Urna Luna en Arco** (la de la foto 2 de Edgar) — 1 modelo.
2. **Urna Luna en Cuenco** — o el mismo modelo girado, si la IA lo permite.
3. **Perro sentado** y **Gato sentado** — 2 modelos.
4. Después, solo si sobran créditos: conejo, tortuga, casita, clásica.

Prompts listos en `~/workspace/proactivity/urna-luna-prompts-ia-3d.md`
(y en el repo, `docs/modelos-3d-gratis.md` es esta guía).

## Paso a paso con three.ws (gratis, sin tarjeta)

1. Edgar abre https://three.ws/forge y crea su **cuenta gratuita** (sin tarjeta).
2. Pega el prompt de la urna luna (Arco, con perro) y elige motor **TRELLIS (free)**,
   nivel **Draft** (rápido, ~12k triángulos; genera 5 y quédate el mejor).
3. Descarga el **GLB** y revisa: cuernos hacia abajo en Arco, animal apoyado
   sin flotar, tapa distinguible del cuerpo.
4. Optimiza el GLB antes de subirlo al repo (`gltfpack` o compresión Draco;
   objetivo < 2 MB por modelo, para que la APK no pese).
5. Copia el archivo a `public/models/urnas/luna.glb` (o `public/models/animales/perro.glb`)
   y regístralo en `lib/models.ts` (`path`, `source`, `attribution`).
6. El estudio lo cargará con `useGLTF` cuando exista; si no existe o falla,
   sigue el modelo procedural actual (fallback, nunca pantalla en blanco).

## Para conectar el MCP de three.ws (opcional, para que Muse lo use)

Muse no tiene ningún MCP de 3D conectado hoy. Cuando Edgar quiera, la vía es
el paquete `@three-ws/mcp-server` apuntando a `https://three.ws/api/mcp-3d`,
con la herramienta gratuita `forge_free` (texto→GLB, sin llave ni pago).
Las demás herramientas de ese MCP son de pago por uso (USDC) y **no se usan**.
La conexión la hace Edgar desde su cuenta; Muse no tiene sus credenciales.

## Lo que NO se debe hacer

- No generar con cuenta de pago ni gastar créditos de pago.
- No descargar modelos de internet sin licencia clara (ni usar modelos de
  Tripo gratis para vender: son públicos y no comerciales).
- No subir GLB pesados sin optimizar a `public/` (cada MB pesa en la PWA/APK).
- No inventar que un modelo ya existe: `lib/models.ts` registra solo lo que
  realmente está en `public/models/`; hoy el conteo es **0**.

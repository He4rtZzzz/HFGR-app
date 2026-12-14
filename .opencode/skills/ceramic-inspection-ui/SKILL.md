---
name: ceramic-inspection-ui
description: Diseña o implementa la interfaz industrial, accesible y consistente de la web de inspección de cerámica.
---

# Interfaz de inspección cerámica

## Antes de diseñar

Lee `docs/requisitos-proyecto.md`, `docs/design-system.md`, `docs/ui-template-spec.md` y `docs/backend-contract.md`. La aplicación procesa dos videos locales en secuencia con un detector de defectos si existe un checkpoint entrenado; no inventes cámara, telemetría, resultados de IA, cuentas ni métricas. `docs/design-system.md` es la fuente de verdad visual.

## Dirección visual

- Trabaja bajo el concepto «archivo de taller y laboratorio de esmalte»: una herramienta de inspección precisa con una identidad artesanal sobria, no un dashboard SaaS intercambiable.
- Construye una jerarquía editorial clara con espacios amplios, encabezados con presencia, alineaciones intencionales y composición asimétrica cuando ayude a la tarea.
- Incorpora un motivo geométrico propio, inspirado en un azulejo o una marca de esmalte, como detalle pequeño en navegación, encabezados o estados vacíos. Se puede resolver con CSS o SVG inline; nunca debe parecer un dato ni invadir imágenes.
- Diferencia las composiciones: dashboard con foco en cola/estado del modelo, inspección con video neutral dominante, revisiones con foco en acción humana e historial con foco en lectura y filtros.
- Aplica Material Design 3 como sistema de referencia: roles de color con pares de primer plano/fondo, jerarquia tipografica, tokens compartidos, estados de componentes y layouts adaptables.
- Implementa M3 en la capa visual, no solo en el discurso: tokens CSS semanticos compartidos, variantes filled/tonal/outlined/text para acciones cuando correspondan, escalas de tipografia/espacio/forma/elevacion y estados visibles consistentes. No instales una biblioteca M3.
- Mapea los roles `primary`, `secondary`, `surface`, `on-surface`, `outline` y `error` a los tokens locales; conserva los roles locales de exito y advertencia.
- Usa la paleta, tipografia y escalas de `docs/design-system.md`; no crees tokens paralelos ni instales una biblioteca M3.
- Prioriza lectura rápida, contraste verificado, objetivos táctiles y uso en tablet.
- Mantén las imagenes de piezas sobre fondos neutros, sin patrones, overlays ni tintes.
- Evita paneles decorativos, gradientes excesivos, dashboards genéricos y tablas anchas en móvil.
- Aplica la tabla de composiciones y reglas anti-solapamiento de `docs/design-system.md`. Alinea titulo/accion y agrupa controles; nunca superpongas texto y botones, ocultes texto operativo ni apiles cada accion en una linea por falta de una reticula.

## Flujo

1. Revisa tokens y componentes existentes antes de crear otros.
2. Usa Plus Jakarta Sans y Material Symbols ya definidos por el proyecto.
3. Distingue cajas/categorías sugeridas por IA, revisión pendiente y decisión humana con texto e icono además de color.
4. Incluye estados de reposo, hover, foco, presionado, deshabilitado, carga, vacio y error cuando correspondan.
5. Presenta cada estado, score y decisión con su origen correcto; no agregues datos de ejemplo en producción.
6. Adapta la jerarquia y los controles a pantallas compactas, tablet y escritorio.
7. Usa Animate.css de forma deliberada para entrada de ruta, cambio de detalle y confirmación de acción; acuerda clases/duración con la skill `motion-design`.
8. Revisa contraste WCAG AA, teclado, foco visible, etiquetas accesibles y movimiento reducido.
9. Antes de codificar vistas, comparte el wireframe textual de cada ruta y su accion primaria; valida 1440x900, 1024x768 y 390x844, incluyendo overflow y colisiones entre controles.

## Límites

- No inventes cajas, categorías, métricas, confianza, estado de dispositivos ni decisiones de negocio.
- No rechaces ni separes piezas automáticamente.
- No agregues dependencias, rutas o pantallas fuera de la especificación sin aprobación.
- Si falta un requisito para decidir, infórmalo antes de asumirlo.

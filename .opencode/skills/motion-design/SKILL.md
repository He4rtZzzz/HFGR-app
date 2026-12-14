---
name: motion-design
description: Añade movimiento breve, accesible y no distractor a la web de inspección de cerámica.
---

# Movimiento funcional y expresivo

Lee `docs/design-system.md` y `docs/ui-template-spec.md` antes de animar. Referencia oficial: https://animate.style/. Usa Animate.css `4.1.1` ya aprobado o transiciones CSS existentes; no agregues otra biblioteca ni uses CDN.

## Coreografia requerida

La plantilla debe hacer visible el movimiento en tres cambios comprensibles, sin convertir la inspeccion en un espectaculo:

1. Al cambiar de ruta, anima una sola vez el contenido principal con `animate__fadeIn` o `animate__fadeInUp`.
2. Al seleccionar otro registro, anima el panel de detalle con `animate__fadeInRight` o una entrada equivalente breve.
3. Al guardar una revision humana, anima la confirmacion con `animate__fadeIn` o `animate__fadeInUp`.

Usa una clase adecuada por contexto y evita aplicar varias animaciones a un mismo elemento. No animes `body` ni la vista completa: limita el movimiento al contenedor de contenido o al componente que cambia. La ausencia de movimiento no debe bloquear ni ocultar la accion.

Implementa los tres eventos en la interfaz real; no cuentes hover como sustituto. La transicion de detalle solo se reinicia al cambiar la identidad del registro; la confirmacion se anima unicamente cuando el backend responde con guardado exitoso.

## Uso de Animate.css

- Comprueba que la dependencia este disponible; si falta, reportalo al Orquestador en vez de instalarla por iniciativa propia.
- Importa sus estilos desde la dependencia existente y usa las clases v4 con prefijo: `animate__animated` mas una animacion como `animate__fadeIn`.
- Prefiere `animate__fadeIn` para la entrada de ruta (200-260 ms), `animate__fadeInRight` para el cambio de detalle (200-260 ms) y `animate__fadeInUp` para confirmar guardado (180-240 ms). Ajusta `--animate-duration` localmente para evitar la duracion por defecto de un segundo.
- Usa duraciones locales de 180-320 ms en entradas y feedback. Evita el segundo por defecto de Animate.css cuando resulte lento para la tarea.
- Prefiere entradas en cambios reales de estado. Si aplicas cascada a una lista, limita los elementos animados y el desfase total a menos de 160 ms; no reinicies la animacion al filtrar.
- No dejes la implementacion solo en estados hover: implementa los tres momentos de la coreografia requerida.
- Anima solo elementos de bloque o `inline-block`; no animes `html`, `body` ni la pagina completa.

## Reglas

- El movimiento explica una transición o confirma una acción; no es decoración constante.
- Mantén las animaciones breves y no bloquees la inspeccion ni la lectura.
- Una alerta puede aparecer una vez con una transición discreta; nunca parpadea ni pulsa indefinidamente.
- No animes continuamente indicadores, contadores ni imágenes de piezas.
- No retrases botones, confirmaciones, cambios de ruta ni lectura de alertas.
- Los estados también se comunican con texto e icono.
- Respeta `prefers-reduced-motion`; elimina desplazamientos y animaciones no esenciales y no deshabilites la preferencia del sistema.
- Con movimiento reducido, conserva feedback estatico inmediato y contexto; no ocultes el estado de guardado ni retrases una accion.
- Evita `animate__infinite`, destellos, vibraciones intensas, zoom agresivo, movimiento de fondo o animar elementos grandes.
- No uses animaciones de atencion (bounce, flash, pulse) salvo una necesidad documentada y aprobada; nunca como ornamento.
- Evita movimientos de entrada que creen barras de desplazamiento o desplacen controles durante una decision.

## Verificación

Comprueba los tres momentos requeridos con movimiento normal y reducido, ademas de confirmar que no provocan solapamientos/desplazamientos de controles. La interfaz debe seguir comunicando estados y permitir acciones aunque la animacion se omita. Animate.css v4 admite `prefers-reduced-motion`; no sobrescribas esa proteccion. Si la dependencia no esta instalada o no hay navegador para verificar, informa al Orquestador; no finjas que esta disponible o probado.

# Sistema de diseño: inspeccion de ceramica

## Proposito

La interfaz ayuda a inspeccionar ceramica y talavera en un entorno de produccion. Debe ser profesional, precisa y legible, con identidad artesanal discreta. Informa y apoya al inspector; nunca decide por la persona.

## Referencias oficiales

- Material Design 3: https://m3.material.io/
- Tokens de Material Design 3: https://m3.material.io/foundations/design-tokens/overview
- Tipografia de Material Design 3: https://m3.material.io/styles/typography/overview
- Movimiento de Material Design 3: https://m3.material.io/styles/motion/overview/how-it-works
- Animate.css: https://animate.style/

Usa M3 como referencia para tokens, jerarquia, componentes, estados, adaptacion y accesibilidad; no copies una plantilla ni agregues una biblioteca M3. Usa Animate.css `4.1.1` para microinteracciones puntuales. Los datos e interacciones reales se rigen por `docs/backend-contract.md`; no los sustituyas por muestras. Este documento es la especificacion local y sigue siendo util sin acceso a Internet.

## Direccion visual

**Concepto:** archivo de taller y laboratorio de esmalte: una herramienta de inspeccion precisa que conserva el caracter de la ceramica artesanal.

- Prioriza fondos marfil, superficies claras y texto grafito/azul petroleo.
- Reserva terracota para acentos de marca y cobalto para informacion secundaria.
- Combina una estructura operativa clara con una composicion editorial: jerarquia tipografica marcada, espacios amplios y alineaciones intencionales.
- Usa un motivo geometrico propio, inspirado en una marca de azulejo o esmalte, como detalle pequeno en la navegacion, encabezados o estados vacios. Construyelo con CSS o SVG inline; no lo pongas detras de datos o imagenes inspeccionadas.
- Evita que todas las vistas se conviertan en la misma cuadrícula de tarjetas. Reserva tarjetas para agrupar contenido que realmente comparta una tarea.
- Presenta las imagenes sobre fondo neutro, sin filtros, tintes ni elementos que alteren la percepcion del esmalte.
- Usa Plus Jakarta Sans y Material Symbols mediante Google Fonts, como establece la especificacion.
- Da a cada ruta una composicion adecuada a su tarea, manteniendo una identidad compartida. Evita paneles decorativos, gradientes excesivos, sombras fuertes y dashboards SaaS genericos.

### Firma visual y composicion

La interfaz debe sentirse hecha para este taller, no como un kit de administracion intercambiable. Material Design 3 aporta principios y estados, no una apariencia que se deba copiar literalmente.

- Establece un contraste intencional entre una base calida de taller y superficies de trabajo limpias. Usa el petroleo/cobalto para orientar y la terracota solo como acento artesanal.
- Crea un ritmo visual reconocible con encabezados editoriales, lineas finas, etiquetas compactas y un motivo de azulejo usado con moderacion. No conviertas cada bloque en una tarjeta con sombra y radio identicos.
- Usa composicion asimetrica cuando mejore la tarea: un area principal dominante y una columna secundaria de contexto; no fuerces simetria ni mosaicos uniformes.
- El dashboard debe priorizar la cola y el estado real de hallazgos/modelo, no una pared de metricas. La inspeccion debe dar protagonismo al area neutral de video y a las acciones humanas. Revisiones e historial deben priorizar lectura y comparacion de registros.
- Haz que cada pantalla tenga un punto focal claro y una accion principal visible; conserva espacio negativo para evitar ruido.
- Los adornos nunca pueden parecer datos, controles o resultados de IA. No inventes imagenes de piezas, graficas, coordenadas ni telemetria para hacer la pantalla mas atractiva.
- En movil, conserva la identidad mediante jerarquia, color y el motivo discreto; reorganiza la composicion en lugar de encoger el layout de escritorio.

### Composicion y prevencion de solapamientos

Estas reglas son obligatorias: una pantalla vistosa no aprueba si botones, titulos, etiquetas o valores se enciman o se apilan sin jerarquia.

- Usa una reticula de 12 columnas en escritorio, `minmax(0, 1fr)` en columnas de contenido, `min-width: 0` en hijos flex/grid y limites de ancho de lectura. No uses posicionamiento absoluto para distribuir texto o controles; el unico overlay absoluto permitido son las cajas sobre el video.
- Estructura el marco en navegacion lateral de aproximadamente 15rem y un area principal fluida. En tablet reduce la navegacion a rail o menu; en movil usa barra superior y menu compacto. El contenido debe poder crecer sin quedar debajo de la navegacion fija.
- En encabezados de pagina, alinea titulo y resumen a la izquierda y la accion primaria a la derecha. Mantén juntos los controles relacionados en una barra o grupo con espacio uniforme; no pongas cada boton en su propia linea en escritorio/tablet.
- Reserva una sola accion primaria por contexto. Las acciones secundarias deben ser tonal, outlined o de texto; no muestres varios botones primarios del mismo peso juntos.
- En barras de acciones, filtros y formularios usa filas con `gap` consistente, anchos minimos y etiquetas completas. Si el espacio ya no alcanza, permite wrap ordenado antes que superponer, recortar texto esencial o comprimir controles hasta volverlos ilegibles.
- No uses textos de ayuda largos dentro de botones, chips o filas compactas. Mantén los titulos cortos y deja la explicacion en una zona propia; no ocultes texto operativo con ellipsis.
- Evita tarjetas dentro de tarjetas y pilas de paneles con el mismo peso. Separa secciones con alineacion, espacio, reglas finas o fondos de superficie; reserva contenedores elevados para contenido que realmente necesita agrupacion.
- No dependas de margenes negativos, alturas fijas para contenido variable ni `position: absolute` para que una pantalla parezca alineada. Los textos largos deben envolver sin tapar controles; tablas deben tener columnas legibles y un tratamiento movil deliberado.

Composicion de referencia por ruta:

| Ruta | Escritorio (>= 1280 px) | Tablet (768-1279 px) | Movil (< 768 px) |
|---|---|---|---|
| `/dashboard` | Encabezado breve; area principal de 8 columnas para cola/actividad real y rail de 4 para estado del modelo y contexto. Nada de una fila de tarjetas KPI repetidas. | Una columna principal amplia y un rail estrecho; agrupa estado en una franja compacta. | Una columna; estado primero, luego cola y actividad, sin graficas ficticias ni paneles duplicados. |
| `/inspeccion` | Video neutral dominante (8 columnas) y panel lateral de estado/detecciones (4); controles de reproduccion juntos bajo el video y secuencia de clips claramente identificada. | Video y panel en proporcion aproximada 7/5 si ambos caben; si no, panel debajo del video. Mantén controles en una barra. | Video a ancho completo; estado, lista temporal y controles debajo en grupos separados. Acciones humanas en fila de dos columnas cuando quepan. |
| `/revisiones` | Cola seleccionable de 4 columnas y detalle de 8; categoria sugerida separada visualmente de la decision humana. Acciones agrupadas al final del detalle. | Lista compacta y detalle; conserva una zona de acciones estable, no intercalada con cada texto descriptivo. | Lista y detalle en flujo vertical o panel seleccionado; acciones principales en grupo claro, con etiquetas visibles. |
| `/historial` | Una barra de busqueda/filtros horizontal sobre una tabla de lectura, con ancho de columnas y alineacion consistentes. | Filtros en dos filas ordenadas si es necesario; tabla con columnas prioritarias. | Filtros apilados deliberadamente y registros como filas/lista compacta; no encoger la tabla hasta que textos y botones colisionen. |

Medidas de control para QA: revisar `/dashboard`, `/inspeccion`, `/revisiones` y `/historial` a 1440x900, 1024x768 y 390x844. En cada tamano comprobar que no haya texto/botones superpuestos, encabezados truncados, acciones sueltas sin grupo, desbordamiento horizontal ni contenido oculto por navegacion fija. Si falta navegador, reportar esos puntos como no verificados.

### Aplicacion de Material Design 3

- **Implementacion real:** M3 es el sistema de diseno implementado en la capa visual, no solo una inspiracion verbal. Define tokens CSS semanticos en `src/styles/` y haz que todos los componentes UI los consuman; no agregues una biblioteca de componentes M3.
- **Tokens:** centraliza color, tipografia, espaciado, forma, elevacion y movimiento. Mapea colores a roles M3 (`primary`, `on-primary`, `primary-container`, `on-primary-container`, `secondary`, `surface`, `surface-container`, `on-surface`, `outline`, `error` y sus pares); define `success` y `warning` como extensiones semanticas locales. No uses valores hexadecimales sueltos en componentes.
- **Contraste:** cada rol de texto/icono debe contrastar con su fondo: minimo 4.5:1 para texto normal y 3:1 para texto grande y elementos visuales esenciales. La paleta es propuesta hasta verificarla; no declares cumplimiento por el nombre del token.
- **Tipografia:** mapea Plus Jakarta Sans a roles M3 `display`, `headline`, `title`, `body` y `label`, con pesos y tamaños adaptables definidos como tokens. Mantén cuerpo operativo legible; no reduzcas texto para forzar que quepa en una fila.
- **Forma y espacio:** usa una escala de espacio en multiplos de 4 px, radios M3 documentados por token y elevacion baja solo cuando exprese jerarquia. No apliques el mismo radio/sombra a todos los bloques.
- **Variantes de componentes:** establece botones `filled` (accion principal), `tonal` (secundaria), `outlined` (accion alternativa delimitada) y `text` (accion ligera); inputs, selectores, chips de filtro, navegacion y mensajes de estado comparten los mismos tokens. Usa solo las variantes necesarias y conserva sus estados.
- **Estados:** implementa reposo, hover/state layer, foco visible, presionado, deshabilitado, carga, error y seleccionado cuando apliquen. No comuniques estado unicamente mediante color.
- **Diseno adaptable:** reorganiza la reticula y el orden semantico al cambiar de breakpoint; no reduzcas una vista de escritorio sin adaptar su estructura. Sigue las composiciones de esta guia y no inventes una reticula de tarjetas por conveniencia.
- **Accesibilidad:** apunta a WCAG AA: contraste minimo 4.5:1 para texto normal y 3:1 para texto grande y elementos visuales esenciales. Verifica teclado, foco, nombres accesibles y que el color no sea el unico indicador.
- No habilites color dinamico, temas adicionales ni una biblioteca de componentes M3 sin aprobacion.

### Paleta inicial propuesta

Son valores iniciales, no una certificacion de contraste. Verifica texto, iconos, bordes y superficies antes de cerrar los tokens.

| Token | Valor inicial | Uso |
|---|---|---|
| `canvas` | `#F5F2EC` | Fondo principal |
| `surface` | `#FFFFFF` | Tarjetas y paneles |
| `surface-muted` | `#ECE8E1` | Controles y areas secundarias |
| `ink` | `#1F282B` | Texto principal |
| `primary` | `#174D58` | Navegacion y acciones principales |
| `clay` | `#B85D46` | Acento artesanal, uso limitado |
| `cobalt` | `#315B97` | Informacion y enlaces |
| `success` | `#256D4A` | Resultado humano conforme |
| `warning` | `#8A5600` | Revision pendiente |
| `critical` | `#B3261E` | Defecto confirmado por persona o falla critica |

No uses solo color para comunicar estados: combina texto, icono y, cuando aplique, forma. Una alerta de IA empieza como sugerencia pendiente, no como defecto confirmado.

## Estructura de experiencia

- Disena para escritorio, tablet junto a la banda y movil; usa listas o tarjetas en lugar de tablas desbordadas en pantallas estrechas.
- `/dashboard`: resumen calculado solo con hallazgos persistidos y estado real de API/modelo; no inventes metricas.
- `/inspeccion`: reproduce primero el clip bueno y despues el defectuoso; solo dibuja las cajas/categorias reales devueltas por el API, sincronizadas por timestamp. Aclara que no hay camara real.
- `/revisiones`: cola de defectos persistidos; la persona confirma, descarta o corrige la categoria predicha.
- `/historial`: busqueda/filtros sobre hallazgos y revisiones guardados.
- No agregues pantallas de dispositivos ni afirmes que hay una camara conectada.
- Muestra cajas solo con coordenadas reales del detector provistas por contrato; no inventes ubicaciones, clases ni score.
- No inventes confianza, calidad, volumen, conectividad ni datos. El score bruto solo puede mostrarse si viene del modelo, y no equivale a precision validada.

## Componentes y estados

- Mantén escalas comunes de espaciado, tipografia, forma y elevacion.
- Diferencia acciones principales, secundarias y deshabilitadas con componentes consistentes.
- Incluye estados de carga, vacio, error, sin conexion, alerta pendiente y revision registrada cuando correspondan.
- Explica el error y ofrece una accion segura solo si existe una recuperacion valida.
- Mantén objetivos tactiles amplios, teclado, foco visible y nombres accesibles.
- No descartes automaticamente una alerta critica ni borres una revision sin confirmacion.
- Usa texto e icono junto al color para alertas, revisiones y decisiones.

## Movimiento e interaccion

Consulta la skill `motion-design` y la documentacion oficial de Animate.css. El movimiento debe sentirse y explicar la interfaz, sin distraer de una inspeccion.

- Implementa exactamente tres momentos funcionales, no solo hover: (1) una entrada breve del contenido principal al cambiar de ruta; (2) una transicion del panel de detalle al seleccionar otro hallazgo; (3) una confirmacion visible al guardar una revision.
- Usa Animate.css `4.1.1` ya instalado: importa `animate.css` una sola vez en el punto de entrada global y aplica `animate__animated` junto a una clase v4 con prefijo `animate__`. Para la secuencia usa `animate__fadeIn` (200-260 ms); para el detalle `animate__fadeInRight` (200-260 ms); para la confirmacion `animate__fadeInUp` (180-240 ms). Ajusta la duracion con `--animate-duration` local; no uses las clases de retraso en segundos que vienen por defecto.
- Reinicia la animacion de detalle solo cuando cambie el ID seleccionado; no la repitas por render, busqueda o cambio de filtro. La confirmacion aparece solo tras respuesta exitosa del API, nunca al enviar antes de saber el resultado.
- En listas, limita cualquier cascada a elementos visibles y a un desfase total menor de 160 ms; evita reproducirla cada vez que cambia un filtro. No retrases botones ni confirmaciones.
- Usa transiciones CSS breves para hover, foco y seleccion; no cuentes estas transiciones como sustituto de los tres momentos funcionales.
- No uses CDN ni agregues otra biblioteca.
- No animes `html`, `body`, la imagen de inspeccion, contadores ni indicadores de estado en bucle. No uses `animate__infinite`, parpadeo ni pulso continuo.
- Respeta `prefers-reduced-motion`: omite o reduce las animaciones no esenciales a una aparicion inmediata y conserva el mensaje/estado estatico. No deshabilites esta preferencia ni la regla incorporada en Animate.css.
- Evita destellos, vibraciones intensas, zoom agresivo, retrasos largos, scrollbars causados por entradas y animar elementos inline sin convertirlos a bloque/inline-block.
- QA debe comprobar los tres momentos definidos con movimiento normal y reducido, y confirmar que las animaciones no mueven controles ni crean solapamientos; si la herramienta de navegador no esta disponible, debe indicarlo como no verificado.

## Restricciones del caso

- La IA solo sugiere una posible anomalia y alerta a una persona.
- El inspector conserva la decision final de aceptar, corregir o desechar una pieza.
- No automatices rechazo/separacion ni presentes analisis estructural interno.
- No declares un modelo entrenado/validado sin checkpoint e informe generados con el dataset real.

## Mantenimiento y aprobacion

- Centraliza tokens y componentes; modifica esta guia si se aprueba un cambio visual.
- Cambios de paleta, tipografia, biblioteca, alcance o decision requieren aprobacion del Orquestador.
- Si una decision visual contradice requisitos o altera la inspeccion, informa antes de implementarla.

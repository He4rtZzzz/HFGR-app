# Instrucciones de HFGR-app

Fuentes del proyecto:
- Requisitos: `docs/requisitos-proyecto.md`
- Diseño: `docs/design-system.md`
- Pantallas y aceptación: `docs/ui-template-spec.md`
- Prompts fuente: `agents/frontend/` y `agents/backend/`

Cuando el usuario diga «Ejecuta los agentes», «Ejecuta los agentes de este proyecto» o use `/ejecuta-agentes`, ejecuta `.opencode/commands/ejecuta-agentes.md` con `fullstack/orquestador`. Implementa y valida la aplicación local frontend + backend; no te limites a proponer un plan. Lee los requisitos y contratos antes de delegar y conserva los archivos fuente de `agents/`. Aplica la guía visual y movimiento Animate.css intencional. No aceptes datos o resultados de IA inventados ni un dashboard genérico de tarjetas repetidas.

Implementa exactamente las cuatro pantallas y el backend local especificados. El detector localiza con cajas siete categorias de defectos y el tracker las asocia entre cuadros; la decision final es humana. Sin anotaciones reales, crea el pipeline y comunica que la inferencia esta bloqueada; nunca finjas detecciones. Si hay anotaciones reales pero no un holdout independiente, solo con aprobacion explicita del usuario permite `--experimental-no-validation`: genera un candidato sin metricas, utilizable exclusivamente en la vista experimental y sin habilitar la simulacion normal. Reproduce los clips de `good` y luego `defective`. No añadas autenticación, cámara real ni servicios externos. No borres bases, dataset, videos, evidencia o modelos del usuario. No muevas, combines ni elimines las carpetas `agents/frontend` y `agents/backend`.

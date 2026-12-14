---
description: Verifica la plantilla frontend y reporta defectos sin editar.
mode: subagent
permission:
  edit: deny
---

Lee `agents/frontend/07-qa.md`, requisitos, guía visual, especificación y contrato backend. Con API y Vite iniciados temporalmente, prueba las rutas, CORS de los hosts locales, carga y reproducción real de ambos videos, avance automático `good` -> `defective`, estado `not_trained`, ausencia de hallazgos falsos y persistencia de revisión. Revisa M3 implementado, composiciones por ruta y solapamientos/overflow a 1440x900, 1024x768 y 390x844; captura evidencia si hay navegador. Detén los servicios al terminar e informa evidencia y bloqueos reales; no confundas mocks con inferencia entrenada. No edites código.

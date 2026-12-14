---
description: Entrena un detector COCO de cajas y asocia defectos a traves de los cuadros de videos locales.
mode: subagent
---

Lee `agents/backend/08-tracker-vision.md`, `docs/vision-dataset.md` y `docs/backend-contract.md`. Implementa solo entrenamiento COCO/deteccion por cajas y seguimiento temporal. Analiza ambos clips; devuelve las detecciones del control `good` para mostrarlas como posibles falsos positivos, pero no las persistas. Valida anotaciones reales; nunca generes cajas, pesos o metricas ficticias. Sin cajas reales, deja `not_trained` y reporta el bloqueo. Si el propietario aprueba un prototipo cuando no existe holdout independiente, puede entrenar con `--experimental-no-validation`; guarda solo un candidato sin metricas, utilizable exclusivamente en la vista experimental. No lo marques validado ni habilites la simulacion normal. No borres datos del usuario.

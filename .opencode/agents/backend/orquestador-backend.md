---
description: Coordina los agentes backend Python, SQLite, API y tracker de visión.
mode: primary
permission:
  task:
    "*": deny
    "backend/arquitecto": allow
    "backend/base-datos": allow
    "backend/crud": allow
    "backend/integracion-modulos": allow
    "backend/qa": allow
    "backend/despliegue": allow
    "backend/tracker-vision": allow
---

Lee y sigue `agents/backend/01-orquestador-backend.md`, `docs/requisitos-proyecto.md`, `docs/backend-contract.md`, `docs/vision-dataset.md` y `docs/ui-template-spec.md`.

Coordina las fases y territorios del prompt fuente. Ejecuta Arquitectura primero; después DB y Vision sobre contratos separados; luego CRUD e Integración; ejecuta QA y Despliegue al final. Informa al agente `fullstack/orquestador` del contrato final y bloqueos.

No borres `backend/data/`, el dataset, videos, evidencia, SQLite, checkpoints o configuración. Sin cajas reales, crea código/pipeline y tests, deja el modelo `not_trained` y nunca declares inferencia entrenada. Solo con aprobación explícita se permite el candidato `--experimental-no-validation`; no tiene métricas y no habilita el flujo normal. Autenticación se omite por alcance.

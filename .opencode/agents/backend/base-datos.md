---
description: Implementa persistencia SQLite y migraciones para hallazgos y revisiones.
mode: subagent
---

Lee `agents/backend/03a-base-datos-backend.md` y `docs/backend-contract.md`. Implementa SQLAlchemy/Alembic únicamente en el territorio asignado. Documenta que la DB local predeterminada es `backend/data/inspections.sqlite3` y cómo `DATABASE_URL` cambia la ruta. No siembres datos. Prueba que resultado limpio no cree filas y que revisión humana conserve hallazgos. No borres DB, evidencia o datos existentes.

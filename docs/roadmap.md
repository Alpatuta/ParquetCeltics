# Roadmap

Cada ítem es una tarjeta en el tablero de Trello "Parquet — Celtics hub". Entre corchetes, el agente dueño.

## Fase 0 — Cimientos
- [devops] Postgres en Docker Compose + `.env.example` (hecho en el setup inicial)
- [backend-dev] Scaffold de la solución .NET (Api / Core / Infrastructure / tests) con analyzers y health check
- [frontend-dev] Scaffold React + Vite + TS strict, ESLint, Prettier, Vitest, router y layout base
- [frontend-dev] Design system base: tokens de color Celtics, tipografía, `DESIGN.md`
- [devops] CI en GitHub Actions: build + lint + tests de api y web
- [qa-tester] Playwright configurado con un smoke test

## Fase 1 — Celtics Hub (panel de temporada)
- [backend-dev] Spike: validar fuentes de datos NBA desde .NET (ADR 0002)
- [backend-dev] Modelo de datos + migraciones EF Core
- [backend-dev] Job de ingesta: equipos, jugadores, partidos, tabla
- [backend-dev] Endpoints: partidos, tabla, plantel, estadísticas por jugador
- [frontend-dev] Página de calendario y resultados
- [frontend-dev] Tabla de posiciones de la conferencia Este
- [frontend-dev] Ficha de jugador con estadísticas
- [backend-dev + frontend-dev] Mapa de tiros por jugador
- [qa-tester] Tests de integración de la API + colección Postman
- [qa-tester] E2E de los flujos principales

## Fase 2 — Celtics Legacy (historia)
- [frontend-dev] Línea de tiempo de los 18 títulos
- [frontend-dev] Páginas de leyendas
- [backend-dev + frontend-dev] Comparador de jugadores entre épocas

## Fase 3 — Banner 19 Tracker (predicción)
- [backend-dev] Modelo de rating (Elo) recalculado tras cada partido
- [backend-dev] Simulación Monte Carlo de la temporada → probabilidad de playoffs
- [frontend-dev] Visualización de probabilidades a lo largo de la temporada

## Transversal (siempre abierto)
- [reviewer] Revisión de cada PR antes del merge
- [reviewer] Auditoría periódica: rendimiento, accesibilidad, deuda técnica
- [devops] Deploy (a definir: Azure Container Apps, Fly.io o Railway)

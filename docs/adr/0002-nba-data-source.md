# ADR 0002 — Fuente de datos NBA

- Estado: **propuesto** (a validar en el spike de la Fase 1)
- Fecha: 2026-12-19

## Contexto
Se necesitan partidos, tabla, plantel, estadísticas por jugador y ubicación de tiros. No hay una API oficial
pública y gratuita. Opciones conocidas:

| Fuente | Qué ofrece | Riesgos |
|---|---|---|
| `stats.nba.com` (no oficial) | Todo, incluidos los tiros (`shotchartdetail`) | Exige headers de navegador, limita por IP, puede bloquear IPs de nube |
| `cdn.nba.com` live data (no oficial) | Calendario, marcadores, box scores, jugada a jugada | Sin estadísticas de temporada ni mapas de tiros armados |
| balldontlie | API REST con key, estable | Plan gratis limitado; estadísticas avanzadas pagas |

## Decisión propuesta
1. `INbaDataProvider` en `Core` como abstracción; una implementación por fuente en `Infrastructure`.
2. La ingesta corre en un `BackgroundService` con `HttpClient` tipado, Polly para reintentos y límite de
   frecuencia. Guarda en Postgres con upsert idempotente.
3. La API **solo lee de Postgres**. Nunca reenvía pedidos del usuario a la fuente externa.
4. Las respuestas reales de cada fuente se guardan como fixtures JSON para los tests, sin llamar a la red.

## A validar en el spike
- ¿`stats.nba.com` responde desde la máquina local con los headers correctos? ¿Y desde CI?
- Términos de uso de cada fuente para un proyecto personal no comercial.
- Volumen: cuántos pedidos hace una ingesta completa de una temporada.

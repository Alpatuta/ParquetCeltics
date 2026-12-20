# ADR 0001 — Stack tecnológico

- Estado: aceptado
- Fecha: 2026-12-19

## Contexto
Proyecto personal para practicar desarrollo full-stack y trabajo con agentes (un orquestador y varios
especialistas). Se busca un stack que el autor ya maneja y que separe bien las responsabilidades de cada agente.

## Decisión
- Frontend: React + Vite + TypeScript strict.
- Backend: .NET 10 con Minimal APIs, en capas (Api / Core / Infrastructure).
- Base de datos: PostgreSQL 17 con EF Core (Npgsql).
- Contrato: OpenAPI 3.1 en `contracts/`, escrito primero (contract-first). El front genera sus tipos desde ahí.

## Consecuencias
- Front y back son proyectos separados en lenguajes distintos, así que cada agente tiene un área clara y
  no se pisan.
- El contrato es el punto de coordinación: los cambios de API pasan por el orquestador.
- No existe un equivalente de `nba_api` (Python) en .NET: el cliente de datos se escribe a mano (ver ADR 0002).

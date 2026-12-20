# Parquet 🍀

Un hub de los Boston Celtics: temporada en curso, mapas de tiro, historia de los títulos y (más adelante)
predicción de playoffs. Proyecto personal construido con un equipo de agentes de Claude Code.

- Cómo trabaja el equipo de agentes: [CLAUDE.md](CLAUDE.md)
- Arquitectura: [docs/architecture.md](docs/architecture.md)
- Roadmap: [docs/roadmap.md](docs/roadmap.md)
- Contrato de la API: [contracts/openapi.yaml](contracts/openapi.yaml)

## Requisitos

- .NET SDK 10, Node 24, Docker Desktop

## Arranque rápido

```powershell
Copy-Item .env.example .env   # y cambiá la contraseña
docker compose up -d db
```

Los proyectos `api/` y `web/` se crean en la Fase 0.

> Proyecto de fans sin fines comerciales. No está afiliado a la NBA ni a los Boston Celtics.

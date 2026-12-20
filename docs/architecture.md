# Arquitectura

```
                        ┌──────────────────────────────┐
  stats.nba.com /       │  api/  (.NET 10)             │
  cdn.nba.com   ──────► │  Ingestion (BackgroundService)│
  (fuentes externas)    │        │                     │
                        │        ▼                     │        ┌─────────────────────┐
                        │  PostgreSQL  ◄── EF Core ────┤ ◄────  │ web/ (React + Vite) │
                        │        │                     │  HTTP  │ TanStack Query      │
                        │        ▼                     │  JSON  │ tipos generados     │
                        │  Minimal API endpoints ──────┼──────► │ desde OpenAPI       │
                        └──────────────────────────────┘        └─────────────────────┘
                                        ▲
                         contracts/openapi.yaml (fuente de verdad)
```

## Backend (`api/`)

```
api/
  Parquet.slnx
  Directory.Build.props        # Nullable, TreatWarningsAsErrors, analyzers
  src/
    Parquet.Api/               # Minimal API: endpoints, DI, OpenAPI, ProblemDetails
    Parquet.Core/              # Dominio y casos de uso. Sin dependencias de infraestructura
    Parquet.Infrastructure/    # EF Core (DbContext, migraciones), clientes NBA, ingesta
  tests/
    Parquet.UnitTests/         # xUnit v3, sin I/O
    Parquet.IntegrationTests/  # WebApplicationFactory + Testcontainers (Postgres real)
```

Reglas:
- `Core` no referencia a `Infrastructure` ni a ASP.NET. Las dependencias apuntan hacia adentro.
- Los clientes de datos externos se esconden detrás de `INbaDataProvider` (en `Core`), para poder
  cambiar de fuente o mockearla en tests.
- Errores como `ProblemDetails` (RFC 9457). Validación en el borde (endpoints).
- Endpoints agrupados por feature (`MapGroup("/api/games")`), uno por archivo.

## Frontend (`web/`)

```
web/src/
  app/            # router, providers, layout
  features/       # una carpeta por feature: games/, standings/, players/, legacy/ ...
    games/
      api.ts      # hooks de TanStack Query
      components/
      GamesPage.tsx
  shared/
    api/          # cliente HTTP; generated/ = tipos de openapi-typescript (bloqueado por hook)
    ui/           # componentes base del design system
    styles/       # tokens (colores, tipografía, espaciado)
```

Reglas:
- Tipos de la API generados desde `contracts/openapi.yaml` (`npm run gen:api`).
- Datos remotos solo vía TanStack Query; nada de `fetch` suelto en componentes.
- Visualizaciones (mapa de tiros, gráficos) en SVG con d3-scale/d3-shape, siguiendo la skill `dataviz`.
- Diseño: skills `impeccable`, `design-taste-frontend`, `emil-design-eng`. Identidad documentada en `web/DESIGN.md`.

## Datos

Ver [ADR 0002](adr/0002-nba-data-source.md). Modelo inicial: `Team`, `Player`, `Game`, `PlayerGameStat`,
`Shot`, `StandingSnapshot`. La ingesta es idempotente (upsert por id externo).

# Parquet API

Backend .NET 10 (Minimal APIs + EF Core/Npgsql). Capas: `Parquet.Api` -> `Parquet.Core` <- `Parquet.Infrastructure`.
El contrato manda: `../contracts/openapi.yaml`.

## Requisitos

- .NET SDK 10
- Docker (Postgres local y tests de integración)

## Compilar y testear

Desde `api/` (el `global.json` de la raíz activa el runner de xUnit v3 / Microsoft.Testing.Platform):

```powershell
dotnet build
dotnet test
dotnet format --verify-no-changes
```

Desde la raíz del repo: `dotnet test --solution api/Parquet.slnx`.

```powershell
```

Los tests de integración levantan su propio Postgres con Testcontainers: necesitan Docker corriendo.
Si no está, fallan con un mensaje claro (no se saltean).

## Correr

```powershell
docker run --rm -d --name parquet-pg -p 15432:5432 -e POSTGRES_PASSWORD=local -e POSTGRES_DB=celtics postgres:17-alpine
$env:ConnectionStrings__Celtics = "Host=localhost;Port=15432;Database=celtics;Username=postgres;Password=local"
dotnet run --project src/Parquet.Api
curl http://localhost:5080/health
```

Sin `ConnectionStrings__Celtics` la API arranca y `/health` responde 503 (el log explica qué falta).

## Configuración

| Clave | Variable de entorno | Default |
|---|---|---|
| `ConnectionStrings:Celtics` | `ConnectionStrings__Celtics` | (obligatoria) |
| `Cors:AllowedOrigins` | `Cors__AllowedOrigins__0`, `__1`... | `http://localhost:5173` |

## Endpoints

- `GET /health` -> `{ "status": "Healthy|Degraded|Unhealthy", "database": "Healthy|Unhealthy" }`.
  200 si la base responde; 503 con el mismo cuerpo (`Unhealthy`/`Unhealthy`) si no.
- `GET /openapi/v1.json` (solo en Development).

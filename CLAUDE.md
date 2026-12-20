# Parquet — Celtics hub

Proyecto personal que une programación y los Boston Celtics: un panel de temporada (partidos, tabla,
jugadores, mapas de tiro), una historia interactiva de los títulos y, más adelante, un modelo de predicción.
Roadmap por fases en [docs/roadmap.md](docs/roadmap.md). Arquitectura en [docs/architecture.md](docs/architecture.md).

## Stack

| Capa | Tecnología | Carpeta |
|---|---|---|
| Frontend | React 19 + Vite + TypeScript (strict), TanStack Query, React Router | `web/` |
| Backend | .NET 10, ASP.NET Core Minimal APIs, EF Core + Npgsql | `api/` |
| Base de datos | PostgreSQL 17 (Docker) | `docker-compose.yml` |
| Contrato | OpenAPI 3.1 — **fuente de verdad** entre front y back | `contracts/openapi.yaml` |
| Tests | xUnit v3 + Testcontainers (back), Vitest + Testing Library (front), Playwright (e2e), Postman (API) | junto a cada proyecto |
| CI | GitHub Actions | `.github/workflows/` |

## Cómo trabaja este repo: orquestador + especialistas

La **sesión principal (Opus) es el orquestador**. No escribe features grandes por su cuenta: planifica,
reparte a los subagentes de `.claude/agents/`, revisa lo que devuelven y decide.

| Agente | Modelo | Dueño de | Nunca toca |
|---|---|---|---|
| `frontend-dev` | Sonnet | `web/` | `api/`, `contracts/` (propone cambios, no los aplica) |
| `backend-dev` | Sonnet | `api/` (código y tests unitarios) | `web/` |
| `qa-tester` | Sonnet | tests de integración, e2e, colecciones Postman | código de producción (reporta bugs, no los arregla) |
| `devops` | Sonnet | Docker, `docker-compose.yml`, `.github/`, scripts | lógica de negocio |
| `reviewer` | Sonnet | nada: solo lee y reporta mejoras | todo (read-only) |

### Ciclo de una tarea (protocolo del orquestador)

1. **Tomar la tarjeta** de Trello (tablero "Parquet — Celtics hub"), moverla a *En curso*.
2. **Contrato primero**: si la tarea cruza front y back, el orquestador actualiza `contracts/openapi.yaml`
   antes de delegar. Front y back trabajan en paralelo contra ese contrato.
3. **Delegar** con un brief autocontenido: objetivo, archivos/área, criterios de aceptación, qué NO tocar.
   Tareas independientes de front y back se lanzan en paralelo.
4. **QA**: `qa-tester` escribe/corre tests de integración y e2e sobre lo entregado.
5. **Review**: `reviewer` audita el diff. Los hallazgos vuelven al agente dueño del área.
6. **Verificar** (el orquestador): build + tests verdes, y la app corriendo si hay UI.
7. **Cerrar**: push de la rama `feature/PQ-<n>-...`, tarjeta a *Revisión* con el título y la descripción del PR
   hacia `develop`. El humano abre el PR, lo aprueba y hace el *Squash and merge*.

### Tablero de Trello

- URL: https://trello.com/b/ZQjL0IDd/parquet-celtics-hub
- Board ARI: `ari:cloud:trello::board/workspace/69810746cbd1d163d442b75b/6b272a2c9d815b91185ce68d`
- Listas (ARI `ari:cloud:trello::list/workspace/69810746cbd1d163d442b75b/<id>`):
  Backlog `6b272a3c989e6b827a74ff90` · Próximo `6b272a3c78898d83277fbaf9` · En curso `6b272a3dfee4dc4393ee9a98`
  · Revisión `6b272a3d0f265fac30125177` · Hecho `6b272a3e3ab95f1ff216882f`
- Etiquetas = agente dueño (frontend-dev, backend-dev, qa-tester, devops, reviewer).
- Solo el orquestador mueve tarjetas. Al cerrar una tarea, comentá en la tarjeta qué se hizo y la rama.

### Definition of Done

- Build sin warnings (`TreatWarningsAsErrors` en .NET, `tsc --noEmit` y ESLint sin errores en web).
- Tests nuevos para la lógica nueva; toda la suite en verde.
- El código respeta el contrato OpenAPI (los tipos del front se generan desde él, no se escriben a mano).
- UI: responsive, accesible (teclado + contraste AA), estados de carga/vacío/error.
- Sin secretos en el repo. Configuración por variables de entorno.

## Convenciones

- **Idioma**: código, identificadores y nombres de archivos en inglés (el dominio NBA ya es inglés: `Game`,
  `Player`, `Standings`). Commits, PRs, docs y comunicación en español.
- **Decisiones**: toda decisión de arquitectura va como ADR en `docs/adr/NNNN-titulo.md`.
- **Datos NBA**: nunca se llama a la fuente externa desde el request del usuario. Un job de ingesta guarda en
  Postgres y la API sirve desde ahí (ver ADR 0002).
- **Marca**: se usan los colores del equipo, no el logo oficial ni otros assets con copyright.

## Git

### Ramas

| Rama | Para qué | Cómo entra el código |
|---|---|---|
| `main` | Versión estable | Solo desde `develop` al cerrar una fase, con **merge commit** (sin squash) y etiqueta (`v0.1.0`, ...) |
| `develop` | Integración (rama por defecto) | Solo por PR aprobado y con el CI en verde, con **Squash and merge** |
| `feature/PQ-<n>-<descripcion>` | Una tarjeta de Trello | Commits del agente dueño de la tarjeta |
| `chore/<descripcion>`, `hotfix/<descripcion>` | Mantenimiento del repo / corrección urgente sobre `main` | Igual que `feature/*` |

- **Nunca** se commitea ni se pushea a `main` ni a `develop` directamente, y nunca push forzado.
- Toda rama nace de `develop` actualizado (`git fetch origin && git switch -c feature/... origin/develop`).
- `PQ-<n>` es el número de la tarjeta de Trello (el que aparece en su URL: `trello.com/c/xxxx/2-...` → `PQ-2`).
- Nombre: ID y dos a cuatro palabras en minúscula, sin tildes, separadas por guiones. Ej.: `feature/PQ-2-scaffold-api`.
- Si varios agentes trabajan a la vez, cada uno en su propio worktree y su propia rama.

### Commits

```
tipo(alcance): descripción en imperativo [PQ-n]
```

- Tipos: `feat`, `fix`, `refactor`, `test`, `docs`, `style`, `chore`, `ci`.
- Alcances: `api`, `web`, `e2e`, `ci`, `docker`, `contrato`, `docs`, o la feature (`partidos`, `tabla`, `jugadores`,
  `tiros`, `ingesta`, ...).
- En español, imperativo, minúscula, sin punto final, menos de 72 caracteres contando el `[PQ-n]`.
- Un commit, un cambio lógico. Nunca secretos.
- Ej.: `feat(api): crear la solución con health check [PQ-2]`.

### Pull requests

- Uno por tarjeta, de su rama hacia `develop`. Título con el mismo formato que los commits (el squash lo usa como
  mensaje final).
- Descripción en este orden, solo las secciones con contenido: **Qué hace** (con el enlace a la tarjeta),
  **Decisiones**, **Cómo probar**, **Pendiente**.
- Lo integra el humano con *Squash and merge* después de aprobarlo y con el CI en verde. Después se borra la rama.

## Comandos

```powershell
docker compose up -d db          # Postgres local (requiere .env, ver .env.example)
dotnet test api                  # tests backend
npm --prefix web run dev         # frontend en http://localhost:5173
npm --prefix web run test        # tests unitarios front
npm --prefix web run e2e         # Playwright
```

(Los proyectos `api/` y `web/` se crean en la Fase 0; actualizar esta sección si cambian.)

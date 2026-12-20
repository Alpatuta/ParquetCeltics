# Parquet web

App web de Parquet: React 19, Vite, TypeScript estricto, React Router 7 y TanStack Query.

## Requisitos

Node 24 y npm.

## Comandos

```bash
npm install          # instala dependencias
npm run dev          # http://localhost:5173
npm run build        # typecheck + build de producción
npm run preview      # sirve el build
npm run lint         # ESLint
npm run format       # Prettier (escribe)
npm run format:check # Prettier (solo verifica)
npm run typecheck    # tsc -b --noEmit
npm run test         # Vitest (una pasada)
npm run test:watch   # Vitest en modo watch
npm run gen:api      # regenera src/shared/api/generated/schema.d.ts desde ../contracts/openapi.yaml
```

## Configuración

`VITE_API_BASE_URL` define la URL de la API (por defecto `http://localhost:5080`, ver `.env.example`
en la raíz). El backend ya habilita CORS para `http://localhost:5173`,
así que no hace falta un proxy en Vite.

## Versiones fijadas

- **TypeScript 5.9** (no 6): `openapi-typescript` 7 declara `typescript@^5` como peer dependency.
- **ESLint 9** (no 10): `eslint-plugin-jsx-a11y` 6.10 solo soporta hasta ESLint 9.
- **React Router 7** (no 8), como pide la tarjeta PQ-3.
- **Node >= 24** (`engines` y `.nvmrc`).

Revisar cuando esas dependencias publiquen soporte.

## Estructura

Ver [docs/architecture.md](../docs/architecture.md). Los tipos de `src/shared/api/generated/` se generan,
no se editan a mano.

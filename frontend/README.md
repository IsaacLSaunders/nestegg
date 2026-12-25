# Nestegg frontend

The Vue 3 + TypeScript single-page app for Nestegg. It talks to the Symfony API under `/api`.
All projection math lives in the backend, never here, per
[ADR-0001](../docs/adr/0001-backend-only-projection-engine.md).

## Running

Normally you run it with the rest of the stack, from the repo root:

```sh
make up
```

The app is then at http://localhost:5173.

To run it standalone, you need Node `^22.18.0 || >=24.12.0` and the API already running at the proxy target
(below). Then, from `frontend/`:

```sh
npm install
npm run dev
```

The dev server proxies `/api` to `VITE_API_PROXY_TARGET` (default `http://localhost:8000`):

```sh
VITE_API_PROXY_TARGET=http://localhost:9000 npm run dev
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | start the Vite dev server |
| `npm run build` | type-check and build for production |
| `npm run type-check` | check types with `vue-tsc` |
| `npm run lint:check` | run oxlint and ESLint on `src/` without changing files |
| `npm run lint` | run oxlint and ESLint, fixing what they can |
| `npm run test:unit` | run the Vitest tests (add `-- --run` to skip watch mode) |
| `npm run format` | format `src/` with Prettier |

## Layout

- `src/api`: HTTP client for the backend and the API's TypeScript types
- `src/stores`: Pinia stores for the signed-in user and portfolios
- `src/lib`: helpers for formatting, account payloads, chart options and debounced requests
- `src/components`: reusable components (account form, ledger chart, percent input)
- `src/views`: one component per page
- `src/router`: route table and the sign-in guard

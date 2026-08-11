# IRP System

Internship Reporting Portal for BISTEC Hearts Academy — spec-first monorepo.

```
spec/openapi.yaml     API contract (source of truth)
apps/web               React + TypeScript frontend (Vite)
apps/api               Fastify + TypeScript API, validated against spec/openapi.yaml
packages/types         Generated TypeScript types (openapi-typescript)
packages/client        Typed fetch SDK consumed by apps/web
infra/main.bicep       Starting point for Azure infra (not wired into CI/CD yet)
```

## Getting started

```bash
npm install
npm run generate:types      # generate packages/types from spec/openapi.yaml
npm run build -w packages/client
npm run dev                 # runs apps/api and apps/web together
```

- API: http://localhost:4000
- Web: http://localhost:5173 (set `VITE_API_URL` to point elsewhere)

## Scripts

- `npm run lint:spec` — lint `spec/openapi.yaml` with `@redocly/cli`
- `npm run generate:types` — regenerate `packages/types` from the spec
- `npm run build` — build all workspaces
- `npm test` — run all workspace test suites

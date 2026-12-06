# ts-canvas-lms-api
Starter scaffold for a typed Canvas LMS REST API client.

## Setup
Requires Node.js 22+ and npm.
```sh
npm install
npm run typecheck
npm test
npm run lint
npm run build
```

## OpenCode
Run `opencode` from the repository root, then `/implement-resource courses` or `/audit-resource courses`.

## Status
The shared HTTP client provides bearer authentication, JSON and query handling, Canvas Link pagination, request pacing and safe HTTP errors. Resource methods and generated OpenAPI types remain to be implemented. Coverage is an initial inventory, not a complete API catalog. The package is private until you deliberately configure publishing. See docs/architecture.md and AGENTS.md.

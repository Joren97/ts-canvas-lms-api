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
The shared HTTP client provides bearer authentication, JSON and query handling, Canvas Link pagination, request pacing and safe HTTP errors. The `courses.list()` endpoint is implemented; other resource methods and generated OpenAPI types remain to be implemented. Coverage is an initial inventory, not a complete API catalog. The package is private until you deliberately configure publishing. See docs/architecture.md and AGENTS.md.

## List your courses
`CanvasClient` exposes `courses.list()` as an async iterator. It follows Canvas pagination automatically:

```ts
import { CanvasClient } from 'ts-canvas-lms-api';

const canvas = new CanvasClient({
  baseUrl: process.env.CANVAS_BASE_URL!,
  accessToken: process.env.CANVAS_TOKEN!,
});

for await (const course of canvas.courses.list({ enrollment_state: 'active' })) {
  console.log(course.id, course.name);
}
```

The supported filters and response fields are documented in the [Courses API](https://developerdocs.instructure.com/services/canvas/resources/courses#method.courses.index). Set the environment variables locally; never commit an access token.

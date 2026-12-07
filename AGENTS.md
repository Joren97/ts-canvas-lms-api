# ts-canvas-lms-api
Build a strict TypeScript REST client, independent of YAML automation.
Read docs/architecture.md, docs/conventions.md and docs/references/canvas-api.md before implementation.
Never invent endpoints or types. Verify against official documentation and source when needed.
Centralize authentication, HTTP errors, pagination and rate limiting. Never leak tokens or follow cross-origin pagination links. Do not retry unsafe writes automatically.
Use mocked HTTP tests for unit testing. Use integration tests for end-to-end testing. Do not use real tokens or make real requests in unit tests. Use a separate test account for integration tests where credentials are stored in a .env file. Do not commit .env files or real tokens to source control.
Update coverage and public exports. Run npm run typecheck, npm run lint, npm test and npm run build; report failures and unresolved discrepancies.

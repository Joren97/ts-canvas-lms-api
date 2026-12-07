# Architecture
CanvasClient exposes resource-specific methods backed by a shared HttpClient. Keep request and response types near their resources; export public types from src/index.ts. Keep YAML automation in a separate package.
Foundation: native `fetch`, bearer authentication, JSON request/response handling, HTTP errors, query parameters, Link-header pagination and request pacing. `HttpClient` is the shared boundary for these concerns; it rejects cross-origin URLs and redirects before credentials can leave the Canvas origin. It does not automatically retry requests.
Prefer generated types when a verified OpenAPI specification is available; keep ergonomic resource wrappers handwritten.

## Shared client behavior

`CanvasClient` accepts an HTTPS `baseUrl`, an `accessToken`, and optional injected `fetch` and `maxRequestsPerSecond` (default 10). `HttpClient.request` serializes plain-object bodies as JSON; `HttpClient.get<T>` parses a JSON response; `HttpClient.paginate<T>` yields entries from JSON arrays while following only the `rel="next"` URL from Canvas's opaque `Link` header. Query values support scalar values, repeated array values, and omitted null/undefined values.

The client sends credentials only in the Bearer authorization header, never in URLs or errors. Redirects are rejected. Pagination targets must share the configured origin and base-path boundary. File uploads are a documented exception: uploaded bytes and Canvas-issued form parameters are sent to the signed upload URL without authorization, then the success location is accepted only if it is inside the configured Canvas origin and base-path boundary. Non-success responses raise `CanvasError` with status, status text, request ID, and parsed `Retry-After` delay when present; response bodies and credentials are not included. Requests are paced sequentially and unsafe writes are never retried. Canvas may return JSON; callers can request string IDs with `Accept: application/json+canvas-string-ids`.

Foundation behavior is covered with mocked fetch tests; no Canvas tenant or student data is used. Individual resources remain unimplemented and planned in `api-coverage.yml`.

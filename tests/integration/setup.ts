import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CanvasClient } from '../../src/index.js';

/** Load the project-local .env without overwriting values supplied by the shell. */
export function loadLocalEnv(): void {
  let contents: string;
  try {
    contents = readFileSync(resolve(process.cwd(), '.env'), 'utf8');
  } catch {
    return;
  }

  for (const line of contents.split(/\r?\n/u)) {
    const match = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/u.exec(line);
    if (!match) continue;
    const key = match[1];
    let value = match[2] ?? '';
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/u, '');
    }
    if (key && process.env[key] === undefined) process.env[key] = value;
  }
}

loadLocalEnv();

export const integrationEnabled = process.env.RUN_CANVAS_INTEGRATION === 'true';

export function getCanvasCredentials(): { baseUrl: string; accessToken: string } {
  const baseUrl = process.env.CANVAS_BASE_URL;
  const accessToken = process.env.CANVAS_ACCESS_TOKEN;
  if (!baseUrl || !accessToken) {
    throw new Error('Set CANVAS_BASE_URL and CANVAS_ACCESS_TOKEN in .env to run integration tests.');
  }
  return { baseUrl, accessToken };
}

/** Create an integration client, optionally logging sanitized request outcomes. */
export function createIntegrationClient(): CanvasClient {
  const credentials = getCanvasCredentials();
  const fetcher = globalThis.fetch;
  const loggingEnabled = process.env.CANVAS_TEST_LOGGING === 'true';
  const fetch: typeof globalThis.fetch = async (input, init) => {
    const requestUrl = input instanceof Request ? input.url : String(input);
    const method = (init?.method ?? (input instanceof Request ? input.method : 'GET')).toUpperCase();
    const path = new URL(requestUrl).pathname;
    const startedAt = Date.now();

    if (loggingEnabled) console.info(`[canvas-integration] START ${method} ${path}`);
    try {
      const response = await fetcher(input, init);
      if (loggingEnabled) {
        const duration = Date.now() - startedAt;
        const requestId = response.headers.get('X-Request-Id');
        const details = `status=${response.status} duration_ms=${duration}${requestId ? ` request_id=${requestId}` : ''}`;
        if (response.ok) console.info(`[canvas-integration] OK ${method} ${path} ${details}`);
        else console.error(`[canvas-integration] FAIL ${method} ${path} ${details}`);
      }
      return response;
    } catch (error) {
      if (loggingEnabled) {
        const duration = Date.now() - startedAt;
        const errorType = error instanceof Error ? error.name : 'UnknownError';
        console.error(`[canvas-integration] FAIL ${method} ${path} duration_ms=${duration} error=${errorType}`);
      }
      throw error;
    }
  };

  return new CanvasClient({ ...credentials, fetch });
}

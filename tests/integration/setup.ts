import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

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

import { afterEach, describe, expect, it, vi } from 'vitest';
import { createIntegrationClient } from './setup.js';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('integration request logging', () => {
  it('logs sanitized success and HTTP failure outcomes when enabled', async () => {
    vi.stubEnv('CANVAS_BASE_URL', 'https://canvas.example.edu');
    vi.stubEnv('CANVAS_ACCESS_TOKEN', 'never-log-this-token');
    vi.stubEnv('CANVAS_TEST_LOGGING', 'true');
    const fetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(new Response('{"id":1,"name":"Course"}'))
      .mockResolvedValueOnce(new Response('sensitive response content', {
        status: 403, statusText: 'Forbidden', headers: { 'X-Request-Id': 'request-123' },
      }));
    vi.stubGlobal('fetch', fetch);
    const info = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const canvas = createIntegrationClient();

    await canvas.courses.get(42, { include: ['term'] });
    await expect(canvas.courses.get(43)).rejects.toThrow();

    const logged = [...info.mock.calls, ...error.mock.calls].flat().join('\n');
    expect(logged).toContain('START GET /api/v1/courses/42');
    expect(logged).toContain('OK GET /api/v1/courses/42 status=200 duration_ms=');
    expect(logged).toContain('FAIL GET /api/v1/courses/43 status=403 duration_ms=');
    expect(logged).toContain('request_id=request-123');
    expect(logged).not.toContain('never-log-this-token');
    expect(logged).not.toContain('sensitive response content');
  });
});

import { afterEach, describe, expect, it, vi } from 'vitest';
import { CanvasClient, CanvasError, HttpClient } from '../src/index.js';

const options = { baseUrl: 'https://canvas.example.edu', accessToken: 'secret-token' };

afterEach(() => vi.unstubAllGlobals());

describe('shared Canvas HTTP client', () => {
  it('requires HTTPS and validates tokens', () => {
    expect(() => new CanvasClient({ ...options, baseUrl: 'http://canvas.example.edu' })).toThrow();
    expect(() => new CanvasClient({ ...options, accessToken: '' })).toThrow();
  });

  it('serializes query values and JSON request bodies with bearer auth', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response('{"ok":true}'));
    const http = new HttpClient({ ...options, fetch });
    await expect(http.get<{ ok: boolean }>('/api/v1/courses', { search_term: 'a b', include: ['teachers', 'tabs'], active: true, skip: undefined }))
      .resolves.toEqual({ ok: true });
    const [url, init] = fetch.mock.calls[0]!;
    expect(String(url)).toContain('search_term=a+b');
    expect(String(url)).toContain('include=teachers');
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer secret-token');
    expect(String(url)).not.toContain('secret-token');
    await http.request('/api/v1/courses', { method: 'POST', body: { name: 'Course' } });
    expect(fetch.mock.calls[1]?.[1]?.body).toBe('{"name":"Course"}');
  });

  it('rejects cross-origin URLs and redirects', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>();
    const http = new HttpClient({ ...options, fetch });
    await expect(http.request('https://evil.example/api/v1/courses')).rejects.toThrow('Untrusted');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('exposes safe error metadata without leaking credentials', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response('secret body', {
      status: 429, statusText: 'Too Many Requests', headers: { 'Retry-After': '2', 'X-Request-Id': 'req-1' },
    }));
    const http = new HttpClient({ ...options, fetch });
    await expect(http.get('/api/v1/courses')).rejects.toMatchObject<Partial<CanvasError>>({
      status: 429, statusText: 'Too Many Requests', requestId: 'req-1', retryAfter: 2000,
    });
    try { await http.get('/api/v1/courses'); } catch (error) {
      expect(String(error)).not.toContain('secret-token');
      expect(String(error)).not.toContain('secret body');
    }
  });

  it('follows opaque same-origin Link pagination', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(new Response('[1,2]', { headers: { Link: '<https://canvas.example.edu/api/v1/courses?opaque=next>; rel="next"' } }))
      .mockResolvedValueOnce(new Response('[3]'));
    const http = new HttpClient({ ...options, fetch });
    const values: number[] = [];
    for await (const value of http.paginate<number>('/api/v1/courses', { per_page: 2 })) values.push(value);
    expect(values).toEqual([1, 2, 3]);
    expect(String(fetch.mock.calls[1]?.[0])).toBe('https://canvas.example.edu/api/v1/courses?opaque=next');
  });

  it('rejects cross-origin pagination before sending credentials', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response('[]', {
      headers: { Link: '<https://evil.example/api/v1/courses?page=2>; rel="next"' },
    }));
    const http = new HttpClient({ ...options, fetch });
    const iterator = http.paginate('/api/v1/courses');
    await expect(iterator.next()).rejects.toThrow('Untrusted Canvas pagination URL');
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});

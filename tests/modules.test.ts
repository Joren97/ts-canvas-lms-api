import { describe, expect, it, vi } from 'vitest';
import { CanvasClient, CanvasError } from '../src/index.js';

const options = { baseUrl: 'https://canvas.example.edu', accessToken: 'secret-token' };

describe('modules.create', () => {
  it('posts the documented module fields and returns the created module', async () => {
    const module = {
      name: 'Week 1',
      position: 2,
      unlock_at: '2027-01-15T00:00:00Z',
      require_sequential_progress: true,
      requirement_type: 'all' as const,
      prerequisite_module_ids: [101, '102'],
      publish_final_grade: false,
    };
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response(JSON.stringify({
      id: 123, name: 'Week 1', position: 2, workflow_state: 'active',
    })));
    const canvas = new CanvasClient({ ...options, fetch });

    await expect(canvas.modules.create(42, module)).resolves.toMatchObject({
      id: 123, name: 'Week 1', workflow_state: 'active',
    });

    const [input, init] = fetch.mock.calls[0] ?? [];
    expect(new URL(String(input)).pathname).toBe('/api/v1/courses/42/modules');
    expect(init?.method).toBe('POST');
    expect(new Headers(init?.headers).get('Content-Type')).toBe('application/json');
    expect(JSON.parse(String(init?.body))).toEqual({ module });
  });

  it('encodes the course identifier as a single path segment', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response('{"id":1,"name":"Module"}'));
    const canvas = new CanvasClient({ ...options, fetch });
    await canvas.modules.create('course/42', { name: 'Module' });
    expect(new URL(String(fetch.mock.calls[0]?.[0])).pathname).toBe('/api/v1/courses/course%2F42/modules');
  });

  it('surfaces Canvas API errors without retrying the write', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response('ignored', {
      status: 403, statusText: 'Forbidden',
    }));
    const canvas = new CanvasClient({ ...options, fetch });
    await expect(canvas.modules.create(42, { name: 'Module' })).rejects.toBeInstanceOf(CanvasError);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});

describe('modules.createItem', () => {
  it('posts the documented module item and returns the created item', async () => {
    const moduleItem = {
      title: 'External lesson',
      type: 'ExternalTool' as const,
      content_id: 10,
      external_url: 'https://tools.example.edu/lesson',
      position: 2,
      indent: 1,
      new_tab: true,
      iframe: { width: 800, height: 600 },
      completion_requirement: { type: 'min_score' as const, min_score: 75 },
    };
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response(JSON.stringify({
      id: 456, module_id: 123, title: 'External lesson', position: 2, indent: 1, type: 'ExternalTool',
      content_id: 10, html_url: 'https://canvas.example.edu/courses/42/modules/items/456',
      external_url: 'https://tools.example.edu/lesson', new_tab: true,
    })));
    const canvas = new CanvasClient({ ...options, fetch });

    await expect(canvas.modules.createItem(42, 123, moduleItem)).resolves.toMatchObject({
      id: 456, module_id: 123, title: 'External lesson', type: 'ExternalTool',
    });

    const [input, init] = fetch.mock.calls[0] ?? [];
    expect(new URL(String(input)).pathname).toBe('/api/v1/courses/42/modules/123/items');
    expect(init?.method).toBe('POST');
    expect(new Headers(init?.headers).get('Content-Type')).toBe('application/json');
    expect(JSON.parse(String(init?.body))).toEqual({ module_item: moduleItem });
  });

  it('encodes course and module identifiers as single path segments', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response(JSON.stringify({
      id: 1, module_id: 2, title: 'Page', position: 1, indent: 0, type: 'Page',
      page_url: 'course-overview', html_url: 'https://canvas.example.edu/courses/1/modules/items/1',
    })));
    const canvas = new CanvasClient({ ...options, fetch });
    await canvas.modules.createItem('course/42', 'module/123', {
      type: 'Page', title: 'Page', page_url: 'course-overview',
    });
    expect(new URL(String(fetch.mock.calls[0]?.[0])).pathname)
      .toBe('/api/v1/courses/course%2F42/modules/module%2F123/items');
  });

  it('surfaces Canvas API errors without retrying the write', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response('ignored', {
      status: 422, statusText: 'Unprocessable Entity',
    }));
    const canvas = new CanvasClient({ ...options, fetch });
    await expect(canvas.modules.createItem(42, 123, {
      type: 'SubHeader', title: 'Section',
    })).rejects.toBeInstanceOf(CanvasError);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});

import { describe, expect, it, vi } from 'vitest';
import { CanvasClient, CanvasError } from '../src/index.js';

const options = { baseUrl: 'https://canvas.example.edu', accessToken: 'secret-token' };

describe('courses.list', () => {
  it('sends documented filters and gathers every page', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(new Response('[{"id":1,"name":"One"}]', {
        headers: { Link: '<https://canvas.example.edu/api/v1/courses?page=opaque>; rel="next"' },
      }))
      .mockResolvedValueOnce(new Response('[{"id":2,"name":"Two"}]'));
    const canvas = new CanvasClient({ ...options, fetch });
    const courses = [];

    for await (const course of canvas.courses.list({
      enrollment_type: 'teacher',
      enrollment_role_id: 7,
      enrollment_state: 'active',
      exclude_blueprint_courses: true,
      include: ['term', 'teachers'],
      state: ['available', 'completed'],
      per_page: 50,
    })) courses.push(course);

    expect(courses).toEqual([{ id: 1, name: 'One' }, { id: 2, name: 'Two' }]);
    const firstUrl = new URL(String(fetch.mock.calls[0]?.[0]));
    expect(firstUrl.pathname).toBe('/api/v1/courses');
    expect(firstUrl.searchParams.get('enrollment_type')).toBe('teacher');
    expect(firstUrl.searchParams.get('enrollment_role_id')).toBe('7');
    expect(firstUrl.searchParams.get('enrollment_state')).toBe('active');
    expect(firstUrl.searchParams.get('exclude_blueprint_courses')).toBe('true');
    expect(firstUrl.searchParams.getAll('include[]')).toEqual(['term', 'teachers']);
    expect(firstUrl.searchParams.getAll('state[]')).toEqual(['available', 'completed']);
    expect(firstUrl.searchParams.get('per_page')).toBe('50');
    expect(String(fetch.mock.calls[1]?.[0])).toBe('https://canvas.example.edu/api/v1/courses?page=opaque');
  });

  it('returns an empty result for an empty response', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response('[]'));
    const canvas = new CanvasClient({ ...options, fetch });
    const courses = [];
    for await (const course of canvas.courses.list()) courses.push(course);
    expect(courses).toEqual([]);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('surfaces Canvas API errors', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response('ignored', {
      status: 403, statusText: 'Forbidden', headers: { 'X-Request-Id': 'request-1' },
    }));
    const canvas = new CanvasClient({ ...options, fetch });
    const iterator = canvas.courses.list();
    await expect(iterator.next()).rejects.toMatchObject<Partial<CanvasError>>({
      status: 403,
      statusText: 'Forbidden',
      requestId: 'request-1',
    });
  });
});

describe('courses.get', () => {
  it('requests a single course with documented include and teacher_limit parameters', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response('{"id":42,"name":"Example"}'));
    const canvas = new CanvasClient({ ...options, fetch });

    await expect(canvas.courses.get(42, {
      include: ['permissions', 'course_image', 'all_courses'],
      teacher_limit: 3,
    })).resolves.toEqual({ id: 42, name: 'Example' });

    const [input, init] = fetch.mock.calls[0] ?? [];
    const url = new URL(String(input));
    expect(url.pathname).toBe('/api/v1/courses/42');
    expect(url.searchParams.getAll('include[]')).toEqual(['permissions', 'course_image', 'all_courses']);
    expect(url.searchParams.get('teacher_limit')).toBe('3');
    expect(init?.method).toBe('GET');
  });

  it('encodes SIS-style identifiers as a single path segment', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response('{"id":42,"name":"Example"}'));
    const canvas = new CanvasClient({ ...options, fetch });
    await canvas.courses.get('sis_course_id:course/42');
    expect(new URL(String(fetch.mock.calls[0]?.[0])).pathname).toBe('/api/v1/courses/sis_course_id%3Acourse%2F42');
  });
});

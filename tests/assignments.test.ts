import { describe, expect, it, vi } from 'vitest';
import { CanvasClient, CanvasError } from '../src/index.js';

const options = { baseUrl: 'https://canvas.example.edu', accessToken: 'secret-token' };

describe('assignments.create', () => {
  it('posts the documented assignment fields and returns the created assignment', async () => {
    const assignment = {
      name: 'Research paper',
      description: '<p>Submit your paper.</p>',
      submission_types: ['online_upload', 'online_text_entry'] as const,
      allowed_extensions: ['pdf', 'docx'],
      points_possible: 50,
      grading_type: 'points' as const,
      due_at: '2027-03-01T23:59:00Z',
      assignment_group_id: 7,
      peer_reviews: true,
      automatic_peer_reviews: true,
      peer_review: { points_possible: 5, grading_type: 'points' as const },
    };
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response(JSON.stringify({
      id: 321, name: 'Research paper', course_id: 42, points_possible: 50,
      submission_types: ['online_upload', 'online_text_entry'], grading_type: 'points',
    })));
    const canvas = new CanvasClient({ ...options, fetch });

    await expect(canvas.assignments.create(42, assignment)).resolves.toMatchObject({
      id: 321, name: 'Research paper', course_id: 42, points_possible: 50,
    });

    const [input, init] = fetch.mock.calls[0] ?? [];
    expect(new URL(String(input)).pathname).toBe('/api/v1/courses/42/assignments');
    expect(init?.method).toBe('POST');
    expect(new Headers(init?.headers).get('Content-Type')).toBe('application/json');
    expect(JSON.parse(String(init?.body))).toEqual({ assignment });
  });

  it('encodes the course identifier as a single path segment', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response('{"id":1,"name":"Assignment"}'));
    const canvas = new CanvasClient({ ...options, fetch });
    await canvas.assignments.create('course/42', { name: 'Assignment' });
    expect(new URL(String(fetch.mock.calls[0]?.[0])).pathname)
      .toBe('/api/v1/courses/course%2F42/assignments');
  });

  it('surfaces Canvas API errors without retrying the write', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response('ignored', {
      status: 422, statusText: 'Unprocessable Entity',
    }));
    const canvas = new CanvasClient({ ...options, fetch });
    await expect(canvas.assignments.create(42, { name: 'Assignment' })).rejects.toBeInstanceOf(CanvasError);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});

import { describe, expect, it, vi } from 'vitest';
import { CanvasClient, CanvasError } from '../src/index.js';

const options = { baseUrl: 'https://canvas.example.edu', accessToken: 'secret-token' };

describe('rubrics.create', () => {
  it('posts the documented rubric and association and returns the wrapped response', async () => {
    const request = {
      rubric: {
        title: 'Writing rubric',
        free_form_criterion_comments: true,
        criteria: {
          '0': {
            description: 'Evidence',
            long_description: 'Uses relevant evidence.',
            points: 5,
            criterion_use_range: false,
            ratings: [{ description: 'Strong', long_description: 'Clear support.', points: 5 }],
          },
        },
      },
      rubric_association: {
        association_id: 42,
        association_type: 'Course' as const,
        use_for_grading: false,
        hide_score_total: true,
        purpose: 'bookmark' as const,
      },
    };
    const response = {
      rubric: { id: 901, title: 'Writing rubric', context_id: 42, context_type: 'Course', points_possible: 5 },
      rubric_association: { id: 902, rubric_id: 901, association_id: 42, association_type: 'Course', purpose: 'bookmark' },
    };
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response(JSON.stringify(response)));
    const canvas = new CanvasClient({ ...options, fetch });

    await expect(canvas.rubrics.create(42, request)).resolves.toEqual(response);

    const [input, init] = fetch.mock.calls[0] ?? [];
    expect(new URL(String(input)).pathname).toBe('/api/v1/courses/42/rubrics');
    expect(init?.method).toBe('POST');
    expect(new Headers(init?.headers).get('Content-Type')).toBe('application/json');
    expect(JSON.parse(String(init?.body))).toEqual(request);
  });

  it('encodes the course identifier as a single path segment', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response(JSON.stringify({
      rubric: { id: 1, title: 'Rubric' }, rubric_association: { id: 2 },
    })));
    const canvas = new CanvasClient({ ...options, fetch });
    await canvas.rubrics.create('course/42', { rubric: { title: 'Rubric' } });
    expect(new URL(String(fetch.mock.calls[0]?.[0])).pathname).toBe('/api/v1/courses/course%2F42/rubrics');
  });

  it('surfaces Canvas API errors without retrying the write', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response('ignored', {
      status: 422, statusText: 'Unprocessable Entity',
    }));
    const canvas = new CanvasClient({ ...options, fetch });
    await expect(canvas.rubrics.create(42, { rubric: { title: 'Rubric' } })).rejects.toBeInstanceOf(CanvasError);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});

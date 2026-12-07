import { describe, expect, it, vi } from 'vitest';
import { CanvasClient, CanvasError } from '../src/index.js';

const options = { baseUrl: 'https://canvas.example.edu', accessToken: 'secret-token' };

describe('newQuizzes.create', () => {
  it('posts the documented quiz attributes and returns the created quiz', async () => {
    const quiz = {
      title: 'Unit test',
      points_possible: 20,
      grading_type: 'points' as const,
      instructions: 'Read each question carefully.',
      quiz_settings: { shuffle_answers: true, one_at_a_time_type: 'question' as const },
    };
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response(JSON.stringify({
      id: '54', title: 'Unit test', points_possible: 20, grading_type: 'points',
    })));
    const canvas = new CanvasClient({ ...options, fetch });

    await expect(canvas.newQuizzes.create(42, quiz)).resolves.toMatchObject({ id: '54', title: 'Unit test' });

    const [input, init] = fetch.mock.calls[0] ?? [];
    expect(new URL(String(input)).pathname).toBe('/api/quiz/v1/courses/42/quizzes');
    expect(init?.method).toBe('POST');
    expect(new Headers(init?.headers).get('Content-Type')).toBe('application/json');
    expect(JSON.parse(String(init?.body))).toEqual({ quiz });
  });

  it('encodes the course identifier as a single path segment', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response('{"id":1,"title":"Quiz"}'));
    const canvas = new CanvasClient({ ...options, fetch });
    await canvas.newQuizzes.create('course/42', { title: 'Quiz' });
    expect(new URL(String(fetch.mock.calls[0]?.[0])).pathname).toBe('/api/quiz/v1/courses/course%2F42/quizzes');
  });

  it('surfaces Canvas API errors without retrying the write', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response('ignored', {
      status: 422, statusText: 'Unprocessable Entity',
    }));
    const canvas = new CanvasClient({ ...options, fetch });
    await expect(canvas.newQuizzes.create(42, { title: 'Quiz' })).rejects.toBeInstanceOf(CanvasError);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});

describe('newQuizzes.createItem', () => {
  it('posts the documented QuestionItem attributes and returns the created item', async () => {
    const item = {
      position: 1,
      points_possible: 2,
      entry_type: 'Item' as const,
      entry: {
        title: 'Question 1',
        item_body: '<p>What is 2 + 2?</p>',
        interaction_type_slug: 'essay' as const,
        interaction_data: { word_limit_enabled: true },
        scoring_data: { value: '' },
        scoring_algorithm: 'None',
      },
    };
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response(JSON.stringify({
      id: '90', position: 1, points_possible: 2, entry_type: 'Item', entry: item.entry,
    })));
    const canvas = new CanvasClient({ ...options, fetch });

    await expect(canvas.newQuizzes.createItem(42, 54, item)).resolves.toMatchObject({
      id: '90', entry_type: 'Item', points_possible: 2,
    });

    const [input, init] = fetch.mock.calls[0] ?? [];
    expect(new URL(String(input)).pathname).toBe('/api/quiz/v1/courses/42/quizzes/54/items');
    expect(init?.method).toBe('POST');
    expect(new Headers(init?.headers).get('Content-Type')).toBe('application/json');
    expect(JSON.parse(String(init?.body))).toEqual({ item });
  });

  it('encodes course and assignment identifiers as single path segments', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response(JSON.stringify({ id: 1, entry_type: 'Item' })));
    const canvas = new CanvasClient({ ...options, fetch });
    await canvas.newQuizzes.createItem('course/42', 'assignment/54', {
      entry_type: 'Item',
      entry: {
        item_body: '<p>Question</p>', interaction_type_slug: 'essay', interaction_data: {},
        scoring_data: {}, scoring_algorithm: 'None',
      },
    });
    expect(new URL(String(fetch.mock.calls[0]?.[0])).pathname)
      .toBe('/api/quiz/v1/courses/course%2F42/quizzes/assignment%2F54/items');
  });

  it('surfaces Canvas API errors without retrying the write', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response('ignored', {
      status: 422, statusText: 'Unprocessable Entity',
    }));
    const canvas = new CanvasClient({ ...options, fetch });
    await expect(canvas.newQuizzes.createItem(42, 54, {
      entry_type: 'Item',
      entry: {
        item_body: '<p>Question</p>', interaction_type_slug: 'essay', interaction_data: {},
        scoring_data: {}, scoring_algorithm: 'None',
      },
    })).rejects.toBeInstanceOf(CanvasError);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});

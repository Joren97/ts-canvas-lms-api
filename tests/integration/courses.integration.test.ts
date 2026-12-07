import { describe, expect, it } from 'vitest';
import { CanvasClient } from '../../src/index.js';
import { getCanvasCredentials, integrationEnabled } from './setup.js';

const integration = integrationEnabled ? describe : describe.skip;

integration('Canvas Courses API (live)', () => {
  it('gets a course by ID', async () => {
    const courseId = process.env.COURSE_ID;
    if (!courseId) {
      throw new Error('Set COURSE_ID in .env to run the courses.get integration test.');
    }

    const canvas = new CanvasClient(getCanvasCredentials());
    const course = await canvas.courses.get(courseId);

    expect(String(course.id)).toBe(courseId);
    expect(typeof course.name).toBe('string');
  }, 60_000);

  it('lists courses visible to the authenticated user', async () => {
    const canvas = new CanvasClient(getCanvasCredentials());
    const courses = [];

    for await (const course of canvas.courses.list({ per_page: 50 })) {
      courses.push(course);
    }

    expect(Array.isArray(courses)).toBe(true);
    for (const course of courses) {
      expect(typeof course.id).toBe('number');
      expect(typeof course.name).toBe('string');
    }
  }, 60_000);
});

import type { HttpClient } from '../../client/http-client.js';
import type { Course, CourseListOptions, CourseShowOptions, QueryParams } from '../../types/index.js';

/** Methods for the Canvas Courses API. */
export class Courses {
  constructor(private readonly http: HttpClient) {}

  /**
   * List active courses for the current user, yielding every page returned by Canvas.
   * @see https://developerdocs.instructure.com/services/canvas/resources/courses#method.courses.index
   */
  list(options: CourseListOptions = {}): AsyncGenerator<Course, void, undefined> {
    const { include, state, ...params } = options;
    const query: QueryParams = {
      ...params,
      ...(include ? { 'include[]': include } : {}),
      ...(state ? { 'state[]': state } : {}),
    };
    return this.http.paginate<Course>('/api/v1/courses', query);
  }

  /**
   * Get information about a single course.
   * @see https://developerdocs.instructure.com/services/canvas/resources/courses#method.courses.show
   */
  get(courseId: string | number, options: CourseShowOptions = {}): Promise<Course> {
    const { include, ...params } = options;
    const query: QueryParams = {
      ...params,
      ...(include ? { 'include[]': include } : {}),
    };
    return this.http.get<Course>(`/api/v1/courses/${encodeURIComponent(String(courseId))}`, query);
  }
}

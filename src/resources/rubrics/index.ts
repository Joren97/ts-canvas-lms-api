import type { HttpClient } from '../../client/http-client.js';
import type { CourseRubricCreate, CreatedCourseRubric } from '../../types/index.js';

/** Methods for the Canvas Rubrics API. */
export class Rubrics {
  constructor(private readonly http: HttpClient) {}

  /**
   * Create a rubric in a course.
   * The endpoint returns both the rubric and its rubric association rather than a standalone Rubric object.
   * @see https://developerdocs.instructure.com/services/canvas/resources/rubrics#method.rubrics.create
   */
  async create(courseId: string | number, rubric: CourseRubricCreate): Promise<CreatedCourseRubric> {
    const response = await this.http.request(
      `/api/v1/courses/${encodeURIComponent(String(courseId))}/rubrics`,
      { method: 'POST', body: rubric },
    );
    return await response.json() as CreatedCourseRubric;
  }
}

import type { HttpClient } from '../../client/http-client.js';
import type { Assignment, CourseAssignmentCreate } from '../../types/index.js';

/** Methods for the Canvas Assignments API. */
export class Assignments {
  constructor(private readonly http: HttpClient) {}

  /**
   * Create an assignment in a course.
   * @see https://developerdocs.instructure.com/services/canvas/resources/assignments#method.assignments_api.create
   */
  async create(courseId: string | number, assignment: CourseAssignmentCreate): Promise<Assignment> {
    const response = await this.http.request(
      `/api/v1/courses/${encodeURIComponent(String(courseId))}/assignments`,
      { method: 'POST', body: { assignment } },
    );
    return await response.json() as Assignment;
  }
}

import type { HttpClient } from '../../client/http-client.js';
import type {
  CourseModule, CourseModuleCreate, CourseModuleItem, CourseModuleItemCreate,
} from '../../types/index.js';

/** Methods for the Canvas Modules API. */
export class Modules {
  constructor(private readonly http: HttpClient) {}

  /**
   * Create a module in a course.
   * @see https://developerdocs.instructure.com/services/canvas/resources/modules#method.context_modules_api.create
   */
  async create(courseId: string | number, module: CourseModuleCreate): Promise<CourseModule> {
    const response = await this.http.request(
      `/api/v1/courses/${encodeURIComponent(String(courseId))}/modules`,
      { method: 'POST', body: { module } },
    );
    return await response.json() as CourseModule;
  }

  /**
   * Add content to a course module.
   * @see https://developerdocs.instructure.com/services/canvas/resources/modules#method.context_module_items_api.create
   */
  async createItem(
    courseId: string | number,
    moduleId: string | number,
    moduleItem: CourseModuleItemCreate,
  ): Promise<CourseModuleItem> {
    const response = await this.http.request(
      `/api/v1/courses/${encodeURIComponent(String(courseId))}/modules/${encodeURIComponent(String(moduleId))}/items`,
      { method: 'POST', body: { module_item: moduleItem } },
    );
    return await response.json() as CourseModuleItem;
  }
}

export { CanvasClient } from './client/canvas-client.js';
export { CanvasError } from './client/errors.js';
export { HttpClient } from './client/http-client.js';
export { getNextPage } from './client/pagination.js';
export { Courses } from './resources/courses/index.js';
export type {
  CanvasClientOptions, QueryParams, QueryValue, Course, CourseListOptions, CourseShowOptions,
  CourseEnrollmentType, CourseEnrollmentState, CourseState, CourseInclude, CourseShowInclude,
} from './types/index.js';
export type { RequestOptions } from './client/http-client.js';

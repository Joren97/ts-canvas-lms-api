import { HttpClient } from './http-client.js';
import type { CanvasClientOptions } from '../types/index.js';
import { Courses } from '../resources/courses/index.js';
export class CanvasClient {
  readonly http: HttpClient;
  readonly courses: Courses;
  constructor(options: CanvasClientOptions) {
    this.http = new HttpClient(options);
    this.courses = new Courses(this.http);
  }
}

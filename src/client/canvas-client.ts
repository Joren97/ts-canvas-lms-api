import { HttpClient } from './http-client.js';
import type { CanvasClientOptions } from '../types/index.js';
import { Courses } from '../resources/courses/index.js';
import { NewQuizzes } from '../resources/new-quizzes/index.js';
import { Files } from '../resources/files/index.js';
import { Modules } from '../resources/modules/index.js';
import { Rubrics } from '../resources/rubrics/index.js';
import { Assignments } from '../resources/assignments/index.js';
export class CanvasClient {
  readonly http: HttpClient;
  readonly courses: Courses;
  readonly newQuizzes: NewQuizzes;
  readonly files: Files;
  readonly modules: Modules;
  readonly rubrics: Rubrics;
  readonly assignments: Assignments;
  constructor(options: CanvasClientOptions) {
    this.http = new HttpClient(options);
    this.courses = new Courses(this.http);
    this.newQuizzes = new NewQuizzes(this.http);
    this.files = new Files(this.http);
    this.modules = new Modules(this.http);
    this.rubrics = new Rubrics(this.http);
    this.assignments = new Assignments(this.http);
  }
}

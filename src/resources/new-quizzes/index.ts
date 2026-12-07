import type { HttpClient } from '../../client/http-client.js';
import type { NewQuiz, NewQuizCreate, NewQuizItem, NewQuizItemCreate } from '../../types/index.js';

/** Methods for the Canvas New Quizzes API. */
export class NewQuizzes {
  constructor(private readonly http: HttpClient) {}

  /**
   * Create a new quiz for a course.
   * @see https://developerdocs.instructure.com/services/canvas/resources/new_quizzes#method.new_quizzes/quizzes_api.create
   */
  async create(courseId: string | number, quiz: NewQuizCreate): Promise<NewQuiz> {
    const response = await this.http.request(
      `/api/quiz/v1/courses/${encodeURIComponent(String(courseId))}/quizzes`,
      { method: 'POST', body: { quiz } },
    );
    return await response.json() as NewQuiz;
  }

  /**
   * Create a QuestionItem in a New Quiz. Canvas currently supports creating only QuestionItem types through this endpoint.
   * @see https://developerdocs.instructure.com/services/canvas/resources/new_quiz_items#method.new_quizzes/quiz_items_api.create
   */
  async createItem(courseId: string | number, assignmentId: string | number, item: NewQuizItemCreate): Promise<NewQuizItem> {
    const response = await this.http.request(
      `/api/quiz/v1/courses/${encodeURIComponent(String(courseId))}/quizzes/${encodeURIComponent(String(assignmentId))}/items`,
      { method: 'POST', body: { item } },
    );
    return await response.json() as NewQuizItem;
  }
}

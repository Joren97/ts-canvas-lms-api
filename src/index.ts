export { CanvasClient } from './client/canvas-client.js';
export { CanvasError } from './client/errors.js';
export { HttpClient } from './client/http-client.js';
export { getNextPage } from './client/pagination.js';
export { Courses } from './resources/courses/index.js';
export { NewQuizzes } from './resources/new-quizzes/index.js';
export { Files } from './resources/files/index.js';
export type {
  CanvasClientOptions, QueryParams, QueryValue, Course, CourseListOptions, CourseShowOptions,
  CourseEnrollmentType, CourseEnrollmentState, CourseState, CourseInclude, CourseShowInclude,
  NewQuiz, NewQuizCreate, NewQuizSettings, NewQuizMultipleAttempts, NewQuizResultViewSettings,
  NewQuizGradingType, QuizCalculatorType, QuizScoreToKeep, QuizResponseQualifier,
  NewQuizItem, NewQuizItemCreate,
  CanvasFile, CourseFileUploadOptions,
} from './types/index.js';
export type { RequestOptions } from './client/http-client.js';

export interface CanvasClientOptions {
  baseUrl: string;
  accessToken: string;
  fetch?: typeof fetch;
  /** Maximum requests per second. Defaults to 10. */
  maxRequestsPerSecond?: number;
}

/** File details returned after Canvas completes an upload. */
export interface CanvasFile {
  id: number;
  display_name: string;
  filename?: string;
  url: string;
  size: number;
  'content-type'?: string;
  content_type?: string;
  [field: string]: unknown;
}

/** Parameters for uploading a file into a course's default folder. */
export interface CourseFileUploadOptions {
  name: string;
  content_type: string;
}

export type NewQuizGradingType = 'pass_fail' | 'percent' | 'letter_grade' | 'gpa_scale' | 'points';
export type QuizCalculatorType = 'none' | 'basic' | 'scientific';
export type QuizScoreToKeep = 'average' | 'first' | 'highest' | 'latest';
export type QuizResponseQualifier = 'always' | 'once_per_attempt' | 'after_last_attempt' | 'once_after_last_attempt';

export interface NewQuizResultViewSettings {
  result_view_restricted?: boolean;
  display_points_awarded?: boolean;
  display_points_possible?: boolean;
  display_items?: boolean;
  display_item_response?: boolean;
  display_item_response_qualifier?: QuizResponseQualifier;
  show_item_responses_at?: string;
  hide_item_responses_at?: string;
  display_item_response_correctness?: boolean;
  display_item_response_correctness_qualifier?: 'always' | 'after_last_attempt';
  show_item_response_correctness_at?: string;
  hide_item_response_correctness_at?: string;
  display_item_correct_answer?: boolean;
  display_item_feedback?: boolean;
}

export interface NewQuizMultipleAttempts {
  multiple_attempts_enabled?: boolean;
  attempt_limit?: boolean;
  max_attempts?: number | null;
  score_to_keep?: QuizScoreToKeep;
  cooling_period?: boolean;
  cooling_period_seconds?: number | null;
}

export interface NewQuizSettings {
  calculator_type?: QuizCalculatorType | null;
  filter_ip_address?: boolean;
  filters?: { ips: readonly (readonly [string, string])[] | null };
  multiple_attempts?: NewQuizMultipleAttempts;
  one_at_a_time_type?: 'none' | 'question';
  allow_backtracking?: boolean;
  result_view_settings?: NewQuizResultViewSettings;
  shuffle_answers?: boolean;
  shuffle_questions?: boolean;
  require_student_access_code?: boolean;
  student_access_code?: string | null;
  has_time_limit?: boolean;
  session_time_limit_in_seconds?: number | null;
}

/** Creation fields documented by the Canvas New Quizzes API. */
export interface NewQuizCreate {
  title: string;
  assignment_group_id?: number;
  points_possible?: number;
  due_at?: string;
  lock_at?: string;
  unlock_at?: string;
  grading_type?: NewQuizGradingType;
  instructions?: string;
  quiz_settings?: NewQuizSettings;
}

/** New Quiz response returned by Canvas. */
export interface NewQuiz {
  id: string | number;
  title: string;
  instructions?: string | null;
  assignment_group_id?: string | number | null;
  points_possible?: number;
  due_at?: string | null;
  lock_at?: string | null;
  unlock_at?: string | null;
  published?: boolean;
  grading_type?: NewQuizGradingType;
  quiz_settings?: NewQuizSettings | null;
}

/** Create attributes for a New Quiz QuestionItem. Only Item entry types can be created. */
export interface NewQuizItemCreate {
  position?: number;
  points_possible?: number;
  entry_type: 'Item';
  entry: {
    title?: string;
    item_body: string;
    calculator_type?: 'none' | 'basic' | 'scientific';
    feedback?: { neutral?: string; correct?: string; incorrect?: string };
    interaction_type_slug: 'multi-answer' | 'matching' | 'categorization' | 'file-upload' | 'formula' | 'ordering' | 'rich-fill-blank' | 'hot-spot' | 'choice' | 'numeric' | 'true-false' | 'essay';
    interaction_data: Record<string, unknown>;
    properties?: Record<string, unknown>;
    scoring_data: Record<string, unknown>;
    answer_feedback?: Record<string, string>;
    scoring_algorithm: string;
  };
}

/** Quiz item returned by the New Quiz Items API. */
export interface NewQuizItem {
  id: string | number;
  position?: number;
  points_possible?: number;
  entry_type: 'Item' | 'Stimulus' | 'BankEntry' | 'Bank';
  entry_editable?: boolean;
  stimulus_quiz_entry_id?: string | null;
  status?: 'mutable' | 'immutable';
  properties?: unknown;
  entry?: unknown;
}

export type QueryValue = string | number | boolean | null | undefined | readonly (string | number | boolean)[];
export type QueryParams = Readonly<Record<string, QueryValue>>;

export type CourseEnrollmentType = 'teacher' | 'student' | 'ta' | 'observer' | 'designer';
export type CourseEnrollmentState = 'active' | 'invited_or_pending' | 'completed';
export type CourseState = 'unpublished' | 'available' | 'completed' | 'deleted';
export type CourseInclude =
  | 'needs_grading_count'
  | 'syllabus_body'
  | 'public_description'
  | 'total_scores'
  | 'current_grading_period_scores'
  | 'term'
  | 'course_progress'
  | 'sections'
  | 'storage_quota_used_mb'
  | 'total_students'
  | 'passback_status'
  | 'favorites'
  | 'teachers';

export type CourseShowInclude =
  | CourseInclude
  | 'account'
  | 'observed_users'
  | 'all_courses'
  | 'permissions'
  | 'course_image'
  | 'banner_image'
  | 'concluded'
  | 'lti_context_id'
  | 'post_manually'
  | 'syllabus_versions';

/** Query options documented for the List your courses endpoint. */
export interface CourseListOptions {
  enrollment_type?: CourseEnrollmentType;
  enrollment_role_id?: number;
  enrollment_state?: CourseEnrollmentState;
  exclude_blueprint_courses?: boolean;
  include?: readonly CourseInclude[];
  state?: readonly CourseState[];
  per_page?: number;
}

/** Query options documented for Get a single course. */
export interface CourseShowOptions {
  include?: readonly CourseShowInclude[];
  teacher_limit?: number;
}

/** A Canvas course returned by GET /api/v1/courses. Fields may be omitted according to permissions and requested includes. */
export interface Course {
  id: number;
  sis_course_id?: string | null;
  uuid?: string;
  integration_id?: string | null;
  sis_import_id?: number | null;
  name: string;
  course_code?: string;
  original_name?: string;
  workflow_state?: CourseState;
  restorable?: boolean;
  account_id?: number;
  root_account_id?: number;
  enrollment_term_id?: number;
  grading_periods?: unknown[] | null;
  grading_standard_id?: number | null;
  grade_passback_setting?: string | null;
  created_at?: string;
  start_at?: string | null;
  end_at?: string | null;
  locale?: string;
  enrollments?: unknown[] | null;
  total_students?: number;
  calendar?: { ics: string } | null;
  default_view?: 'feed' | 'wiki' | 'modules' | 'assignments' | 'syllabus';
  syllabus_body?: string;
  needs_grading_count?: number;
  term?: unknown;
  course_progress?: unknown;
  apply_assignment_group_weights?: boolean;
  permissions?: Record<string, boolean>;
  is_public?: boolean;
  is_public_to_auth_users?: boolean;
  public_syllabus?: boolean;
  public_syllabus_to_auth?: boolean;
  public_description?: string | null;
  storage_quota_mb?: number;
  storage_quota_used_mb?: number;
  hide_final_grades?: boolean;
  license?: string | null;
  allow_student_assignment_edits?: boolean;
  allow_wiki_comments?: boolean;
  allow_student_forum_attachments?: boolean;
  open_enrollment?: boolean;
  self_enrollment?: boolean;
  restrict_enrollments_to_course_dates?: boolean;
  course_format?: string;
  horizon_course?: boolean;
  access_restricted_by_date?: boolean;
  time_zone?: string;
  blueprint?: boolean;
  blueprint_restrictions?: Record<string, boolean>;
  blueprint_restrictions_by_object_type?: Record<string, Record<string, boolean>>;
  template?: boolean;
}

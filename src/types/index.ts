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

export type ModuleRequirementType = 'all' | 'one';
export type CourseModuleWorkflowState = 'active' | 'deleted';
export type CourseModuleState = 'locked' | 'unlocked' | 'started' | 'completed';

/** Documented fields accepted when creating a course module. */
export interface CourseModuleCreate {
  name: string;
  unlock_at?: string | null;
  position?: number;
  require_sequential_progress?: boolean;
  requirement_type?: ModuleRequirementType;
  prerequisite_module_ids?: readonly (string | number)[];
  publish_final_grade?: boolean;
}

/** A module returned by Canvas. Fields vary with permissions and requested includes. */
export interface CourseModule {
  id: number;
  workflow_state?: CourseModuleWorkflowState;
  position?: number;
  name: string;
  unlock_at?: string | null;
  require_sequential_progress?: boolean;
  requirement_type?: ModuleRequirementType;
  prerequisite_module_ids?: number[];
  items_count?: number;
  items_url?: string;
  items?: unknown[] | null;
  state?: CourseModuleState;
  completed_at?: string | null;
  publish_final_grade?: boolean | null;
  published?: boolean;
}

export type ModuleItemType = 'File' | 'Page' | 'Discussion' | 'Assignment' | 'Quiz' | 'SubHeader' | 'ExternalUrl' | 'ExternalTool';
export type ModuleItemCompletionType = 'must_view' | 'must_contribute' | 'must_submit' | 'min_score' | 'must_mark_done';

export type ModuleItemCompletionRequirement =
  | { type: 'min_score'; min_score: number }
  | { type: Exclude<ModuleItemCompletionType, 'min_score'>; min_score?: never };

interface ModuleItemCreateFields {
  title?: string;
  position?: number;
  indent?: number;
  completion_requirement?: ModuleItemCompletionRequirement;
  new_tab?: boolean;
  iframe?: { width?: number; height?: number };
}

/** Documented fields accepted when adding content to a module. */
export type CourseModuleItemCreate = ModuleItemCreateFields & (
  | { type: 'File' | 'Discussion' | 'Assignment' | 'Quiz'; content_id: string | number }
  | { type: 'Page'; page_url: string; content_id?: never }
  | { type: 'SubHeader'; content_id?: never }
  | { type: 'ExternalUrl'; external_url: string; content_id?: never }
  | { type: 'ExternalTool'; content_id: string | number; external_url: string }
);

/** A module item returned by the Canvas Modules API. */
export interface CourseModuleItem {
  id: number;
  module_id: number;
  position: number;
  title: string;
  indent: number;
  type: ModuleItemType;
  content_id?: number;
  html_url: string;
  url?: string;
  page_url?: string;
  external_url?: string;
  new_tab?: boolean;
  completion_requirement?: ({ type: 'min_score'; min_score: number } | {
    type: Exclude<ModuleItemCompletionType, 'min_score'>;
    min_score?: never;
  }) & { completed?: boolean };
  content_details?: unknown;
  published?: boolean;
}

export type RubricAssociationType = 'Assignment' | 'Course' | 'Account';
export type RubricAssociationPurpose = 'grading' | 'bookmark';

/** A rating available for a rubric criterion. */
export interface RubricRating {
  id?: string | number;
  criterion_id?: string | number;
  description?: string | null;
  long_description?: string | null;
  points: number;
}

/** A criterion submitted with a rubric. Additional Canvas criterion fields are preserved. */
export interface RubricCriterionCreate {
  id?: string | number;
  description?: string | null;
  long_description?: string | null;
  points: number;
  criterion_use_range?: boolean;
  ratings?: readonly RubricRating[];
  [field: string]: unknown;
}

/** Fields accepted by the course rubric creation endpoint. */
export interface CourseRubricCreate {
  id?: number;
  rubric_association_id?: number;
  rubric?: {
    title?: string;
    free_form_criterion_comments?: boolean;
    criteria?: Readonly<Record<string, RubricCriterionCreate>>;
  };
  rubric_association?: {
    association_id?: number;
    association_type?: RubricAssociationType;
    use_for_grading?: boolean;
    hide_score_total?: boolean;
    purpose?: RubricAssociationPurpose;
  };
}

/** A rubric returned by Canvas. */
export interface Rubric {
  id: number;
  title: string;
  context_id?: number;
  context_type?: string;
  points_possible?: number;
  reusable?: boolean;
  read_only?: boolean;
  free_form_criterion_comments?: boolean;
  hide_score_total?: boolean;
  data?: unknown[] | null;
  assessments?: unknown[] | null;
  associations?: unknown[] | null;
}

/** The rubric and association wrapper returned by course rubric creation. */
export interface CreatedCourseRubric {
  rubric: Rubric;
  rubric_association: {
    id: number;
    rubric_id?: number;
    association_id?: number;
    association_type?: RubricAssociationType;
    use_for_grading?: boolean;
    summary_data?: string;
    purpose?: RubricAssociationPurpose;
    hide_score_total?: boolean;
    hide_points?: boolean;
    hide_outcome_results?: boolean;
  };
}

export type AssignmentSubmissionType =
  | 'online_quiz'
  | 'none'
  | 'on_paper'
  | 'discussion_topic'
  | 'external_tool'
  | 'online_upload'
  | 'online_text_entry'
  | 'online_url'
  | 'media_recording'
  | 'student_annotation';
export type AssignmentGradingType = 'pass_fail' | 'percent' | 'letter_grade' | 'gpa_scale' | 'points' | 'not_graded';

export interface AssignmentPeerReviewCreate {
  points_possible?: number;
  grading_type?: Exclude<AssignmentGradingType, 'not_graded'>;
  due_at?: string | null;
  lock_at?: string | null;
  unlock_at?: string | null;
  peer_review_overrides?: readonly Record<string, unknown>[];
}

/** Documented fields accepted when creating a course assignment. */
export interface CourseAssignmentCreate {
  name: string;
  position?: number;
  submission_types?: readonly AssignmentSubmissionType[];
  allowed_extensions?: readonly string[];
  turnitin_enabled?: boolean;
  vericite_enabled?: boolean;
  turnitin_settings?: string;
  integration_data?: string;
  integration_id?: string;
  peer_reviews?: boolean;
  automatic_peer_reviews?: boolean;
  notify_of_update?: boolean;
  group_category_id?: number;
  grade_group_students_individually?: boolean;
  external_tool_tag_attributes?: string;
  points_possible?: number;
  grading_type?: AssignmentGradingType;
  due_at?: string | null;
  lock_at?: string | null;
  unlock_at?: string | null;
  description?: string;
  assignment_group_id?: number;
  assignment_overrides?: readonly Record<string, unknown>[];
  only_visible_to_overrides?: boolean;
  published?: boolean;
  grading_standard_id?: number;
  omit_from_final_grade?: boolean;
  hide_in_gradebook?: boolean;
  quiz_lti?: boolean;
  moderated_grading?: boolean;
  grader_count?: number;
  final_grader_id?: number;
  grader_comments_visible_to_graders?: boolean;
  graders_anonymous_to_graders?: boolean;
  graders_names_visible_to_final_grader?: boolean;
  anonymous_grading?: boolean;
  allowed_attempts?: number;
  annotatable_attachment_id?: number;
  asset_processors?: readonly unknown[];
  peer_review?: AssignmentPeerReviewCreate;
}

/** Assignment returned by Canvas. Fields may be omitted according to permissions and assignment settings. */
export interface Assignment {
  id: number;
  name: string;
  description?: string | null;
  created_at?: string;
  updated_at?: string;
  due_at?: string | null;
  lock_at?: string | null;
  unlock_at?: string | null;
  course_id?: number;
  html_url?: string;
  assignment_group_id?: number;
  points_possible?: number | null;
  submission_types?: AssignmentSubmissionType[];
  grading_type?: AssignmentGradingType;
  published?: boolean;
  workflow_state?: string;
  allowed_attempts?: number;
  [field: string]: unknown;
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

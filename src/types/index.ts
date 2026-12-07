export interface CanvasClientOptions {
  baseUrl: string;
  accessToken: string;
  fetch?: typeof fetch;
  /** Maximum requests per second. Defaults to 10. */
  maxRequestsPerSecond?: number;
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

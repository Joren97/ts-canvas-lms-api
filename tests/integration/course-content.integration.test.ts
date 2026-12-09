import { describe, expect, it } from 'vitest';
import { createIntegrationClient, integrationEnabled } from './setup.js';

const integration = integrationEnabled ? describe : describe.skip;

integration('Canvas course content creation APIs (live)', () => {
  let createdAssignmentId: number | undefined;
  let createdModuleId: number | undefined;

  it('creates an assignment in the configured course', async () => {
    const courseId = process.env.COURSE_ID;
    if (!courseId) {
      throw new Error('Set COURSE_ID in .env to run course content integration tests.');
    }

    const canvas = createIntegrationClient();
    const name = `API integration assignment ${new Date().toISOString()}`;
    const assignment = await canvas.assignments.create(courseId, {
      name,
      description: '<p>Created by the Canvas API integration test.</p>',
      submission_types: ['none'],
      points_possible: 1,
      grading_type: 'points',
      published: false,
    });

    createdAssignmentId = assignment.id;
    expect(String(assignment.id)).not.toBe('');
    expect(assignment.name).toBe(name);
    expect(String(assignment.course_id)).toBe(courseId);
  }, 60_000);

  it('creates a module in the configured course', async () => {
    const courseId = process.env.COURSE_ID;
    if (!courseId) {
      throw new Error('Set COURSE_ID in .env to run course content integration tests.');
    }

    const canvas = createIntegrationClient();
    const moduleName = `API integration module ${new Date().toISOString()}`;
    const createdModule = await canvas.modules.create(courseId, {
      name: moduleName,
      require_sequential_progress: false,
    });
    createdModuleId = createdModule.id;
    expect(String(createdModule.id)).not.toBe('');
    expect(createdModule.name).toBe(moduleName);
  }, 60_000);

  it('adds the assignment created above to the module created above', async () => {
    const courseId = process.env.COURSE_ID;
    if (!courseId) {
      throw new Error('Set COURSE_ID in .env to run course content integration tests.');
    }
    if (createdAssignmentId === undefined || createdModuleId === undefined) {
      throw new Error('Assignment and module creation integration tests must run before adding a module item.');
    }

    const canvas = createIntegrationClient();

    const moduleItem = await canvas.modules.createItem(courseId, createdModuleId, {
      type: 'Assignment',
      content_id: createdAssignmentId,
      title: 'Integration assignment',
      position: 1,
    });

    expect(String(moduleItem.id)).not.toBe('');
    expect(String(moduleItem.module_id)).toBe(String(createdModuleId));
    expect(moduleItem.type).toBe('Assignment');
    expect(String(moduleItem.content_id)).toBe(String(createdAssignmentId));
  }, 60_000);

  it('creates a rubric associated with the assignment created above', async () => {
    const courseId = process.env.COURSE_ID;
    if (!courseId) {
      throw new Error('Set COURSE_ID in .env to run course content integration tests.');
    }
    if (createdAssignmentId === undefined) {
      throw new Error('The assignment creation integration test must run before rubric creation.');
    }

    const canvas = createIntegrationClient();
    const title = `API integration rubric ${new Date().toISOString()}`;
    const result = await canvas.rubrics.create(courseId, {
      rubric: {
        title,
        free_form_criterion_comments: false,
        criteria: {
          '0': {
            description: 'Integration criterion',
            long_description: 'Criterion created by the Canvas API integration test.',
            points: 1,
            criterion_use_range: false,
            ratings: [
              { description: 'Complete', long_description: 'Meets the criterion.', points: 1 },
              { description: 'Incomplete', long_description: 'Does not meet the criterion.', points: 0 },
            ],
          },
        },
      },
      rubric_association: {
        association_id: Number(createdAssignmentId),
        association_type: 'Assignment',
        use_for_grading: true,
        purpose: 'grading',
      },
    });

    expect(String(result.rubric.id)).not.toBe('');
    expect(result.rubric.title).toBe(title);
    expect(String(result.rubric_association.rubric_id)).toBe(String(result.rubric.id));
    expect(String(result.rubric_association.association_id)).toBe(String(createdAssignmentId));
  }, 60_000);
});

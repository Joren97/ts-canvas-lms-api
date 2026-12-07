import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { createIntegrationClient, integrationEnabled } from './setup.js';

const integration = integrationEnabled ? describe : describe.skip;

function htmlAttribute(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function itemBody(item: { entry?: unknown }): string | undefined {
  if (typeof item.entry !== 'object' || item.entry === null || !('item_body' in item.entry)) return undefined;
  const body: unknown = item.entry.item_body;
  return typeof body === 'string' ? body : undefined;
}

integration('Canvas New Quizzes API (live)', () => {
  let createdQuizId: string | number | undefined;

  it('creates a quiz in the configured integration course', async () => {
    const courseId = process.env.COURSE_ID;
    if (!courseId) {
      throw new Error('Set COURSE_ID in .env to run the New Quizzes integration test.');
    }

    const canvas = createIntegrationClient();
    const title = `API integration test ${new Date().toISOString()}`;
    const quiz = await canvas.newQuizzes.create(courseId, {
      title,
      points_possible: 6,
      grading_type: 'points',
    });

    createdQuizId = quiz.id;
    expect(String(quiz.id)).not.toBe('');
    expect(quiz.title).toBe(title);
    expect(quiz.points_possible).toBe(6);
  }, 60_000);

  it('adds a question item to the quiz created above', async () => {
    const courseId = process.env.COURSE_ID;
    if (!courseId) {
      throw new Error('Set COURSE_ID in .env to run the New Quiz item integration test.');
    }
    if (createdQuizId === undefined) {
      throw new Error('The quiz creation integration test must run before the item creation test.');
    }

    const canvas = createIntegrationClient();
    const imageName = `api-integration-${randomUUID()}.svg`;
    const image = new Blob([
      '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32" fill="#2563eb"/></svg>',
    ], { type: 'image/svg+xml' });
    const uploadedImage = await canvas.files.uploadToCourse(courseId, image, {
      name: imageName,
      content_type: 'image/svg+xml',
    });
    const previewUrl = canvas.files.getInlinePreviewUrl(courseId, uploadedImage.id);
    const imageMarkup = `<p><img src="${htmlAttribute(previewUrl)}" alt="Integration test image" /></p>`;
    const uniqueLabel = new Date().toISOString();
    const blankId = randomUUID();
    const choiceIds = [randomUUID(), randomUUID()];
    const richFillBlank = await canvas.newQuizzes.createItem(courseId, createdQuizId, {
      position: 1,
      points_possible: 1,
      entry_type: 'Item',
      entry: {
        title: `API rich-fill-blank ${uniqueLabel}`,
        item_body: '<p>Complete this statement: `Canvas` is a learning platform.</p>',
        interaction_type_slug: 'rich-fill-blank',
        interaction_data: {
          blanks: [{ id: blankId, answer_type: 'openEntry' }],
        },
        scoring_data: {
          value: [{
            id: blankId,
            scoring_data: { value: 'Canvas', blank_text: 'Canvas' },
            scoring_algorithm: 'TextContainsAnswer',
          }],
          working_item_body: '<p>Complete this statement: `Canvas` is a learning platform.</p>',
        },
        scoring_algorithm: 'MultipleMethods',
      },
    });

    const choice = await canvas.newQuizzes.createItem(courseId, createdQuizId, {
      position: 2,
      points_possible: 1,
      entry_type: 'Item',
      entry: {
        title: `API choice ${uniqueLabel}`,
        item_body: '<p>Which option is correct?</p>',
        interaction_type_slug: 'choice',
        interaction_data: {
          choices: [
            { id: choiceIds[0], position: 1, item_body: '<p>Correct</p>' },
            { id: choiceIds[1], position: 2, item_body: '<p>Incorrect</p>' },
          ],
        },
        scoring_data: { value: choiceIds[0] },
        scoring_algorithm: 'Equivalence',
      },
    });

    const essay = await canvas.newQuizzes.createItem(courseId, createdQuizId, {
      position: 3,
      points_possible: 1,
      entry_type: 'Item',
      entry: {
        title: `API essay ${uniqueLabel}`,
        item_body: '<p>Describe your reasoning.</p>',
        interaction_type_slug: 'essay',
        interaction_data: {
          rce: true,
          essay: null,
          word_count: true,
          file_upload: false,
          spell_check: true,
          word_limit_enabled: true,
          word_limit_min: '0',
          word_limit_max: '1000',
        },
        scoring_data: { value: '' },
        scoring_algorithm: 'None',
      },
    });

    for (const item of [richFillBlank, choice, essay]) {
      expect(String(item.id)).not.toBe('');
      expect(item.entry_type).toBe('Item');
      expect(item.points_possible).toBe(1);
    }

    const imageRichFillBlankBody = `<p>Complete this statement: \`Canvas\` is a learning platform.</p>${imageMarkup}`;
    const imageBlankId = randomUUID();
    const imageChoiceIds = [randomUUID(), randomUUID()];
    const imageRichFillBlank = await canvas.newQuizzes.createItem(courseId, createdQuizId, {
      position: 4,
      points_possible: 1,
      entry_type: 'Item',
      entry: {
        title: `API image rich-fill-blank ${uniqueLabel}`,
        item_body: imageRichFillBlankBody,
        interaction_type_slug: 'rich-fill-blank',
        interaction_data: { blanks: [{ id: imageBlankId, answer_type: 'openEntry' }] },
        scoring_data: {
          value: [{
            id: imageBlankId,
            scoring_data: { value: 'Canvas', blank_text: 'Canvas' },
            scoring_algorithm: 'TextContainsAnswer',
          }],
          working_item_body: imageRichFillBlankBody,
        },
        scoring_algorithm: 'MultipleMethods',
      },
    });

    const imageChoice = await canvas.newQuizzes.createItem(courseId, createdQuizId, {
      position: 5,
      points_possible: 1,
      entry_type: 'Item',
      entry: {
        title: `API image choice ${uniqueLabel}`,
        item_body: `<p>Which option is correct?</p>${imageMarkup}`,
        interaction_type_slug: 'choice',
        interaction_data: {
          choices: [
            { id: imageChoiceIds[0], position: 1, item_body: '<p>Correct</p>' },
            { id: imageChoiceIds[1], position: 2, item_body: '<p>Incorrect</p>' },
          ],
        },
        scoring_data: { value: imageChoiceIds[0] },
        scoring_algorithm: 'Equivalence',
      },
    });

    const imageEssay = await canvas.newQuizzes.createItem(courseId, createdQuizId, {
      position: 6,
      points_possible: 1,
      entry_type: 'Item',
      entry: {
        title: `API image essay ${uniqueLabel}`,
        item_body: `<p>Describe your reasoning.</p>${imageMarkup}`,
        interaction_type_slug: 'essay',
        interaction_data: {
          rce: true,
          essay: null,
          word_count: true,
          file_upload: false,
          spell_check: true,
          word_limit_enabled: true,
          word_limit_min: '0',
          word_limit_max: '1000',
        },
        scoring_data: { value: '' },
        scoring_algorithm: 'None',
      },
    });

    for (const item of [imageRichFillBlank, imageChoice, imageEssay]) {
      expect(String(item.id)).not.toBe('');
      expect(item.entry_type).toBe('Item');
      expect(item.points_possible).toBe(1);
      expect(itemBody(item)).toContain('<img');
    }
  }, 60_000);
});

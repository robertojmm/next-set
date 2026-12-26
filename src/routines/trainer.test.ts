import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import catalog from '@/exercises/catalog.json';
import type { ExerciseSummary } from '@/exercises/exercises.service';
import { en } from '@/i18n/en';

import { readRoutine } from './read-routine';
import { buildTrainerPrompt, EXAMPLE_ROUTINE, type TrainerAnswers } from './trainer-prompt';

const EXERCISES = catalog as ExerciseSummary[];
const SLUGS = new Set(EXERCISES.map(({ slug }) => slug));
const JSON_ROUTINE = JSON.stringify(EXAMPLE_ROUTINE);

const ANSWERS: TrainerAnswers = {
  goal: 'muscle',
  level: 'beginner',
  equipment: 'gym',
  daysPerWeek: 3,
  minutes: 60,
  notes: '',
};

describe('buildTrainerPrompt', () => {
  test('offers every exercise in a full gym, and says which go by seconds', () => {
    const prompt = buildTrainerPrompt(ANSWERS, EXERCISES, 'en');

    for (const slug of SLUGS) {
      assert.ok(prompt.includes(`\n- ${slug}: `), slug);
    }
    assert.match(prompt, /- plank: .+ \[seconds\]/);
    assert.doesNotMatch(prompt, /- pushups: .+ \[seconds\]/);
  });

  test('offers only what the equipment allows', () => {
    const prompt = buildTrainerPrompt({ ...ANSWERS, equipment: 'dumbbells' }, EXERCISES, 'en');

    assert.ok(prompt.includes('- dumbbell-lunges: '));
    assert.ok(prompt.includes('- pushups: '));
    assert.ok(!prompt.includes('- leg-press: '));
    assert.ok(!prompt.includes('- barbell-squat: '));
  });

  test('asks for the names in the language of the user', () => {
    assert.match(buildTrainerPrompt(ANSWERS, EXERCISES, 'es'), /of its days in Spanish/);
  });

  test('leaves out the exercises it is not given', () => {
    const exercises = EXERCISES.filter(({ slug }) => slug !== 'leg-press');

    assert.ok(!buildTrainerPrompt(ANSWERS, exercises, 'en').includes('\n- leg-press: '));
  });

  test('includes the notes', () => {
    const prompt = buildTrainerPrompt({ ...ANSWERS, notes: ' Bad knee ' }, EXERCISES, 'en');

    assert.ok(prompt.includes('anything else: Bad knee\n'));
  });
});

describe('readRoutine', () => {
  test('reads the example of the prompt', () => {
    assert.deepEqual(readRoutine(JSON_ROUTINE, SLUGS, en.routineProblems), {
      input: EXAMPLE_ROUTINE,
    });
  });

  test('ignores whatever the AI writes around the JSON', () => {
    const answer = `Here is your routine:\n\`\`\`json\n${JSON_ROUTINE}\n\`\`\`\nEnjoy!`;

    assert.deepEqual(readRoutine(answer, SLUGS, en.routineProblems), { input: EXAMPLE_ROUTINE });
  });

  test('explains what is wrong', () => {
    const cases: [string, RegExp][] = [
      ['', /no JSON/],
      ['Sorry, I cannot help', /no JSON/],
      [JSON_ROUTINE.slice(0, -10), /broken or incomplete/],
      [JSON_ROUTINE.replace('"sets":3', '"sets":"three"'), /^Day 1, exercise 1: Sets/],
      [JSON_ROUTINE.replace('pushups', 'moon-walk'), /^Unknown exercises: moon-walk$/],
    ];

    for (const [text, problem] of cases) {
      const result = readRoutine(text, SLUGS, en.routineProblems);

      assert.ok('problem' in result);
      assert.match(result.problem, problem);
    }
  });
});

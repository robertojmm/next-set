import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { en } from '@/i18n/en';
import { isUuid } from '@/uuid';

import { parseRoutine } from './routine.schema';

const SQUAT = { slug: 'barbell-squat', sets: 3, minTarget: 5, maxTarget: 8, restSeconds: 180 };

function withExercise(changes: object) {
  return {
    name: 'Full body',
    days: [{ name: 'Day A', exercises: [SQUAT, { ...SQUAT, ...changes }] }],
  };
}

describe('parseRoutine', () => {
  test('accepts a routine, trims the names and drops unknown fields', () => {
    const value = {
      name: '  Full body ',
      userId: 'someone-else',
      days: [{ name: ' Day A ', exercises: [{ ...SQUAT, id: 'x' }] }],
    };

    assert.deepEqual(parseRoutine(value, en.routineProblems), {
      input: { name: 'Full body', days: [{ name: 'Day A', exercises: [SQUAT] }] },
    });
  });

  test('says where the problem is', () => {
    const cases: [unknown, string][] = [
      [{ name: ' ', days: [] }, 'A name is missing'],
      [{ name: 'x', days: [{ name: '', exercises: [] }] }, 'Day 1: A name is missing'],
      [withExercise({ sets: 0 }), 'Day 1, exercise 2: Sets must be a whole number from 1 to 20'],
      [
        withExercise({ restSeconds: 1.5 }),
        'Day 1, exercise 2: Rest must be a whole number from 0 to 900',
      ],
      [
        withExercise({ minTarget: 10, maxTarget: 8 }),
        'Day 1, exercise 2: Max cannot be lower than min',
      ],
    ];

    for (const [value, problem] of cases) {
      assert.deepEqual(parseRoutine(value, en.routineProblems), { problem });
    }
  });

  test('turns down anything that is not a routine', () => {
    for (const value of [null, undefined, 'text', 3, [], {}, { name: 'x' }]) {
      assert.ok('problem' in parseRoutine(value, en.routineProblems));
    }
  });
});

test('isUuid only accepts a UUID', () => {
  assert.equal(isUuid('7d20aa67-f4cc-4f14-928e-ab805ba7fe18'), true);
  assert.equal(isUuid('new'), false);
});

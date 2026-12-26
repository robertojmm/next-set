import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { WorkoutExercise } from '@/workouts/workout.types';

import { raiseRows, restoreRows, type SetRow, toRows, unsavedRows } from './set-rows';

const EXERCISE: WorkoutExercise = {
  id: 'x',
  slug: 'barbell-squat',
  name: 'Barbell Squat',
  measure: 'reps',
  equipment: 'barbell',
  sets: 3,
  minTarget: 5,
  maxTarget: 8,
  restSeconds: 180,
  done: [{ position: 0, weightKg: 62.5, amount: 8 }],
  previous: [
    { position: 0, weightKg: 60, amount: 8 },
    { position: 1, weightKg: 60, amount: 7 },
  ],
};

const row = (
  position: number,
  weight: string,
  amount: string,
  status: SetRow['status'],
): SetRow => ({
  position,
  weight,
  amount,
  status,
});

test('the sets to do suggest what was done the last time', () => {
  assert.deepEqual(toRows(EXERCISE), [
    row(0, '62.5', '8', 'done'),
    row(1, '60', '7', 'todo'),
    row(2, '60', '7', 'todo'),
  ]);
});

test('a raise adds to the last weights and goes back to the lowest target', () => {
  const rows = [...toRows(EXERCISE), row(3, '1', '1', 'todo')];

  assert.deepEqual(raiseRows(rows, EXERCISE, 2.5), [
    row(0, '62.5', '8', 'done'),
    row(1, '62.5', '5', 'todo'),
    row(2, '62.5', '5', 'todo'),
    row(3, '62.5', '5', 'todo'),
  ]);
  assert.deepEqual(raiseRows(raiseRows(rows, EXERCISE, 2.5), EXERCISE, 2.5)[1].weight, '62.5');
});

test('sets done beyond the plan are kept', () => {
  const done = [{ position: 4, weightKg: null, amount: 3 }];

  assert.equal(toRows({ ...EXERCISE, done }).length, 5);
});

test('the sets that did not reach the server are restored as failed', () => {
  const stored = unsavedRows({
    a: [row(0, '1', '1', 'done'), row(1, '70', '5', 'saving')],
    b: [row(0, '1', '1', 'done')],
  });

  assert.deepEqual(Object.keys(stored), ['a']);
  assert.deepEqual(restoreRows([row(0, '62.5', '8', 'done')], stored.a), [
    row(0, '62.5', '8', 'done'),
    row(1, '70', '5', 'failed'),
  ]);
});

test('the numbers typed but not ticked are restored, unless the set was saved meanwhile', () => {
  const stored = [row(0, '1', '1', 'todo'), row(1, '65', '6', 'todo'), row(2, '65', '', 'todo')];
  const current = [row(0, '62.5', '8', 'done'), row(1, '60', '7', 'todo')];

  assert.deepEqual(restoreRows(current, stored), [
    row(0, '62.5', '8', 'done'),
    row(1, '65', '6', 'todo'),
    row(2, '65', '', 'todo'),
  ]);
});

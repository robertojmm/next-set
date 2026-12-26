import assert from 'node:assert/strict';
import { test } from 'node:test';

import { newExercise, swapExercise } from './editor-state';

test('swapping an exercise keeps its plan, except targets in another unit', () => {
  const exercise = {
    ...newExercise('leg-press', 'reps'),
    sets: '5',
    minTarget: '3',
    maxTarget: '5',
  };

  assert.deepEqual(swapExercise(exercise, 'goblet-squat', 'reps', 'reps'), {
    ...exercise,
    slug: 'goblet-squat',
  });
  assert.deepEqual(swapExercise(exercise, 'plank', 'reps', 'time'), {
    ...exercise,
    slug: 'plank',
    minTarget: '30',
    maxTarget: '60',
  });
});

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { suggestRaise } from './raise';

const plan = (equipment: string | null, ...sets: [weightKg: number | null, amount: number][]) => ({
  equipment,
  sets: 3,
  maxTarget: 12,
  previous: sets.map(([weightKg, amount], position) => ({ position, weightKg, amount })),
});

test('suggests a raise when every planned set reached the top of its range', () => {
  assert.equal(suggestRaise(plan('barbell', [60, 12], [60, 13], [60, 12])), 2.5);
  assert.equal(suggestRaise(plan('barbell', [60, 12], [60, 12], [60, 12], [60, 6])), 2.5);
});

test('does not when a set fell short, was missing or had no weight', () => {
  assert.equal(suggestRaise(plan('barbell', [60, 12], [60, 12], [60, 11])), null);
  assert.equal(suggestRaise(plan('barbell', [60, 12], [60, 12])), null);
  assert.equal(suggestRaise(plan(null, [null, 12], [null, 12], [null, 12])), null);
  assert.equal(suggestRaise(plan('barbell')), null);
});

test('the step depends on the equipment and on the weight', () => {
  const cases: [equipment: string | null, weightKg: number, step: number][] = [
    ['dumbbell', 8, 1],
    ['dumbbell', 20, 2],
    ['machine', 30, 2.5],
    ['machine', 100, 5],
    ['kettlebells', 16, 4],
    ['cable', 20, 2.5],
    [null, 10, 2.5],
  ];

  for (const [equipment, weightKg, step] of cases) {
    const sets = Array.from({ length: 3 }, (): [number, number] => [weightKg, 12]);

    assert.equal(suggestRaise(plan(equipment, ...sets)), step, `${equipment} ${weightKg}`);
  }
});

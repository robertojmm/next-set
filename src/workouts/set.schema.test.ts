import assert from 'node:assert/strict';
import { test } from 'node:test';

import { readSet } from './set.schema';

test('reads the weight with a comma or a point, or none', () => {
  assert.deepEqual(readSet(0, '62,5', '8'), { position: 0, weightKg: 62.5, amount: 8 });
  assert.deepEqual(readSet(1, ' 62.5 ', ' 8 '), { position: 1, weightKg: 62.5, amount: 8 });
  assert.deepEqual(readSet(2, '', '45'), { position: 2, weightKg: null, amount: 45 });
});

test('turns down what is not a set', () => {
  for (const [weight, amount] of [
    ['60', ''],
    ['60', '0'],
    ['60', '7.5'],
    ['-5', '8'],
    ['heavy', '8'],
    ['1000', '8'],
  ]) {
    assert.equal(readSet(0, weight, amount), undefined);
  }
});

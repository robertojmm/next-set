import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseRest } from './stored-rest';

test('restores a rest that is not over', () => {
  const rest = { endsAt: 2000, returnTo: '/workouts/1?exercise=2' };

  assert.deepEqual(parseRest(JSON.stringify(rest), 1000), rest);
  assert.equal(parseRest(JSON.stringify(rest), 2000), null);
});

test('ignores anything else that was stored', () => {
  const values = [null, '', '0', '9999', 'null', '{', '{"endsAt":2000}'];
  const elsewhere = JSON.stringify({ endsAt: 2000, returnTo: 'https://example.com' });

  for (const value of [...values, elsewhere]) {
    assert.equal(parseRest(value, 1000), null);
  }
});

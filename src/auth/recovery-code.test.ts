import assert from 'node:assert/strict';
import { test } from 'node:test';

import { generateRecoveryCode, hashRecoveryCode } from './recovery-code';

test('a code has four groups of four characters, with no look-alikes', () => {
  for (let count = 0; count < 200; count += 1) {
    const code = generateRecoveryCode();

    assert.match(code, /^([0-9A-HJKMNP-TV-Z]{4}-){3}[0-9A-HJKMNP-TV-Z]{4}$/);
    assert.ok(hashRecoveryCode(code));
  }

  assert.notEqual(generateRecoveryCode(), generateRecoveryCode());
});

test('a code is read however it is typed', () => {
  const hash = hashRecoveryCode('K7QM-2XRP-9VDA-H410');

  assert.equal(hashRecoveryCode('k7qm2xrp9vdah410'), hash);
  assert.equal(hashRecoveryCode(' K7QM 2XRP 9UDA h4LO '), hash);
  assert.notEqual(hashRecoveryCode('K7QM-2XRP-9VDA-H411'), hash);
});

test('what is not a code has no hash', () => {
  for (const text of ['', 'K7QM-2XRP-9VDA', 'K7QM-2XRP-9VDA-H410-0', 'K7QM-2XRP-9VDA-H41!']) {
    assert.equal(hashRecoveryCode(text), undefined);
  }
});

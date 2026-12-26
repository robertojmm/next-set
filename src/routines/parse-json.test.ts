import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseJson } from './parse-json';

test('removes the line breaks and spaces that ChatGPT escapes', () => {
  const text = ['{\\', '&#x20; "name": "Plan",\\', '&#x20; "days": [\\', '&#x20; ]\\', '}'];

  assert.deepEqual(parseJson(text.join('\n')), { name: 'Plan', days: [] });
  assert.deepEqual(parseJson(text.join('\r\n')), { name: 'Plan', days: [] });
  assert.deepEqual(parseJson(text.join(' ')), { name: 'Plan', days: [] });
});

test('removes the escapes around symbols, but keeps those of JSON', () => {
  assert.deepEqual(parseJson('{ "name": "Push \\_ \\"heavy\\" \\\\ day", "days": \\[\\] }'), {
    name: 'Push _ "heavy" \\ day',
    days: [],
  });
});

test('valid JSON is left as it is', () => {
  assert.deepEqual(parseJson('{ "name": "A&#x20;B" }'), { name: 'A&#x20;B' });
});

test('what is still broken throws', () => {
  assert.throws(() => parseJson('{\\\n&#x20; "name": '), SyntaxError);
});

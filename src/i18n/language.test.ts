import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { pickLanguage } from './language';

describe('pickLanguage', () => {
  test('the language chosen by the user wins', () => {
    assert.equal(pickLanguage('en', 'es-ES,es;q=0.9'), 'en');
  });

  test('otherwise, it is the first one of the browser that the app speaks', () => {
    assert.equal(pickLanguage(undefined, 'es-MX,es;q=0.9,en;q=0.8'), 'es');
    assert.equal(pickLanguage(undefined, 'fr-FR, ES;q=0.8, en;q=0.7'), 'es');
    assert.equal(pickLanguage('fr', 'en-GB'), 'en');
  });

  test('any other language gets English', () => {
    assert.equal(pickLanguage(undefined, 'fr-FR,de;q=0.5'), 'en');
    assert.equal(pickLanguage(undefined, null), 'en');
  });
});

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { isPushEndpoint } from './push-endpoint';

test('accepts the push services of the browsers', () => {
  assert.ok(isPushEndpoint('https://fcm.googleapis.com/fcm/send/abc'));
  assert.ok(isPushEndpoint('https://web.push.apple.com/abc'));
  assert.ok(isPushEndpoint('https://updates.push.services.mozilla.com/wpush/v2/abc'));
  assert.ok(isPushEndpoint('https://wns2-par02p.notify.windows.com/w/?token=abc'));
});

test('refuses any other address', () => {
  assert.ok(!isPushEndpoint('http://fcm.googleapis.com/fcm/send/abc'));
  assert.ok(!isPushEndpoint('https://fcm.googleapis.com.evil.example/abc'));
  assert.ok(!isPushEndpoint('https://fcm.googleapis.com:8443/abc'));
  assert.ok(!isPushEndpoint('https://localhost/abc'));
  assert.ok(!isPushEndpoint('nonsense'));
  assert.ok(!isPushEndpoint(undefined));
});

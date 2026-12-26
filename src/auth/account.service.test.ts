import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import type { Kysely } from 'kysely';

import type { Database } from '@/database/database.type';
import { createTestDatabase } from '@/database/test-support/test-database';
import { createRoutine, listRoutines } from '@/routines/routines.service';
import { getToday, startFreeWorkout } from '@/workouts/workouts.service';

import { changePassword, deleteAccount } from './account.service';
import { type Auth, createAuth } from './auth';
import { createInvitation } from './invitations.service';
import { signUpWithInvitation } from './sign-up.service';

const URL = 'http://localhost:3000';
const OLD = 'correct horse';
const NEW = 'battery staple';

describe('account', () => {
  let db: Kysely<Database>;
  let auth: Auth;

  before(async () => {
    db = await createTestDatabase();
    auth = createAuth({ db, secret: '8f1c0e5b7a9d4c62b3e8f7a1d5c09e24', url: URL });
  });

  beforeEach(async () => {
    await db.deleteFrom('user').execute();
    await db.deleteFrom('rateLimit').execute();
    await signUp('ana');
    await signUp('luis');
  });

  after(() => db.destroy());

  async function signUp(username: string) {
    const code = await createInvitation(db);
    assert.equal(await signUpWithInvitation(db, auth, { code, username, password: OLD }), null);
  }

  async function signIn(username: string, password: string) {
    const response = await auth.handler(
      new Request(`${URL}/api/auth/sign-in/username`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: URL },
        body: JSON.stringify({ username, password }),
      }),
    );
    const cookies = response.headers.getSetCookie().map(each => each.split(';')[0]);

    return { status: response.status, headers: new Headers({ cookie: cookies.join('; ') }) };
  }

  async function findId(username: string) {
    const { id } = await db
      .selectFrom('user')
      .select('id')
      .where('username', '=', username)
      .executeTakeFirstOrThrow();

    return id;
  }

  test('a new password replaces the old one and closes the other sessions', async () => {
    const phone = await signIn('ana', OLD);
    const laptop = await signIn('ana', OLD);

    assert.equal(
      await changePassword(auth, laptop.headers, { currentPassword: OLD, newPassword: NEW }),
      null,
    );

    assert.equal(await auth.api.getSession({ headers: phone.headers }), null);
    assert.equal((await signIn('ana', OLD)).status, 401);
    assert.equal((await signIn('ana', NEW)).status, 200);
    assert.equal((await signIn('luis', OLD)).status, 200);
  });

  test('the password does not change without the current one, or for one too short', async () => {
    const { headers } = await signIn('ana', OLD);

    assert.equal(
      await changePassword(auth, headers, { currentPassword: 'a wrong one', newPassword: NEW }),
      'wrongPassword',
    );
    assert.equal(
      await changePassword(auth, headers, { currentPassword: OLD, newPassword: 'short' }),
      'invalidPassword',
    );
    assert.equal((await signIn('ana', OLD)).status, 200);
  });

  test('deleting an account takes everything of that user, and only that', async () => {
    const [ana, luis] = [await findId('ana'), await findId('luis')];
    const { headers } = await signIn('ana', OLD);

    for (const id of [ana, luis]) {
      await createRoutine(db, id, { name: 'Full body', days: [] });
      await startFreeWorkout(db, id);
    }

    assert.equal(await deleteAccount(db, auth, ana, OLD), true);

    assert.equal(await auth.api.getSession({ headers }), null);
    assert.equal((await signIn('ana', OLD)).status, 401);
    assert.deepEqual(await listRoutines(db, ana), []);
    assert.equal((await getToday(db, ana)).open, undefined);
    assert.equal((await listRoutines(db, luis)).length, 1);
    assert.ok((await getToday(db, luis)).open);
  });

  test('an account is not deleted with a wrong password', async () => {
    const ana = await findId('ana');

    for (const password of ['', 'a wrong one', 'x'.repeat(5000)]) {
      assert.equal(await deleteAccount(db, auth, ana, password), false);
    }

    assert.equal(await findId('ana'), ana);
  });

  test('attempts to sign in are limited without keeping the IP address', async () => {
    const storage = auth.options.rateLimit.customStorage;
    const attempt = () => storage.consume('203.0.113.7|/sign-in/username', { window: 10, max: 3 });
    const allowed = [];

    for (let count = 0; count < 4; count++) {
      allowed.push((await attempt()).allowed);
    }

    const rows = await db.selectFrom('rateLimit').select('key').execute();

    assert.deepEqual(allowed, [true, true, true, false]);
    assert.equal(rows.length, 1);
    assert.ok(!rows[0].key.includes('203.0.113.7'));
  });

  test('rows more than a day old are forgotten, whatever they limited', async () => {
    const row = { count: 1, lastRequest: String(Date.now() - 25 * 60 * 60 * 1000) };
    await db
      .insertInto('rateLimit')
      .values({ id: 'old', key: '203.0.113.7|/sign-in/username', ...row })
      .execute();

    await auth.options.rateLimit.customStorage.consume('any|/path', { window: 10, max: 3 });

    const keys = await db.selectFrom('rateLimit').select('id').execute();
    assert.ok(keys.every(({ id }) => id !== 'old'));
  });
});

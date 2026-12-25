import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { getAuthTables } from 'better-auth/db';
import type { Kysely } from 'kysely';

import type { Database } from '@/database/database.type';
import { createTestDatabase } from '@/database/test-support/test-database';

import { type Auth, createAuth } from './auth';
import { createInvitation, isInvitationOpen } from './invitations.service';
import { signUpWithInvitation } from './sign-up.service';

const URL = 'http://localhost:3000';
const PASSWORD = 'correct horse';

describe('accounts', () => {
  let db: Kysely<Database>;
  let auth: Auth;

  before(async () => {
    db = await createTestDatabase();
    auth = createAuth({ db, secret: '8f1c0e5b7a9d4c62b3e8f7a1d5c09e24', url: URL });
  });

  after(() => db.destroy());

  function post(path: string, body: object) {
    return auth.handler(
      new Request(`${URL}/api/auth${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: URL },
        body: JSON.stringify(body),
      }),
    );
  }

  test('the database has every column Better Auth expects', async () => {
    const tables = await db.introspection.getTables();
    const columns = tables.flatMap(table =>
      table.columns.map(each => `${table.name}.${each.name}`),
    );
    const expected = Object.values(getAuthTables(auth.options)).flatMap(({ modelName, fields }) =>
      Object.entries(fields).map(
        ([name, field]) => `${modelName}.${toSnakeCase(field.fieldName ?? name)}`,
      ),
    );

    assert.ok(expected.includes('user.display_username'));
    assert.ok(expected.includes('rate_limit.last_request'));
    assert.deepEqual(
      expected.filter(column => !columns.includes(column)),
      [],
    );
  });

  test('an invitation creates one account, which can sign in', async () => {
    const code = await createInvitation(db);

    assert.equal(await signUpWithInvitation(db, auth, input(code, 'Ana')), null);

    const response = await post('/sign-in/username', { username: 'ana', password: PASSWORD });
    assert.equal(response.status, 200);
    assert.match(response.headers.get('set-cookie') ?? '', /session_token=.+HttpOnly/i);

    assert.equal(await isInvitationOpen(db, code), false);
    assert.equal(await signUpWithInvitation(db, auth, input(code, 'other')), 'invalidInvitation');
  });

  test('a wrong password does not sign in', async () => {
    await signUpWithInvitation(db, auth, input(await createInvitation(db), 'wrong_password'));

    const response = await post('/sign-in/username', {
      username: 'wrong_password',
      password: 'not this one',
    });

    assert.equal(response.status, 401);
  });

  test('a mistake in the form does not use up the invitation', async () => {
    const code = await createInvitation(db);
    await signUpWithInvitation(db, auth, input(await createInvitation(db), 'taken'));

    const attempts = [
      [input(code, 'TAKEN'), 'usernameTaken'],
      [input(code, 'no spaces'), 'invalidUsername'],
      [input(code, 'ab'), 'invalidUsername'],
      [{ ...input(code, 'fine'), password: 'short' }, 'invalidPassword'],
    ] as const;

    for (const [attempt, problem] of attempts) {
      assert.equal(await signUpWithInvitation(db, auth, attempt), problem);
      assert.equal(await isInvitationOpen(db, code), true);
    }
  });

  test('two people cannot use the same invitation at once', async () => {
    const code = await createInvitation(db);

    const results = await Promise.all([
      signUpWithInvitation(db, auth, input(code, 'first')),
      signUpWithInvitation(db, auth, input(code, 'second')),
    ]);

    assert.deepEqual(results.filter(result => result === null).length, 1);
    assert.ok(results.includes('invalidInvitation'));
  });

  test('an expired or unknown invitation is turned down', async () => {
    const code = await createInvitation(db);
    await db
      .updateTable('invitation')
      .set({ expiresAt: new Date(0) })
      .where('usedAt', 'is', null)
      .execute();

    assert.equal(await isInvitationOpen(db, code), false);
    assert.equal(await signUpWithInvitation(db, auth, input(code, 'late')), 'invalidInvitation');
    assert.equal(
      await signUpWithInvitation(db, auth, input('made-up', 'nobody')),
      'invalidInvitation',
    );
  });

  test('nobody can sign up through the public endpoint', async () => {
    const response = await post('/sign-up/email', {
      username: 'intruder',
      name: 'intruder',
      email: 'intruder@example.com',
      password: PASSWORD,
    });

    assert.equal(response.status, 404);
  });
});

function input(code: string, username: string) {
  return { code, username, password: PASSWORD };
}

function toSnakeCase(name: string) {
  return name.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
}

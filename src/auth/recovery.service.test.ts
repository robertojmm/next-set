import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import type { Kysely } from 'kysely';

import type { Database } from '@/database/database.type';
import { createTestDatabase } from '@/database/test-support/test-database';

import { type Auth, createAuth } from './auth';
import { createInvitation } from './invitations.service';
import { createRecoveryCode, findRecoveryCodeDate, recoverAccount } from './recovery.service';
import { signUpWithInvitation } from './sign-up.service';

const URL = 'http://localhost:3000';
const OLD = 'correct horse';
const NEW = 'battery staple';

describe('account recovery', () => {
  let db: Kysely<Database>;
  let auth: Auth;
  let ana: string;

  before(async () => {
    db = await createTestDatabase();
    auth = createAuth({ db, secret: '8f1c0e5b7a9d4c62b3e8f7a1d5c09e24', url: URL });
  });

  beforeEach(async () => {
    await db.deleteFrom('user').execute();
    ana = await signUp('Ana');
    await signUp('Luis');
  });

  after(() => db.destroy());

  async function signUp(username: string): Promise<string> {
    const code = await createInvitation(db);
    assert.equal(await signUpWithInvitation(db, auth, { code, username, password: OLD }), null);
    const { id } = await db
      .selectFrom('user')
      .select('id')
      .where('username', '=', username.toLowerCase())
      .executeTakeFirstOrThrow();

    return id;
  }

  async function signIn(username: string, password: string): Promise<number> {
    const response = await auth.handler(
      new Request(`${URL}/api/auth/sign-in/username`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: URL },
        body: JSON.stringify({ username, password }),
      }),
    );

    return response.status;
  }

  function countSessions(userId: string) {
    return db.selectFrom('session').select('id').where('userId', '=', userId).execute();
  }

  test('the code sets a new password and closes every session', async () => {
    const code = await createRecoveryCode(db, ana);
    await signIn('ana', OLD);
    assert.ok((await countSessions(ana)).length > 0);

    const recovery = await recoverAccount(db, auth, {
      username: ' ANA ',
      code: code.toLowerCase(),
      newPassword: NEW,
    });

    assert.ok('code' in recovery);
    assert.deepEqual(await countSessions(ana), []);
    assert.equal(await signIn('ana', OLD), 401);
    assert.equal(await signIn('ana', NEW), 200);
    assert.equal(await signIn('luis', OLD), 200);
  });

  test('a code works once, and gives another that works', async () => {
    const code = await createRecoveryCode(db, ana);
    const attempt = { username: 'ana', newPassword: NEW };

    const first = await recoverAccount(db, auth, { ...attempt, code });
    assert.ok('code' in first);
    assert.deepEqual(await recoverAccount(db, auth, { ...attempt, code }), { problem: 'refused' });
    assert.ok('code' in (await recoverAccount(db, auth, { ...attempt, code: first.code })));
  });

  test('a new code replaces the one before', async () => {
    const old = await createRecoveryCode(db, ana);
    await createRecoveryCode(db, ana);

    assert.deepEqual(
      await recoverAccount(db, auth, { username: 'ana', code: old, newPassword: NEW }),
      { problem: 'refused' },
    );
  });

  test('a code is of no use for another user, a made-up one or with other text', async () => {
    const code = await createRecoveryCode(db, ana);

    for (const attempt of [
      { username: 'luis', code },
      { username: 'nobody', code },
      { username: 'ana', code: 'nonsense' },
    ]) {
      assert.deepEqual(await recoverAccount(db, auth, { ...attempt, newPassword: NEW }), {
        problem: 'refused',
      });
    }

    assert.equal(await signIn('ana', OLD), 200);
  });

  test('a password too short does not use up the code', async () => {
    const code = await createRecoveryCode(db, ana);

    assert.deepEqual(
      await recoverAccount(db, auth, { username: 'ana', code, newPassword: 'short' }),
      { problem: 'invalidPassword' },
    );
    assert.ok(await findRecoveryCodeDate(db, ana));
    assert.ok(
      'code' in (await recoverAccount(db, auth, { username: 'ana', code, newPassword: NEW })),
    );
  });

  test('the code itself is not kept', async () => {
    const code = await createRecoveryCode(db, ana);
    const { codeHash } = await db
      .selectFrom('recoveryCode')
      .select('codeHash')
      .executeTakeFirstOrThrow();

    assert.ok(!codeHash.includes(code) && !codeHash.includes(code.replaceAll('-', '')));
  });
});

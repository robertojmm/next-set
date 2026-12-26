import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import type { Kysely } from 'kysely';

import type { Database } from '@/database/database.type';
import { createTestDatabase } from '@/database/test-support/test-database';

import {
  claimInvitation,
  createFriendInvitation,
  createInvitation,
  isInvitationOpen,
} from './invitations.service';

const ANA = 'ana';
const LUIS = 'luis';

describe('invitations from a member', () => {
  let db: Kysely<Database>;

  before(async () => {
    db = await createTestDatabase();
    await db
      .insertInto('user')
      .values(
        [ANA, LUIS].map(id => ({
          id,
          name: id,
          email: `${id}@no-email.invalid`,
          emailVerified: false,
        })),
      )
      .execute();
  });

  beforeEach(async () => {
    await db.deleteFrom('invitation').execute();
  });

  after(() => db.destroy());

  async function inviteThree(): Promise<string> {
    const codes = [];

    for (let count = 0; count < 3; count += 1) {
      codes.push(await createFriendInvitation(db, ANA));
    }

    assert.ok(codes[0] && codes[1] && codes[2]);

    return codes[0];
  }

  test('the invitation is open and remembers who sent it', async () => {
    const code = await createFriendInvitation(db, ANA);

    assert.ok(code && (await isInvitationOpen(db, code)));
    assert.deepEqual(await db.selectFrom('invitation').select('invitedBy').execute(), [
      { invitedBy: ANA },
    ]);
  });

  test('a member can have 3 invitations waiting, whatever the others do', async () => {
    await createInvitation(db);
    await inviteThree();

    assert.equal(await createFriendInvitation(db, ANA), undefined);
    assert.ok(await createFriendInvitation(db, LUIS));
  });

  test('a used invitation leaves room for another', async () => {
    const code = await inviteThree();

    await claimInvitation(db, code);

    assert.ok(await createFriendInvitation(db, ANA));
    assert.equal(await createFriendInvitation(db, ANA), undefined);
  });

  test('expired invitations leave room for others', async () => {
    await inviteThree();
    await db
      .updateTable('invitation')
      .set({ expiresAt: new Date(0) })
      .execute();

    assert.ok(await createFriendInvitation(db, ANA));
  });
});

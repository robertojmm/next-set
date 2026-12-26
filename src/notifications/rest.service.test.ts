import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import type { Kysely } from 'kysely';

import type { Database } from '@/database/database.type';
import { createTestDatabase } from '@/database/test-support/test-database';

import { cancelRest, endRest, notifyDevices, saveSubscription, startRest } from './rest.service';

const ANA = 'ana';
const LUIS = 'luis';
const PHONE = 'https://fcm.googleapis.com/phone';
const LAPTOP = 'https://fcm.googleapis.com/laptop';

describe('rest notifications', () => {
  let db: Kysely<Database>;
  let sent: string[];

  const send = async (endpoint: string) => {
    sent.push(endpoint);
    return 'sent' as const;
  };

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
    sent = [];
    await db.deleteFrom('rest').execute();
    await db.deleteFrom('pushSubscription').execute();
  });

  after(() => db.destroy());

  test('notifies every device of the user, once', async () => {
    await saveSubscription(db, ANA, PHONE);
    await saveSubscription(db, ANA, LAPTOP);
    await saveSubscription(db, LUIS, 'https://fcm.googleapis.com/other');
    const rest = await startRest(db, ANA);

    await endRest(db, ANA, rest, send);
    await endRest(db, ANA, rest, send);

    assert.deepEqual(sent.sort(), [LAPTOP, PHONE]);
  });

  test('a skipped rest does not notify', async () => {
    await saveSubscription(db, ANA, PHONE);
    const rest = await startRest(db, ANA);

    await cancelRest(db, ANA);
    await endRest(db, ANA, rest, send);

    assert.deepEqual(sent, []);
  });

  test('a new rest replaces the previous one', async () => {
    await saveSubscription(db, ANA, PHONE);
    const first = await startRest(db, ANA);
    const second = await startRest(db, ANA);

    await endRest(db, ANA, first, send);
    assert.deepEqual(sent, []);

    await endRest(db, ANA, second, send);
    assert.deepEqual(sent, [PHONE]);
  });

  test('a device belongs to the last user who turned it on', async () => {
    await saveSubscription(db, ANA, PHONE);
    await saveSubscription(db, LUIS, PHONE);

    await endRest(db, ANA, await startRest(db, ANA), send);
    assert.deepEqual(sent, []);

    await endRest(db, LUIS, await startRest(db, LUIS), send);
    assert.deepEqual(sent, [PHONE]);
  });

  test('counts the devices reached, even when another one fails', async () => {
    await saveSubscription(db, ANA, PHONE);
    await saveSubscription(db, ANA, LAPTOP);

    const reached = await notifyDevices(db, ANA, async endpoint =>
      endpoint === PHONE ? 'sent' : 'expired',
    );

    assert.equal(reached, 1);
    assert.equal(await notifyDevices(db, LUIS, send), 0);
  });

  test('forgets the devices that are gone', async () => {
    await saveSubscription(db, ANA, PHONE);

    await endRest(db, ANA, await startRest(db, ANA), async () => 'expired');

    assert.deepEqual(await db.selectFrom('pushSubscription').select('endpoint').execute(), []);
  });
});

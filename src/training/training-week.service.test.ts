import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import type { Kysely } from 'kysely';

import type { Database } from '@/database/database.type';
import { createTestDatabase } from '@/database/test-support/test-database';

import { getTrainingWeek, saveTrainingWeek } from './training-week.service';
import { parseWeekdays, type Weekday } from './weekday';

const ANA = 'ana';
const LUIS = 'luis';

describe('training week', () => {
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

  after(() => db.destroy());

  test('each user has their own, which can be changed and emptied', async () => {
    assert.deepEqual(await getTrainingWeek(db, ANA), []);

    await saveTrainingWeek(db, ANA, ['monday', 'friday']);
    await saveTrainingWeek(db, ANA, ['tuesday']);
    assert.deepEqual(await getTrainingWeek(db, ANA), ['tuesday']);
    assert.deepEqual(await getTrainingWeek(db, LUIS), []);

    await saveTrainingWeek(db, ANA, []);
    assert.deepEqual(await getTrainingWeek(db, ANA), []);
  });

  test('the database refuses a day that does not exist', async () => {
    await assert.rejects(
      saveTrainingWeek(db, ANA, ['someday' as Weekday]),
      /training_week_weekdays/,
    );
  });

  test('days are read in order and only once, and nothing else is accepted', () => {
    assert.deepEqual(parseWeekdays(['friday', 'monday', 'friday']), ['monday', 'friday']);
    assert.deepEqual(parseWeekdays([]), []);

    for (const value of [undefined, 'monday', ['Monday'], [0], [null]]) {
      assert.equal(parseWeekdays(value), undefined);
    }
  });
});

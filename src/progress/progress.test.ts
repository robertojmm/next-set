import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import type { Kysely } from 'kysely';

import type { Database } from '@/database/database.type';
import { createTestDatabase } from '@/database/test-support/test-database';
import { getExerciseBySlug, seedExercises } from '@/exercises/exercises.service';

import { findRecord, listBestSets } from './progress.service';
import { getTicks } from './ticks';

const ANA = 'ana';
const LUIS = 'luis';

type Sets = [weightKg: number | null, amount: number][];

describe('progress', () => {
  let db: Kysely<Database>;

  async function train(userId: string, day: number, slug: string, sets: Sets, isFinished = true) {
    const startedAt = new Date(Date.UTC(2026, 0, day));
    const { id: workoutId } = await db
      .insertInto('workout')
      .values({ userId, name: 'Day', startedAt, finishedAt: isFinished ? startedAt : null })
      .returning('id')
      .executeTakeFirstOrThrow();

    for (const [position, [weightKg, amount]] of sets.entries()) {
      const { id: workoutExerciseId } = await db
        .insertInto('workoutExercise')
        .values({
          workoutId,
          exerciseId: await findId(slug),
          position,
          sets: 1,
          minTarget: 1,
          maxTarget: 1,
          restSeconds: 0,
        })
        .returning('id')
        .executeTakeFirstOrThrow();
      await db
        .insertInto('workoutSet')
        .values({ workoutExerciseId, position: 0, weightKg, amount })
        .execute();
    }
  }

  async function findId(slug: string): Promise<string> {
    return (await getExerciseBySlug(db, 'en', slug))?.id ?? '';
  }

  async function read(userId: string, slug: string) {
    const sets = await listBestSets(db, userId, await findId(slug));

    return sets.map(({ startedAt, weightKg, amount }) => [
      startedAt.getUTCDate(),
      weightKg,
      amount,
    ]);
  }

  before(async () => {
    db = await createTestDatabase();
    await seedExercises(db);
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

  test('takes the heaviest set of each finished workout, in order', async () => {
    await train(ANA, 9, 'barbell-squat', [
      [100, 3],
      [100, 5],
      [62.5, 12],
    ]);
    await train(ANA, 2, 'barbell-squat', [
      [null, 20],
      [60, 8],
    ]);
    await train(ANA, 12, 'barbell-squat', [[200, 1]], false);
    await train(LUIS, 5, 'barbell-squat', [[150, 1]]);

    assert.deepEqual(await read(ANA, 'barbell-squat'), [
      [2, 60, 8],
      [9, 100, 5],
    ]);
  });

  test('takes the longest set when there is no weight', async () => {
    await train(ANA, 3, 'plank', [
      [null, 40],
      [null, 60],
    ]);

    assert.deepEqual(await read(ANA, 'plank'), [[3, null, 60]]);
    assert.deepEqual(await read(ANA, 'pullups'), []);
  });

  test('the record is the heaviest set, then the one with most repetitions', () => {
    const sets = [
      [60, 8],
      [80, 5],
      [80, 6],
      [80, 6],
      [null, 30],
    ].map(([weightKg, amount], index) => ({
      workoutId: `${index}`,
      startedAt: new Date(index),
      weightKg,
      amount: amount ?? 0,
    }));

    assert.equal(findRecord(sets)?.workoutId, '2');
    assert.equal(findRecord([]), undefined);
  });
});

test('ticks are few round numbers around the values', () => {
  assert.deepEqual(getTicks([60, 62.5, 70]), [60, 65, 70]);
  assert.deepEqual(getTicks([8, 10]), [8, 9, 10]);
  assert.deepEqual(getTicks([20, 97.5]), [0, 50, 100]);
  assert.deepEqual(getTicks([12, 12]), [11, 12, 13]);
  assert.deepEqual(getTicks([0, 0]), [0, 1]);
});

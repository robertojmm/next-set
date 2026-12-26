import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import type { Kysely } from 'kysely';

import type { Database } from '@/database/database.type';
import { createTestDatabase } from '@/database/test-support/test-database';
import { createRoutine, listRoutinesWith } from '@/routines/routines.service';

import { findAlternatives } from './alternatives';
import { discardExercise, listDiscarded, restoreExercise } from './discarded.service';
import { listExercises, seedExercises } from './exercises.service';

const ANA = 'ana';
const LUIS = 'luis';
const LEG_PRESS = { slug: 'leg-press', sets: 3, minTarget: 8, maxTarget: 12, restSeconds: 90 };

describe('discarded exercises', () => {
  let db: Kysely<Database>;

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

  beforeEach(() => db.deleteFrom('discardedExercise').execute());

  after(() => db.destroy());

  test('each user discards their own, and only once', async () => {
    await discardExercise(db, ANA, 'leg-press');
    await discardExercise(db, ANA, 'leg-press');
    await discardExercise(db, ANA, 'unknown');

    assert.deepEqual(await listDiscarded(db, ANA), ['leg-press']);
    assert.deepEqual(await listDiscarded(db, LUIS), []);
  });

  test('restores one without touching the others', async () => {
    await discardExercise(db, ANA, 'leg-press');
    await discardExercise(db, ANA, 'plank');
    await discardExercise(db, LUIS, 'leg-press');

    await restoreExercise(db, ANA, 'leg-press');

    assert.deepEqual(await listDiscarded(db, ANA), ['plank']);
    assert.deepEqual(await listDiscarded(db, LUIS), ['leg-press']);
  });

  test('finds once each routine of the user that has the exercise', async () => {
    const day = { name: 'Day A', exercises: [LEG_PRESS, LEG_PRESS] };
    const id = await createRoutine(db, ANA, { name: 'Legs', days: [day, day] });
    await createRoutine(db, ANA, { name: 'Empty', days: [] });
    await createRoutine(db, LUIS, { name: 'Of another', days: [day] });

    assert.deepEqual(await listRoutinesWith(db, ANA, 'leg-press'), [{ id, name: 'Legs' }]);
    assert.deepEqual(await listRoutinesWith(db, ANA, 'plank'), []);
  });

  test('proposes others for the same muscle that are not discarded', async () => {
    const exercises = await listExercises(db, 'en');
    const slugs = findAlternatives('leg-press', exercises, ['leg-press', 'barbell-squat']).map(
      ({ slug }) => slug,
    );

    assert.ok(slugs.includes('goblet-squat'));
    assert.ok(!slugs.includes('leg-press'));
    assert.ok(!slugs.includes('barbell-squat'));
    assert.ok(!slugs.includes('plank'));
  });

  test('proposes any other when there is none for the same muscle', async () => {
    const exercises = await listExercises(db, 'en');

    for (const { slug } of exercises) {
      assert.ok(findAlternatives(slug, exercises, [slug]).length > 0, slug);
    }
  });
});

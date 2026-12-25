import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';
import type { Kysely } from 'kysely';
import { NO_MIGRATIONS } from 'kysely/migration';

import type { Database } from './database.type';
import { MIGRATIONS } from './migrations';
import { createMigrator, runMigrations } from './migrator';
import { createTestDatabase } from './test-support/test-database';

const BENCH_PRESS = {
  slug: 'bench-press',
  name: 'Bench press',
  primaryMuscles: ['chest'],
  equipment: 'barbell',
};

describe('migrations', () => {
  let db: Kysely<Database>;

  before(async () => {
    db = await createTestDatabase();
  });

  after(() => db.destroy());

  test('every migration file is listed', () => {
    const files = readdirSync(path.join(__dirname, 'migrations'))
      .filter(file => /^\d+_.+\.ts$/.test(file))
      .map(file => file.replace('.ts', ''));

    assert.deepEqual(Object.keys(MIGRATIONS).sort(), files.sort());
  });

  test('stores an exercise and fills in the defaults', async () => {
    const exercise = await db
      .insertInto('exercise')
      .values(BENCH_PRESS)
      .returningAll()
      .executeTakeFirstOrThrow();

    assert.deepEqual(exercise.primaryMuscles, ['chest']);
    assert.deepEqual(exercise.instructions, []);
    assert.ok(exercise.createdAt instanceof Date);
  });

  test('rejects two exercises with the same slug', async () => {
    const exercise = { ...BENCH_PRESS, slug: 'repeated' };
    await db.insertInto('exercise').values(exercise).execute();

    await assert.rejects(db.insertInto('exercise').values(exercise).execute(), /unique/);
  });

  test('rejects an exercise with no primary muscle', async () => {
    const exercise = { ...BENCH_PRESS, slug: 'no-muscle', primaryMuscles: [] };

    await assert.rejects(
      db.insertInto('exercise').values(exercise).execute(),
      /exercise_has_primary_muscle/,
    );
  });

  test('can be rolled back and applied again', async () => {
    const { error } = await createMigrator(db).migrateTo(NO_MIGRATIONS);

    assert.equal(error, undefined);
    assert.deepEqual(await runMigrations(db), Object.keys(MIGRATIONS));
    assert.deepEqual(await runMigrations(db), []);
  });
});

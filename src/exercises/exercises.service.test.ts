import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { after, before, describe, test } from 'node:test';
import type { Kysely } from 'kysely';

import type { Database } from '@/database/database.type';
import { createTestDatabase } from '@/database/test-support/test-database';

import catalog from './catalog.json';
import { getExerciseBySlug, listExercises, listMuscles, seedExercises } from './exercises.service';

describe('exercises', () => {
  let db: Kysely<Database>;

  before(async () => {
    db = await createTestDatabase();
    await seedExercises(db);
  });

  after(() => db.destroy());

  test('every exercise in the catalog has a valid slug and instructions', () => {
    for (const { slug, instructions } of catalog) {
      assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
      assert.ok(instructions.length > 0, slug);
    }
  });

  test('the catalog lists every drawing, and only those that exist', () => {
    const files = readdirSync('public/exercises').filter(file => file.endsWith('.webp'));

    assert.deepEqual(catalog.flatMap(exercise => exercise.images).sort(), files.sort());
  });

  test('seeding again restores the catalog and keeps the ids', async () => {
    const original = await getExerciseBySlug(db, 'barbell-squat');
    await db
      .updateTable('exercise')
      .set({ name: 'Changed' })
      .where('slug', '=', 'barbell-squat')
      .execute();

    await seedExercises(db);

    assert.deepEqual(await getExerciseBySlug(db, 'barbell-squat'), original);
    assert.equal((await listExercises(db)).length, catalog.length);
  });

  test('lists the exercises by name', async () => {
    const names = (await listExercises(db)).map(exercise => exercise.name);

    assert.equal(names[0], 'Ab Roller');
    assert.equal(new Set(names).size, catalog.length);
  });

  test('searches part of the name, whatever the case', async () => {
    const exercises = await listExercises(db, { search: 'SQUAT' });

    assert.ok(exercises.some(exercise => exercise.slug === 'goblet-squat'));
    assert.ok(exercises.every(exercise => /squat/i.test(exercise.name)));
  });

  test('takes wildcards in a search literally', async () => {
    assert.deepEqual(await listExercises(db, { search: '%' }), []);
    assert.deepEqual(await listExercises(db, { search: '_' }), []);
  });

  test('filters by primary muscle, along with the search', async () => {
    const chest = await listExercises(db, { muscle: 'chest' });
    const chestPresses = await listExercises(db, { muscle: 'chest', search: 'press' });

    assert.ok(chest.every(exercise => exercise.primaryMuscles.includes('chest')));
    assert.ok(chestPresses.length > 0 && chestPresses.length < chest.length);
  });

  test('splits the exercises into those with and without a machine', async () => {
    const withMachine = await listExercises(db, { usesMachine: true });
    const withoutMachine = await listExercises(db, { usesMachine: false });
    const slugs = withoutMachine.map(exercise => exercise.slug);

    assert.deepEqual(
      new Set(withMachine.map(exercise => exercise.equipment)),
      new Set(['machine', 'cable']),
    );
    assert.ok(slugs.includes('pushups'));
    assert.ok(slugs.includes('barbell-squat'));
    assert.equal(withMachine.length + withoutMachine.length, catalog.length);
  });

  test('lists each muscle once, in order', async () => {
    const muscles = await listMuscles(db);

    assert.ok(muscles.includes('chest'));
    assert.deepEqual(muscles, [...new Set(muscles)].sort());
  });

  test('finds nothing for an unknown slug', async () => {
    assert.equal(await getExerciseBySlug(db, 'unknown'), undefined);
  });
});

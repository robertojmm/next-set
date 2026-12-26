import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { after, before, describe, test } from 'node:test';
import type { Kysely } from 'kysely';

import type { Database } from '@/database/database.type';
import { createTestDatabase } from '@/database/test-support/test-database';
import { TEXTS } from '@/i18n/texts';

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
    for (const { slug, nameEs, instructions, instructionsEs } of catalog) {
      assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
      assert.ok(instructions.length > 0, slug);
      assert.ok(nameEs && instructionsEs.length > 0, slug);
    }
  });

  test('the catalog lists every drawing, and only those that exist', () => {
    const files = readdirSync('public/exercises', { recursive: true, encoding: 'utf8' })
      .filter(file => file.endsWith('.webp'))
      .map(file => file.replaceAll('\\', '/'));

    assert.deepEqual(catalog.flatMap(exercise => exercise.images).sort(), files.sort());
  });

  test('seeding again restores the catalog and keeps the ids', async () => {
    const original = await getExerciseBySlug(db, 'en', 'barbell-squat');
    await db
      .updateTable('exercise')
      .set({ name: 'Changed' })
      .where('slug', '=', 'barbell-squat')
      .execute();

    await seedExercises(db);

    assert.deepEqual(await getExerciseBySlug(db, 'en', 'barbell-squat'), original);
    assert.equal((await listExercises(db, 'en')).length, catalog.length);
  });

  test('lists the exercises by name', async () => {
    const names = (await listExercises(db, 'en')).map(exercise => exercise.name);

    assert.equal(names[0], 'Ab Roller');
    assert.equal(new Set(names).size, catalog.length);
  });

  test('searches part of the name, whatever the case', async () => {
    const exercises = await listExercises(db, 'en', { search: 'SQUAT' });

    assert.ok(exercises.some(exercise => exercise.slug === 'goblet-squat'));
    assert.ok(exercises.every(exercise => /squat/i.test(exercise.name)));
  });

  test('takes wildcards in a search literally', async () => {
    assert.deepEqual(await listExercises(db, 'en', { search: '%' }), []);
    assert.deepEqual(await listExercises(db, 'en', { search: '_' }), []);
  });

  test('filters by primary muscle, along with the search', async () => {
    const chest = await listExercises(db, 'en', { muscle: 'chest' });
    const chestPresses = await listExercises(db, 'en', { muscle: 'chest', search: 'press' });

    assert.ok(chest.every(exercise => exercise.primaryMuscles.includes('chest')));
    assert.ok(chestPresses.length > 0 && chestPresses.length < chest.length);
  });

  test('splits the exercises into those with and without a machine', async () => {
    const withMachine = await listExercises(db, 'en', { usesMachine: true });
    const withoutMachine = await listExercises(db, 'en', { usesMachine: false });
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

  test('every muscle and equipment has a name in both languages', () => {
    for (const { muscles, equipment } of Object.values(TEXTS)) {
      for (const exercise of catalog) {
        for (const muscle of [...exercise.primaryMuscles, ...exercise.secondaryMuscles]) {
          assert.ok(muscles[muscle], muscle);
        }
        assert.ok(exercise.equipment === null || equipment[exercise.equipment], exercise.slug);
      }
    }
  });

  test('shows and searches the exercises in Spanish, with or without accents', async () => {
    const squat = await getExerciseBySlug(db, 'es', 'barbell-squat');
    const withAccent = await listExercises(db, 'es', { search: 'elevación' });
    const withoutAccent = await listExercises(db, 'es', { search: 'ELEVACION' });

    assert.equal(squat?.name, 'Sentadilla con barra');
    assert.match(squat.instructions[0], /jaula/);
    assert.ok(withAccent.length > 0);
    assert.deepEqual(withoutAccent, withAccent);
  });

  test('falls back on English until an exercise is translated', async () => {
    await db
      .updateTable('exercise')
      .set({ nameEs: null, instructionsEs: null })
      .where('slug', '=', 'plank')
      .execute();

    const plank = await getExerciseBySlug(db, 'es', 'plank');
    await seedExercises(db);

    assert.deepEqual(plank, await getExerciseBySlug(db, 'en', 'plank'));
    assert.equal((await getExerciseBySlug(db, 'es', 'plank'))?.name, 'Plancha');
  });

  test('finds nothing for an unknown slug', async () => {
    assert.equal(await getExerciseBySlug(db, 'en', 'unknown'), undefined);
  });
});

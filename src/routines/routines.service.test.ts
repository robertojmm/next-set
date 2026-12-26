import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import type { Kysely } from 'kysely';

import type { Database } from '@/database/database.type';
import { createTestDatabase } from '@/database/test-support/test-database';
import { seedExercises } from '@/exercises/exercises.service';

import { type Routine, type RoutineInput, UnknownExerciseError } from './routine.types';
import {
  createRoutine,
  deleteRoutine,
  getRoutine,
  listRoutines,
  updateRoutine,
} from './routines.service';

const ANA = 'ana';
const LUIS = 'luis';

const FULL_BODY: RoutineInput = {
  name: 'Full body',
  days: [
    {
      name: 'Day A',
      exercises: [
        { slug: 'barbell-squat', sets: 3, minTarget: 5, maxTarget: 8, restSeconds: 180 },
        { slug: 'pullups', sets: 3, minTarget: 6, maxTarget: 10, restSeconds: 120 },
        { slug: 'plank', sets: 2, minTarget: 30, maxTarget: 60, restSeconds: 60 },
      ],
    },
    {
      name: 'Day B',
      exercises: [{ slug: 'leg-press', sets: 4, minTarget: 8, maxTarget: 12, restSeconds: 90 }],
    },
  ],
};

describe('routines', () => {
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

  beforeEach(() => db.deleteFrom('routine').execute());

  after(() => db.destroy());

  test('createRoutine stores the days and exercises, and getRoutine returns them', async () => {
    const id = await createRoutine(db, ANA, FULL_BODY);
    const routine = await getRoutine(db, ANA, id, 'en');

    assert.equal(routine?.id, id);
    assert.deepEqual(toInput(routine), FULL_BODY);
    assert.equal(routine.days[0].exercises[0].name, 'Barbell Squat');
    assert.deepEqual(
      routine.days[0].exercises.map(exercise => exercise.measure),
      ['reps', 'reps', 'time'],
    );
  });

  test('getRoutine keeps the order of the days and exercises', async () => {
    const reversed: RoutineInput = {
      name: 'Reversed',
      days: FULL_BODY.days
        .map(day => ({ ...day, exercises: day.exercises.toReversed() }))
        .toReversed(),
    };

    const id = await createRoutine(db, ANA, reversed);

    assert.deepEqual(toInput(await getRoutine(db, ANA, id, 'en')), reversed);
  });

  test('the same exercise can appear twice in a day', async () => {
    const [squat] = FULL_BODY.days[0].exercises;
    const input: RoutineInput = {
      name: 'Twice',
      days: [
        { name: 'Day A', exercises: [squat, { ...squat, sets: 1, minTarget: 20, maxTarget: 20 }] },
      ],
    };

    const id = await createRoutine(db, ANA, input);

    assert.deepEqual(toInput(await getRoutine(db, ANA, id, 'en')), input);
  });

  test('a routine may have no days, and a day no exercises', async () => {
    const noDays: RoutineInput = { name: 'No days', days: [] };
    const emptyDay: RoutineInput = { name: 'Empty day', days: [{ name: 'Day A', exercises: [] }] };

    for (const input of [noDays, emptyDay]) {
      const id = await createRoutine(db, ANA, input);

      assert.deepEqual(toInput(await getRoutine(db, ANA, id, 'en')), input);
    }
  });

  test('createRoutine names the unknown exercises, and stores nothing', async () => {
    const input = withUnknownExercise();

    await assert.rejects(createRoutine(db, ANA, input), (error: unknown) => {
      assert.ok(error instanceof UnknownExerciseError);
      assert.deepEqual(error.slugs, ['moon-walk']);
      return true;
    });

    assert.deepEqual(await listRoutines(db, ANA), []);
  });

  test('listRoutines returns the routines of the user by name, with their days counted', async () => {
    const full = await createRoutine(db, ANA, FULL_BODY);
    const empty = await createRoutine(db, ANA, { name: 'Another', days: [] });
    await createRoutine(db, LUIS, FULL_BODY);

    assert.deepEqual(await listRoutines(db, ANA), [
      { id: empty, name: 'Another', dayCount: 0 },
      { id: full, name: 'Full body', dayCount: 2 },
    ]);
  });

  test('updateRoutine replaces the name, days and exercises, and keeps the id', async () => {
    const id = await createRoutine(db, ANA, FULL_BODY);
    const changed: RoutineInput = { name: 'Only B', days: [FULL_BODY.days[1]] };

    assert.equal(await updateRoutine(db, ANA, id, changed), true);
    assert.deepEqual(toInput(await getRoutine(db, ANA, id, 'en')), changed);
  });

  test('updateRoutine leaves everything as it was if an exercise is unknown', async () => {
    const id = await createRoutine(db, ANA, FULL_BODY);

    await assert.rejects(
      updateRoutine(db, ANA, id, { ...withUnknownExercise(), name: 'Changed' }),
      UnknownExerciseError,
    );

    assert.deepEqual(toInput(await getRoutine(db, ANA, id, 'en')), FULL_BODY);
  });

  test('deleteRoutine removes the routine with its days', async () => {
    const id = await createRoutine(db, ANA, FULL_BODY);

    assert.equal(await deleteRoutine(db, ANA, id), true);
    assert.equal(await getRoutine(db, ANA, id, 'en'), undefined);
    assert.equal(await deleteRoutine(db, ANA, id), false);
    assert.deepEqual(await db.selectFrom('routineDay').selectAll().execute(), []);
  });

  test('nobody can see, change or delete the routine of someone else', async () => {
    const id = await createRoutine(db, ANA, FULL_BODY);

    assert.equal(await getRoutine(db, LUIS, id, 'en'), undefined);
    assert.equal(await updateRoutine(db, LUIS, id, { name: 'Stolen', days: [] }), false);
    assert.equal(await deleteRoutine(db, LUIS, id), false);
    assert.deepEqual(toInput(await getRoutine(db, ANA, id, 'en')), FULL_BODY);
  });
});

function withUnknownExercise(): RoutineInput {
  const [squat] = FULL_BODY.days[0].exercises;

  return {
    name: 'Broken',
    days: [{ name: 'Day A', exercises: [squat, { ...squat, slug: 'moon-walk' }] }],
  };
}

function toInput(routine: Routine | undefined): RoutineInput {
  assert.ok(routine);

  return {
    name: routine.name,
    days: routine.days.map(day => ({
      name: day.name,
      exercises: day.exercises.map(({ slug, sets, minTarget, maxTarget, restSeconds }) => ({
        slug,
        sets,
        minTarget,
        maxTarget,
        restSeconds,
      })),
    })),
  };
}

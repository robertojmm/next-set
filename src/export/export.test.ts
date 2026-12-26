import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import type { Kysely } from 'kysely';

import type { Database } from '@/database/database.type';
import { createTestDatabase } from '@/database/test-support/test-database';
import { seedExercises } from '@/exercises/exercises.service';
import { TEXTS } from '@/i18n/texts';
import { parseRoutine } from '@/routines/routine.schema';
import type { RoutineInput } from '@/routines/routine.types';
import { createRoutine } from '@/routines/routines.service';
import { getWorkout, saveSet, startRoutineDay } from '@/workouts/workouts.service';

import { readTimeZone, toCsv } from './csv';
import { type ExportedWorkout, exportRoutines, exportWorkouts } from './export.service';

const ANA = 'ana';
const LUIS = 'luis';
const ROUTINE: RoutineInput = {
  name: 'Full body',
  days: [
    {
      name: 'Day A',
      exercises: [
        { slug: 'barbell-squat', sets: 3, minTarget: 5, maxTarget: 8, restSeconds: 180 },
        { slug: 'plank', sets: 2, minTarget: 30, maxTarget: 60, restSeconds: 60 },
      ],
    },
  ],
};
const WORKOUT: ExportedWorkout = {
  name: 'Day A',
  routineName: 'Full body',
  startedAt: new Date('2026-07-01T22:30:00Z'),
  finishedAt: null,
  exercises: [
    {
      ...ROUTINE.days[0].exercises[0],
      name: 'Squat',
      measure: 'reps',
      done: [{ position: 0, weightKg: 62.5, amount: 8 }],
    },
    {
      ...ROUTINE.days[0].exercises[1],
      name: 'Plank',
      measure: 'time',
      done: [{ position: 0, weightKg: null, amount: 45 }],
    },
  ],
};

describe('export', () => {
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

    const routineId = await createRoutine(db, ANA, ROUTINE);
    const workoutId = (await startRoutineDay(db, ANA, routineId, 0)) ?? '';
    const workout = await getWorkout(db, ANA, workoutId, 'en');
    await saveSet(db, ANA, workout?.exercises[0].id ?? '', {
      position: 0,
      weightKg: 62.5,
      amount: 8,
    });
  });

  after(() => db.destroy());

  test('exports routines that can be created again', async () => {
    const [routine] = await exportRoutines(db, ANA, 'en');

    assert.deepEqual(parseRoutine(routine, TEXTS.en.routineProblems), { input: ROUTINE });
  });

  test('exports workouts with their sets', async () => {
    const [workout] = await exportWorkouts(db, ANA, 'en');

    assert.equal(workout.name, 'Day A');
    assert.equal(workout.routineName, 'Full body');
    assert.deepEqual(
      workout.exercises.map(({ slug, done }) => ({ slug, done })),
      [
        { slug: 'barbell-squat', done: [{ position: 0, weightKg: 62.5, amount: 8 }] },
        { slug: 'plank', done: [] },
      ],
    );
  });

  test('does not export what belongs to others', async () => {
    assert.deepEqual(await exportRoutines(db, LUIS, 'en'), []);
    assert.deepEqual(await exportWorkouts(db, LUIS, 'en'), []);
  });
});

describe('CSV', () => {
  test('has a row per set, in the time zone of the user', () => {
    assert.equal(
      toCsv([WORKOUT], 'en', 'Europe/Madrid'),
      [
        '\uFEFFDate,Routine,Workout,Exercise,Set,Weight (kg),Reps,Seconds',
        '2026-07-02 00:30,Full body,Day A,Squat,1,62.5,8,',
        '2026-07-02 00:30,Full body,Day A,Plank,1,,,45',
        '',
      ].join('\r\n'),
    );
  });

  test('uses the separators of Excel in Spanish', () => {
    const [, squat] = toCsv([WORKOUT], 'es', 'UTC').split('\r\n');

    assert.equal(squat, '2026-07-01 22:30;Full body;Day A;Squat;1;62,5;8;');
  });

  test('quotes special characters and does not let a name be a formula', () => {
    const workout = { ...WORKOUT, routineName: 'Push, "hard"', name: '=1+1' };
    const [, squat] = toCsv([workout], 'en', 'UTC').split('\r\n');

    assert.equal(squat, `2026-07-01 22:30,"Push, ""hard""",'=1+1,Squat,1,62.5,8,`);
  });

  test('falls back to UTC with an unknown time zone', () => {
    assert.equal(readTimeZone('Europe/Madrid'), 'Europe/Madrid');
    assert.equal(readTimeZone('Not/AZone'), 'UTC');
    assert.equal(readTimeZone(null), 'UTC');
  });
});

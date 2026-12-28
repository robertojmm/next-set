import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import type { Kysely } from 'kysely';

import type { Database } from '@/database/database.type';
import { createTestDatabase } from '@/database/test-support/test-database';
import { seedExercises } from '@/exercises/exercises.service';
import type { RoutineInput } from '@/routines/routine.types';
import { createRoutine, deleteRoutine, updateRoutine } from '@/routines/routines.service';

import type { Workout } from './workout.types';
import {
  addExercise,
  deleteWorkout,
  findLastWorkoutDate,
  finishWorkout,
  getToday,
  getWorkout,
  listWorkouts,
  moveWorkout,
  removeExercise,
  removeSet,
  saveSet,
  startFreeWorkout,
  startRoutineDay,
  swapExercise,
} from './workouts.service';

const ANA = 'ana';
const LUIS = 'luis';
const SQUAT = { slug: 'barbell-squat', sets: 3, minTarget: 5, maxTarget: 8, restSeconds: 180 };
const PLANK = { slug: 'plank', sets: 2, minTarget: 30, maxTarget: 60, restSeconds: 60 };
const ROUTINE: RoutineInput = {
  name: 'Full body',
  days: [
    { name: 'Day A', exercises: [SQUAT, PLANK] },
    { name: 'Day B', exercises: [SQUAT] },
  ],
};

describe('workouts', () => {
  let db: Kysely<Database>;
  let routineId: string;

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

  beforeEach(async () => {
    await db.deleteFrom('workout').execute();
    await db.deleteFrom('routine').execute();
    routineId = await createRoutine(db, ANA, ROUTINE);
  });

  after(() => db.destroy());

  async function start(position = 0): Promise<Workout> {
    const id = await startRoutineDay(db, ANA, routineId, position);
    assert.ok(id);

    return read(id);
  }

  async function read(id: string): Promise<Workout> {
    const workout = await getWorkout(db, ANA, id, 'en');
    assert.ok(workout);

    return workout;
  }

  async function complete(position: number, weightKg = 60): Promise<Workout> {
    const workout = await start(position);
    await saveSet(db, ANA, workout.exercises[0].id, { position: 0, weightKg, amount: 8 });
    assert.equal(await finishWorkout(db, ANA, workout.id), true);

    return workout;
  }

  test('a workout copies the day of the routine', async () => {
    const workout = await start();

    assert.equal(workout.name, 'Day A');
    assert.equal(workout.routineName, 'Full body');
    assert.equal(workout.finishedAt, null);
    assert.deepEqual(
      workout.exercises.map(({ slug, sets, minTarget, maxTarget, restSeconds }) => ({
        slug,
        sets,
        minTarget,
        maxTarget,
        restSeconds,
      })),
      [SQUAT, PLANK],
    );
    assert.equal(workout.exercises[1].measure, 'time');
  });

  test('changing or deleting the routine leaves the workout as it was', async () => {
    const workout = await start();

    await updateRoutine(db, ANA, routineId, { name: 'Changed', days: [] });
    assert.deepEqual(await read(workout.id), workout);

    await deleteRoutine(db, ANA, routineId);
    assert.deepEqual(await read(workout.id), workout);
  });

  test('starting again returns the workout that is still open', async () => {
    const { id } = await start(0);

    assert.equal(await startRoutineDay(db, ANA, routineId, 1), id);
    assert.equal(await startFreeWorkout(db, ANA), id);
    assert.equal((await read(id)).exercises.length, 2);
  });

  test('a day that does not exist, or of someone else, cannot be started', async () => {
    assert.equal(await startRoutineDay(db, ANA, routineId, 9), undefined);
    assert.equal(await startRoutineDay(db, LUIS, routineId, 0), undefined);
  });

  test('saves, corrects and removes sets', async () => {
    const workout = await start();
    const [squat] = workout.exercises;

    await saveSet(db, ANA, squat.id, { position: 1, weightKg: null, amount: 10 });
    await saveSet(db, ANA, squat.id, { position: 0, weightKg: 60, amount: 8 });
    await saveSet(db, ANA, squat.id, { position: 0, weightKg: 62.5, amount: 7 });

    assert.deepEqual((await read(workout.id)).exercises[0].done, [
      { position: 0, weightKg: 62.5, amount: 7 },
      { position: 1, weightKg: null, amount: 10 },
    ]);

    assert.equal(await removeSet(db, ANA, squat.id, 0), true);
    assert.equal((await read(workout.id)).exercises[0].done.length, 1);
  });

  test('shows what was done the last time, even on another day', async () => {
    await complete(0, 60);
    await complete(1, 65);
    const skipped = await start(0);
    await saveSet(db, ANA, skipped.exercises[1].id, { position: 0, weightKg: null, amount: 45 });
    await finishWorkout(db, ANA, skipped.id);

    const workout = await start(0);

    assert.deepEqual(
      workout.exercises.map(({ previous }) => previous),
      [[{ position: 0, weightKg: 65, amount: 8 }], [{ position: 0, weightKg: null, amount: 45 }]],
    );
  });

  test('nothing changes in a workout once finished', async () => {
    const { id, exercises } = await complete(0);
    const [squat] = exercises;
    const finished = await read(id);

    assert.ok(finished.finishedAt);
    assert.equal(await saveSet(db, ANA, squat.id, { position: 1, weightKg: 1, amount: 1 }), false);
    assert.equal(await removeSet(db, ANA, squat.id, 0), false);
    assert.equal(await swapExercise(db, ANA, exercises[1].id, 'pullups'), false);
    assert.equal(await removeExercise(db, ANA, squat.id), false);
    assert.equal(await addExercise(db, ANA, id, 'pullups'), false);
    assert.equal(await finishWorkout(db, ANA, id), false);
    assert.deepEqual(await read(id), finished);
  });

  test('a workout with no sets cannot be finished', async () => {
    const { id } = await start();

    assert.equal(await finishWorkout(db, ANA, id), false);
  });

  test('exercises can be added and removed along the way', async () => {
    const id = await startFreeWorkout(db, ANA);
    assert.ok(id);

    assert.equal(await addExercise(db, ANA, id, 'pullups'), true);
    assert.equal(await addExercise(db, ANA, id, 'plank'), true);
    assert.equal(await addExercise(db, ANA, id, 'moon-walk'), false);

    const { exercises } = await read(id);
    assert.deepEqual(
      exercises.map(({ slug, minTarget }) => [slug, minTarget]),
      [
        ['pullups', 8],
        ['plank', 30],
      ],
    );

    await removeExercise(db, ANA, exercises[0].id);
    assert.deepEqual(
      (await read(id)).exercises.map(({ slug }) => slug),
      ['plank'],
    );
  });

  test('swapping an exercise keeps its place and plan, but not targets in another unit', async () => {
    const { id, exercises } = await start();
    const [squat, plank] = exercises;

    assert.equal(await swapExercise(db, ANA, squat.id, 'goblet-squat'), true);
    assert.equal(await swapExercise(db, ANA, plank.id, 'pullups'), true);
    assert.equal(await swapExercise(db, ANA, plank.id, 'moon-walk'), false);

    assert.deepEqual(
      (await read(id)).exercises.map(({ slug, sets, minTarget, maxTarget, restSeconds }) => ({
        slug,
        sets,
        minTarget,
        maxTarget,
        restSeconds,
      })),
      [
        { ...SQUAT, slug: 'goblet-squat' },
        { ...PLANK, slug: 'pullups', minTarget: 8, maxTarget: 12 },
      ],
    );
  });

  test('an exercise with sets cannot be swapped', async () => {
    const { id, exercises } = await start();
    await saveSet(db, ANA, exercises[0].id, { position: 0, weightKg: 60, amount: 8 });

    assert.equal(await swapExercise(db, ANA, exercises[0].id, 'goblet-squat'), false);
    assert.equal((await read(id)).exercises[0].slug, 'barbell-squat');
  });

  test('today offers the day after the last one done, and starts over', async () => {
    assert.equal((await getToday(db, ANA)).next?.name, 'Day A');
    await complete(0);
    assert.equal((await getToday(db, ANA)).next?.name, 'Day B');
    await complete(1);
    assert.deepEqual(await getToday(db, ANA), {
      open: undefined,
      next: { routineId, routineName: 'Full body', position: 0, name: 'Day A' },
    });
  });

  test('today shows the open workout, and nothing to someone new', async () => {
    const { id } = await start();

    assert.deepEqual((await getToday(db, ANA)).open, {
      id,
      name: 'Day A',
      routineName: 'Full body',
    });
    assert.deepEqual(await getToday(db, LUIS), { open: undefined, next: undefined });
  });

  test('lists the finished workouts, the latest first', async () => {
    const first = await complete(0);
    const second = await complete(1);
    await start();

    assert.deepEqual(
      (await listWorkouts(db, ANA)).map(({ id, setCount }) => ({ id, setCount })),
      [
        { id: second.id, setCount: 1 },
        { id: first.id, setCount: 1 },
      ],
    );
    assert.deepEqual(await findLastWorkoutDate(db, ANA), second.startedAt);
    assert.equal(await findLastWorkoutDate(db, LUIS), undefined);
  });

  test('a finished workout can move to another day, keeping how long it took', async () => {
    const first = await complete(0);
    const second = await complete(1);
    const before = await read(second.id);
    const startedAt = new Date('2026-01-05T18:30:00Z');

    assert.equal(await moveWorkout(db, ANA, second.id, startedAt), true);

    const moved = await read(second.id);
    const lengthOf = ({ startedAt, finishedAt }: Workout) =>
      (finishedAt?.getTime() ?? 0) - startedAt.getTime();
    assert.deepEqual(moved.startedAt, startedAt);
    assert.ok(Math.abs(lengthOf(moved) - lengthOf(before)) <= 1);
    assert.deepEqual(
      (await listWorkouts(db, ANA)).map(({ id }) => id),
      [first.id, second.id],
    );
    assert.equal((await getToday(db, ANA)).next?.name, 'Day B');
  });

  test('an open workout cannot move', async () => {
    const workout = await start();

    assert.equal(await moveWorkout(db, ANA, workout.id, new Date('2026-01-05')), false);
    assert.deepEqual(await read(workout.id), workout);
  });

  test('nobody can see or change the workout of someone else', async () => {
    const workout = await start();
    const [squat] = workout.exercises;
    await saveSet(db, ANA, squat.id, { position: 0, weightKg: 60, amount: 8 });
    const saved = await read(workout.id);

    assert.equal(await getWorkout(db, LUIS, workout.id, 'en'), undefined);
    assert.equal(await saveSet(db, LUIS, squat.id, { position: 0, weightKg: 1, amount: 1 }), false);
    assert.equal(await removeSet(db, LUIS, squat.id, 0), false);
    assert.equal(await addExercise(db, LUIS, workout.id, 'plank'), false);
    assert.equal(await swapExercise(db, LUIS, squat.id, 'pullups'), false);
    assert.equal(await removeExercise(db, LUIS, squat.id), false);
    assert.equal(await finishWorkout(db, LUIS, workout.id), false);
    assert.equal(await moveWorkout(db, LUIS, workout.id, new Date('2026-01-05')), false);
    assert.equal(await deleteWorkout(db, LUIS, workout.id), false);
    assert.deepEqual(await listWorkouts(db, LUIS), []);
    assert.deepEqual(await read(workout.id), saved);
  });
});

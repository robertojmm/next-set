import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import type { Kysely } from 'kysely';

import { type Auth, createAuth } from '@/auth/auth';
import type { Database } from '@/database/database.type';
import { createTestDatabase } from '@/database/test-support/test-database';
import { seedExercises } from '@/exercises/exercises.service';
import type { Language } from '@/i18n/language';
import { getTrainingWeek } from '@/training/training-week.service';
import { getToday, getWorkout, listWorkouts, startRoutineDay } from '@/workouts/workouts.service';

import { MAX_DEMOS_PER_VISITOR, MAX_OPEN_DEMOS, openDemo } from './demo.service';

const URL = 'http://localhost:3000';
const SECRET = '8f1c0e5b7a9d4c62b3e8f7a1d5c09e24';
const ONE_HOUR_MS = 60 * 60 * 1000;

describe('demo accounts', () => {
  let db: Kysely<Database>;
  let auth: Auth;

  before(async () => {
    db = await createTestDatabase();
    await seedExercises(db);
    auth = createAuth({ db, secret: SECRET, url: URL });
  });

  beforeEach(async () => {
    await db.deleteFrom('user').execute();
    await db.deleteFrom('rateLimit').execute();
  });

  after(() => db.destroy());

  function open(ip: string | null = null, now?: Date, language: Language = 'en') {
    return openDemo(db, auth, { ip, secret: SECRET }, language, now);
  }

  async function post(path: string, body: object, cookie = '') {
    const response = await auth.handler(
      new Request(`${URL}/api/auth${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: URL, cookie },
        body: JSON.stringify(body),
      }),
    );
    const cookies = response.headers.getSetCookie().map(each => each.split(';')[0]);

    return { status: response.status, cookie: cookies.join('; ') };
  }

  function findUsers() {
    return db.selectFrom('user').select(['id', 'isDemo']).execute();
  }

  test('a demo can sign in, and is marked as one', async () => {
    const demo = await open();
    assert.ok('username' in demo);

    const { status, cookie } = await post('/sign-in/username', demo);
    assert.equal(status, 200);

    const session = await auth.api.getSession({ headers: new Headers({ cookie }) });
    assert.equal(session?.user.isDemo, true);
  });

  test('a demo cannot stop being one', async () => {
    const demo = await open();
    assert.ok('username' in demo);
    const { cookie } = await post('/sign-in/username', demo);

    await post('/update-user', { isDemo: false }, cookie);

    assert.deepEqual(
      (await findUsers()).map(({ isDemo }) => isDemo),
      [true],
    );
  });

  test('it comes with a routine and three weeks of workouts', async () => {
    await open();
    const [{ id }] = await findUsers();

    const workouts = await listWorkouts(db, id);
    const { open: openWorkout, next } = await getToday(db, id);

    assert.equal(workouts.length, 9);
    assert.ok(workouts.every(({ setCount }) => setCount >= 10));
    assert.equal(openWorkout, undefined);
    assert.equal(next?.name, 'Push');
    assert.equal((await getTrainingWeek(db, id)).length, 3);
  });

  test('its routine is in the language of the visitor', async () => {
    await open(null, undefined, 'es');
    const [{ id }] = await findUsers();

    assert.equal((await getToday(db, id)).next?.name, 'Empuje');
  });

  test('its next workout remembers the last one, heavier than the first', async () => {
    await open();
    const [{ id }] = await findUsers();
    const { next } = await getToday(db, id);
    assert.ok(next);

    const workoutId = await startRoutineDay(db, id, next.routineId, next.position);
    assert.ok(workoutId);
    const workout = await getWorkout(db, id, workoutId, 'en');

    assert.deepEqual(workout?.exercises[0].previous, [
      { position: 0, weightKg: 24, amount: 12 },
      { position: 1, weightKg: 24, amount: 11 },
      { position: 2, weightKg: 24, amount: 10 },
    ]);
  });

  test('each visitor can open a few an hour, without keeping their IP', async () => {
    const now = new Date();

    for (let count = 0; count < MAX_DEMOS_PER_VISITOR; count += 1) {
      assert.ok('username' in (await open('10.0.0.1', now)));
    }

    assert.deepEqual(await open('10.0.0.1', now), { problem: 'busy' });
    assert.ok('username' in (await open('10.0.0.2', now)));

    const visits = await db.selectFrom('rateLimit').select('key').execute();
    assert.ok(visits.every(({ key }) => !key.includes('10.0.0')));

    const later = new Date(now.getTime() + ONE_HOUR_MS);
    assert.ok('username' in (await open('10.0.0.1', later)));
  });

  test('there is a limit of demos open at once', async () => {
    await db
      .insertInto('user')
      .values(Array.from({ length: MAX_OPEN_DEMOS }, (_, index) => user(`demo-${index}`, true)))
      .execute();

    assert.deepEqual(await open(), { problem: 'full' });
  });

  test('opening one deletes those a day old, but never a member', async () => {
    const twoDaysAgo = new Date(Date.now() - 48 * ONE_HOUR_MS);
    await db
      .insertInto('user')
      .values([
        { ...user('old-demo', true), createdAt: twoDaysAgo },
        { ...user('member', false), createdAt: twoDaysAgo },
        user('recent-demo', true),
      ])
      .execute();

    await open();

    const ids = (await findUsers()).map(({ id }) => id);
    assert.equal(ids.length, 3);
    assert.ok(ids.includes('member') && ids.includes('recent-demo'));
  });
});

function user(id: string, isDemo: boolean) {
  return { id, name: id, email: `${id}@no-email.invalid`, emailVerified: false, isDemo };
}

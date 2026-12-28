import assert from 'node:assert/strict';
import { before, test } from 'node:test';

import { countMonths, getDayKey, getMonthDays, getWeekday, groupByDay } from './calendar';

before(() => {
  process.env.TZ = 'Europe/Madrid';
});

test('weeks begin on Monday', () => {
  assert.equal(getWeekday(new Date(2026, 5, 1)), 0);
  assert.equal(getWeekday(new Date(2026, 11, 1)), 1);
  assert.equal(getWeekday(new Date(2026, 10, 1)), 6);
});

test('a month has all its days, also when the clocks change', () => {
  const daysOf = (year: number, month: number) =>
    getMonthDays(year, month).map(day => day.getDate());

  assert.equal(daysOf(2028, 1).length, 29);
  assert.equal(daysOf(2027, 1).length, 28);
  assert.deepEqual(
    daysOf(2026, 9),
    Array.from({ length: 31 }, (_, index) => index + 1),
  );
});

test('a workout belongs to the day it was where the user is', () => {
  assert.equal(getDayKey(new Date('2026-12-24T23:30:00Z')), '2026-12-25');
  assert.equal(getDayKey(new Date('2026-07-01T21:59:00Z')), '2026-7-1');
});

test('workouts of the same day go together, in the order they came', () => {
  const at = (id: string, startedAt: string) => ({ id, startedAt: new Date(startedAt) });
  const days = groupByDay([
    at('evening', '2026-12-25T18:00:00Z'),
    at('morning', '2026-12-25T08:00:00Z'),
    at('before', '2026-12-23T18:00:00Z'),
  ]);

  assert.deepEqual(
    [...days].map(([key, items]) => [key, items.map(({ id }) => id)]),
    [
      ['2026-12-25', ['evening', 'morning']],
      ['2026-12-23', ['before']],
    ],
  );
});

test('counts the months between two dates, whatever the day', () => {
  assert.equal(countMonths(new Date(2026, 10, 30), new Date(2026, 11, 1)), 1);
  assert.equal(countMonths(new Date(2025, 11, 31), new Date(2027, 0, 1)), 13);
  assert.equal(countMonths(new Date(2026, 11, 1), new Date(2026, 11, 31)), 0);
});

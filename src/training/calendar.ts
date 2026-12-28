import { getWeekday, type Weekday } from './weekday';

export function getDayKey(date: Date): string {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].join('-');
}

export function getMonthDays(year: number, month: number): Date[] {
  const count = new Date(year, month + 1, 0).getDate();

  return Array.from({ length: count }, (_, index) => new Date(year, month, index + 1));
}

export function countMonths(from: Date, to: Date): number {
  return (to.getFullYear() - from.getFullYear()) * 12 + to.getMonth() - from.getMonth();
}

export function groupByDay<Item extends { startedAt: Date }>(items: Item[]): Map<string, Item[]> {
  const days = new Map<string, Item[]>();

  for (const item of items) {
    const key = getDayKey(item.startedAt);

    days.set(key, [...(days.get(key) ?? []), item]);
  }

  return days;
}

export function findNextTraining(
  weekdays: Weekday[],
  today: Date,
  lastWorkout: Date | undefined,
): Date | undefined {
  const hasTrained = lastWorkout !== undefined && getDayKey(lastWorkout) === getDayKey(today);
  const coming = Array.from(
    { length: 8 },
    (_, index) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + index),
  );

  return coming.slice(hasTrained ? 1 : 0).find(day => weekdays.includes(getWeekday(day)));
}

export function moveToDay(moment: Date, day: Date, now: Date): Date {
  const moved = new Date(moment);
  moved.setFullYear(day.getFullYear(), day.getMonth(), day.getDate());

  return moved > now ? now : moved;
}

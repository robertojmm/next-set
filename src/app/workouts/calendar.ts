export function getDayKey(date: Date): string {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].join('-');
}

export function getWeekday(date: Date): number {
  return (date.getDay() + 6) % 7;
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

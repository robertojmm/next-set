export const WEEKDAYS = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
] as const;

export type Weekday = (typeof WEEKDAYS)[number];

export function getWeekday(date: Date): Weekday {
  return WEEKDAYS[(date.getDay() + 6) % 7];
}

export function parseWeekdays(value: unknown): Weekday[] | undefined {
  if (!Array.isArray(value) || !value.every(day => WEEKDAYS.includes(day))) {
    return undefined;
  }

  return WEEKDAYS.filter(day => value.includes(day));
}

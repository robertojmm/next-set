import type { Language } from '@/i18n/language';
import { TEXTS } from '@/i18n/texts';
import { getWorkoutName } from '@/workouts/workout-name';

import type { ExportedWorkout } from './export.service';

type Cell = string | number | null;

const BYTE_ORDER_MARK = '\uFEFF';
const FORMATS = {
  en: { separator: ',', decimal: '.' },
  es: { separator: ';', decimal: ',' },
};

export function toCsv(workouts: ExportedWorkout[], language: Language, timeZone: string): string {
  const texts = TEXTS[language];
  const { separator, decimal } = FORMATS[language];
  const rows: Cell[][] = workouts.flatMap(workout =>
    workout.exercises.flatMap(({ name, measure, done }) =>
      done.map(({ position, weightKg, amount }) => [
        formatDate(workout.startedAt, timeZone),
        workout.routineName,
        getWorkoutName(workout, texts),
        name,
        position + 1,
        weightKg,
        measure === 'reps' ? amount : null,
        measure === 'time' ? amount : null,
      ]),
    ),
  );
  const lines = [texts.download.columns, ...rows].map(row =>
    row.map(cell => formatCell(cell, decimal)).join(separator),
  );

  return `${BYTE_ORDER_MARK}${lines.join('\r\n')}\r\n`;
}

export function readTimeZone(value: string | null): string {
  try {
    return new Intl.DateTimeFormat('en', { timeZone: value ?? 'UTC' }).resolvedOptions().timeZone;
  } catch {
    return 'UTC';
  }
}

function formatDate(date: Date, timeZone: string): string {
  return date.toLocaleString('sv-SE', { timeZone, dateStyle: 'short', timeStyle: 'short' });
}

function formatCell(cell: Cell, decimal: string): string {
  if (typeof cell !== 'string') {
    return String(cell ?? '').replace('.', decimal);
  }

  const text = /^[=+\-@\t\r]/.test(cell) ? `'${cell}` : cell;

  return /[",;\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

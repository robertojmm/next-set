import { z } from 'zod';

import type { RoutineInput } from './routine.types';

const name = z
  .string('A name is missing')
  .trim()
  .min(1, 'A name is missing')
  .max(60, 'Names can have up to 60 characters');

function wholeNumber(label: string, min: number, max: number) {
  const message = `${label} must be a whole number from ${min} to ${max}`;

  return z.int(message).min(min, message).max(max, message);
}

const exercise = z
  .object({
    slug: z.string('An exercise is missing').min(1, 'An exercise is missing'),
    sets: wholeNumber('Sets', 1, 20),
    minReps: wholeNumber('Min reps', 1, 100),
    maxReps: wholeNumber('Max reps', 1, 100),
    restSeconds: wholeNumber('Rest', 0, 900),
  })
  .refine(({ minReps, maxReps }) => maxReps >= minReps, 'Max reps cannot be lower than min reps');

const routine: z.ZodType<RoutineInput> = z.object({
  name,
  days: z
    .array(
      z.object({
        name,
        exercises: z.array(exercise).max(20, 'A day can have up to 20 exercises'),
      }),
    )
    .max(14, 'A routine can have up to 14 days'),
});

export type ParsedRoutine = { input: RoutineInput } | { problem: string };

export function parseRoutine(value: unknown): ParsedRoutine {
  const { success, data, error } = routine.safeParse(value);

  if (success) {
    return { input: data };
  }

  const [{ path, message }] = error.issues;

  return { problem: [...describePath(path), message].join(': ') };
}

export function isRoutineId(value: string): boolean {
  return z.uuid().safeParse(value).success;
}

function describePath([list, day, inner, exercise]: PropertyKey[]): string[] {
  if (list !== 'days' || typeof day !== 'number') {
    return [];
  }
  if (inner !== 'exercises' || typeof exercise !== 'number') {
    return [`Day ${day + 1}`];
  }

  return [`Day ${day + 1}, exercise ${exercise + 1}`];
}

import { z } from 'zod';

import type { Texts } from '@/i18n/texts';

import type { RoutineInput } from './routine.types';

export type RoutineTexts = Texts['routineProblems'];
export type ParsedRoutine = { input: RoutineInput } | { problem: string };

export function parseRoutine(value: unknown, texts: RoutineTexts): ParsedRoutine {
  const { success, data, error } = createSchema(texts).safeParse(value);

  if (success) {
    return { input: data };
  }

  const [{ path, message }] = error.issues;

  return { problem: [...describePath(path, texts), message].join(': ') };
}

function createSchema(texts: RoutineTexts): z.ZodType<RoutineInput> {
  const name = z
    .string(texts.nameMissing)
    .trim()
    .min(1, texts.nameMissing)
    .max(60, texts.nameTooLong);

  const wholeNumber = (label: string, min: number, max: number) => {
    const message = texts.wholeNumber(label, min, max);

    return z.int(message).min(min, message).max(max, message);
  };

  const exercise = z
    .object(
      {
        slug: z.string(texts.exerciseMissing).min(1, texts.exerciseMissing),
        sets: wholeNumber(texts.sets, 1, 20),
        minTarget: wholeNumber(texts.min, 1, 600),
        maxTarget: wholeNumber(texts.max, 1, 600),
        restSeconds: wholeNumber(texts.rest, 0, 900),
      },
      texts.invalid,
    )
    .refine(({ minTarget, maxTarget }) => maxTarget >= minTarget, texts.maxBelowMin);

  const day = z.object(
    { name, exercises: z.array(exercise, texts.invalid).max(20, texts.tooManyExercises) },
    texts.invalid,
  );

  return z.object(
    { name, days: z.array(day, texts.invalid).max(14, texts.tooManyDays) },
    texts.invalid,
  );
}

function describePath([list, day, inner, exercise]: PropertyKey[], texts: RoutineTexts): string[] {
  if (list !== 'days' || typeof day !== 'number') {
    return [];
  }
  if (inner !== 'exercises' || typeof exercise !== 'number') {
    return [texts.day(day + 1)];
  }

  return [texts.dayExercise(day + 1, exercise + 1)];
}

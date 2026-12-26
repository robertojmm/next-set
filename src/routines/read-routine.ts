import { parseJson } from './parse-json';
import { type ParsedRoutine, parseRoutine, type RoutineTexts } from './routine.schema';

export function readRoutine(
  text: string,
  knownSlugs: Set<string>,
  texts: RoutineTexts,
): ParsedRoutine {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');

  if (start === -1 || end < start) {
    return { problem: texts.noJson };
  }

  let value: unknown;

  try {
    value = parseJson(text.slice(start, end + 1));
  } catch {
    return { problem: texts.brokenJson };
  }

  const parsed = parseRoutine(value, texts);

  if ('problem' in parsed) {
    return parsed;
  }

  const slugs = parsed.input.days.flatMap(day => day.exercises.map(({ slug }) => slug));
  const unknown = [...new Set(slugs)].filter(slug => !knownSlugs.has(slug));

  return unknown.length > 0 ? { problem: texts.unknownExercises(unknown) } : parsed;
}

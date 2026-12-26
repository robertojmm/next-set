import { parseJson } from './parse-json';
import { type ParsedRoutine, parseRoutine } from './routine.schema';
import { UnknownExerciseError } from './routine.types';

export function readRoutine(text: string, knownSlugs: Set<string>): ParsedRoutine {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');

  if (start === -1 || end < start) {
    return { problem: 'There is no JSON in that text. Paste the whole answer of the AI.' };
  }

  let value: unknown;

  try {
    value = parseJson(text.slice(start, end + 1));
  } catch {
    return {
      problem:
        'The JSON is broken or incomplete. Copy the answer again, or ask the AI to repeat it.',
    };
  }

  const parsed = parseRoutine(value);

  if ('problem' in parsed) {
    return parsed;
  }

  const slugs = parsed.input.days.flatMap(day => day.exercises.map(({ slug }) => slug));
  const unknown = [...new Set(slugs)].filter(slug => !knownSlugs.has(slug));

  return unknown.length > 0 ? { problem: new UnknownExerciseError(unknown).message } : parsed;
}

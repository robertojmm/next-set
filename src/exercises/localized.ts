import { type RawBuilder, sql } from 'kysely';

import type { Language } from '@/i18n/language';

export function exerciseName(language: Language): RawBuilder<string> {
  return language === 'es'
    ? sql<string>`coalesce(exercise.name_es, exercise.name)`
    : sql<string>`exercise.name`;
}

export function exerciseInstructions(language: Language): RawBuilder<string[]> {
  return language === 'es'
    ? sql<string[]>`coalesce(exercise.instructions_es, exercise.instructions)`
    : sql<string[]>`exercise.instructions`;
}

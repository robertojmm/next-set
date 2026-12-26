import type { Texts } from '@/i18n/texts';

export function getWorkoutName(
  { name, routineName }: { name: string; routineName: string | null },
  texts: Texts,
): string {
  return routineName === null ? texts.freeWorkout : name;
}

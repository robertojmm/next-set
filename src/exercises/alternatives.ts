import type { ExerciseSummary } from './exercises.service';

export function findAlternatives(
  slug: string,
  exercises: ExerciseSummary[],
  discarded: string[],
): ExerciseSummary[] {
  const muscles = exercises.find(exercise => exercise.slug === slug)?.primaryMuscles ?? [];
  const available = exercises.filter(
    exercise => exercise.slug !== slug && !discarded.includes(exercise.slug),
  );
  const sameMuscle = available.filter(exercise =>
    exercise.primaryMuscles.some(muscle => muscles.includes(muscle)),
  );

  return sameMuscle.length > 0 ? sameMuscle : available;
}

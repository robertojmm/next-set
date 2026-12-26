import type { WorkoutExercise } from './workout.types';

type Plan = Pick<WorkoutExercise, 'equipment' | 'sets' | 'maxTarget' | 'previous'>;

const DEFAULT_STEP_KG = 2.5;

export function suggestRaise({ equipment, sets, maxTarget, previous }: Plan): number | null {
  const planned = previous.filter(({ position }) => position < sets);
  const reachedMax = planned.every(
    ({ weightKg, amount }) => weightKg !== null && weightKg > 0 && amount >= maxTarget,
  );

  if (planned.length < sets || !reachedMax) {
    return null;
  }

  return findStep(equipment, Math.min(...planned.map(({ weightKg }) => weightKg ?? 0)));
}

function findStep(equipment: string | null, weightKg: number): number {
  switch (equipment) {
    case 'dumbbell':
      return weightKg < 10 ? 1 : 2;
    case 'machine':
      return weightKg < 50 ? 2.5 : 5;
    case 'kettlebells':
      return 4;
    default:
      return DEFAULT_STEP_KG;
  }
}

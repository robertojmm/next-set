import type { Texts } from '@/i18n/texts';
import type { RoutineInput } from '@/routines/routine.types';

export const buildSampleRoutine = (names: Texts['demoRoutine']): RoutineInput => ({
  name: names.name,
  days: [
    {
      name: names.push,
      exercises: [
        exercise('dumbbell-bench-press', 3, 8, 12, 90),
        exercise('dumbbell-shoulder-press', 3, 8, 12, 90),
        exercise('side-lateral-raise', 3, 12, 15, 60),
        exercise('triceps-pushdown', 3, 10, 12, 60),
      ],
    },
    {
      name: names.pull,
      exercises: [
        exercise('wide-grip-lat-pulldown', 3, 8, 12, 90),
        exercise('seated-cable-rows', 3, 8, 12, 90),
        exercise('dumbbell-bicep-curl', 3, 10, 12, 60),
        exercise('plank', 3, 30, 60, 60),
      ],
    },
    {
      name: names.legs,
      exercises: [
        exercise('barbell-squat', 4, 5, 8, 150),
        exercise('lying-leg-curls', 3, 8, 12, 90),
        exercise('dumbbell-lunges', 3, 10, 12, 90),
      ],
    },
  ],
});

export const SAMPLE_WEIGHTS: Record<
  string,
  { startKg: number; stepKg: number; reachesMax?: boolean } | undefined
> = {
  'dumbbell-bench-press': { startKg: 20, stepKg: 2 },
  'dumbbell-shoulder-press': { startKg: 14, stepKg: 1 },
  'side-lateral-raise': { startKg: 7, stepKg: 1 },
  'triceps-pushdown': { startKg: 20, stepKg: 2.5, reachesMax: true },
  'wide-grip-lat-pulldown': { startKg: 45, stepKg: 2.5 },
  'seated-cable-rows': { startKg: 40, stepKg: 2.5, reachesMax: true },
  'dumbbell-bicep-curl': { startKg: 10, stepKg: 1 },
  'barbell-squat': { startKg: 60, stepKg: 5, reachesMax: true },
  'lying-leg-curls': { startKg: 30, stepKg: 2.5 },
  'dumbbell-lunges': { startKg: 12, stepKg: 2 },
};

export const SAMPLE_DAYS_AGO = [20, 18, 16, 13, 11, 9, 6, 4, 2];

function exercise(
  slug: string,
  sets: number,
  minTarget: number,
  maxTarget: number,
  restSeconds: number,
) {
  return { slug, sets, minTarget, maxTarget, restSeconds };
}

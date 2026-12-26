import { useSearchParams } from 'next/navigation';

import type { WorkoutExercise } from '@/workouts/workout.types';

export function useOpenExercise(exercises: WorkoutExercise[]) {
  const id = useSearchParams().get('exercise');

  function open(exercise: WorkoutExercise) {
    window.history.pushState({ isFromList: true }, '', `?exercise=${exercise.id}`);
    window.scrollTo(0, 0);
  }

  function close() {
    if (window.history.state?.isFromList) {
      window.history.back();
    } else {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }

  return { openExercise: exercises.find(exercise => exercise.id === id), open, close };
}

import type { Measure } from '@/database/database.type';

export interface SetInput {
  position: number;
  weightKg: number | null;
  amount: number;
}

export interface WorkoutExercise {
  id: string;
  slug: string;
  name: string;
  measure: Measure;
  equipment: string | null;
  sets: number;
  minTarget: number;
  maxTarget: number;
  restSeconds: number;
  done: SetInput[];
  previous: SetInput[];
}

export interface Workout {
  id: string;
  name: string;
  routineName: string | null;
  startedAt: Date;
  finishedAt: Date | null;
  exercises: WorkoutExercise[];
}

export interface WorkoutSummary {
  id: string;
  name: string;
  routineName: string | null;
  startedAt: Date;
  setCount: number;
}

export interface NextDay {
  routineId: string;
  routineName: string;
  position: number;
  name: string;
}

export interface Today {
  open?: { id: string; name: string; routineName: string | null };
  next?: NextDay;
}

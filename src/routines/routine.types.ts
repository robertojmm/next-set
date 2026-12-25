import type { Measure } from '@/database/database.type';

export interface RoutineInput {
  name: string;
  days: RoutineDayInput[];
}

export interface RoutineDayInput {
  name: string;
  exercises: RoutineExerciseInput[];
}

export interface RoutineExerciseInput {
  slug: string;
  sets: number;
  minTarget: number;
  maxTarget: number;
  restSeconds: number;
}

export interface RoutineSummary {
  id: string;
  name: string;
  dayCount: number;
}

export interface Routine {
  id: string;
  name: string;
  days: RoutineDay[];
}

export interface RoutineDay {
  id: string;
  name: string;
  exercises: RoutineExercise[];
}

export interface RoutineExercise extends RoutineExerciseInput {
  id: string;
  name: string;
  measure: Measure;
}

export class UnknownExerciseError extends Error {
  constructor(readonly slugs: string[]) {
    super(`Unknown exercises: ${slugs.join(', ')}`);
  }
}

import type { ColumnType, Generated } from 'kysely';

export interface Database {
  exercise: ExerciseTable;
  invitation: InvitationTable;
  routine: RoutineTable;
  routineDay: RoutineDayTable;
  routineExercise: RoutineExerciseTable;
  user: UserTable;
}

export interface UserTable {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
}

export interface RoutineTable {
  id: Generated<string>;
  userId: string;
  name: string;
  createdAt: ColumnType<Date, Date | undefined, never>;
}

export interface RoutineDayTable {
  id: Generated<string>;
  routineId: string;
  position: number;
  name: string;
}

export interface RoutineExerciseTable {
  id: Generated<string>;
  routineDayId: string;
  exerciseId: string;
  position: number;
  sets: number;
  minTarget: number;
  maxTarget: number;
  restSeconds: number;
}

export interface InvitationTable {
  codeHash: string;
  createdAt: ColumnType<Date, Date | undefined, never>;
  expiresAt: Date;
  usedAt: Date | null;
  userId: string | null;
}

export type Measure = 'reps' | 'time';

export interface ExerciseTable {
  id: Generated<string>;
  measure: Generated<Measure>;
  slug: string;
  name: string;
  instructions: Generated<string[]>;
  primaryMuscles: string[];
  secondaryMuscles: Generated<string[]>;
  equipment: string | null;
  images: Generated<string[]>;
  createdAt: ColumnType<Date, Date | undefined, never>;
}

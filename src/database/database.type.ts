import type { ColumnType, Generated } from 'kysely';

import type { Weekday } from '@/training/weekday';

export interface Database {
  account: AccountTable;
  discardedExercise: DiscardedExerciseTable;
  exercise: ExerciseTable;
  invitation: InvitationTable;
  pushSubscription: PushSubscriptionTable;
  rateLimit: RateLimitTable;
  recoveryCode: RecoveryCodeTable;
  rest: RestTable;
  routine: RoutineTable;
  routineDay: RoutineDayTable;
  routineExercise: RoutineExerciseTable;
  session: SessionTable;
  trainingWeek: TrainingWeekTable;
  user: UserTable;
  workout: WorkoutTable;
  workoutExercise: WorkoutExerciseTable;
  workoutSet: WorkoutSetTable;
}

export interface DiscardedExerciseTable {
  userId: string;
  exerciseId: string;
}

export interface TrainingWeekTable {
  userId: string;
  weekdays: Weekday[];
}

export interface PushSubscriptionTable {
  endpoint: string;
  userId: string;
  createdAt: ColumnType<Date, Date | undefined, never>;
}

export interface RestTable {
  userId: string;
  id: string;
}

export interface WorkoutTable {
  id: Generated<string>;
  userId: string;
  routineId: string | null;
  routineName: string | null;
  dayPosition: number | null;
  name: string;
  startedAt: ColumnType<Date, Date | undefined, never>;
  finishedAt: ColumnType<Date | null, Date | null | undefined, Date | null>;
}

export interface WorkoutExerciseTable {
  id: Generated<string>;
  workoutId: string;
  exerciseId: string;
  position: number;
  sets: number;
  minTarget: number;
  maxTarget: number;
  restSeconds: number;
}

export interface WorkoutSetTable {
  workoutExerciseId: string;
  position: number;
  weightKg: ColumnType<string | null, number | null, number | null>;
  amount: number;
  completedAt: ColumnType<Date, Date | undefined, Date>;
}

export interface AccountTable {
  id: string;
  userId: string;
  providerId: string;
  password: string | null;
  updatedAt: Date;
}

export interface SessionTable {
  id: string;
  userId: string;
}

export interface RecoveryCodeTable {
  userId: string;
  codeHash: string;
  createdAt: ColumnType<Date, Date | undefined, Date>;
}

export interface UserTable {
  id: string;
  username: Generated<string | null>;
  name: string;
  email: string;
  emailVerified: boolean;
  isDemo: Generated<boolean>;
  createdAt: ColumnType<Date, Date | undefined, Date>;
}

export interface RateLimitTable {
  id: string;
  key: string;
  count: number;
  lastRequest: string;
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
  invitedBy: string | null;
}

export type Measure = 'reps' | 'time';

export interface ExerciseTable {
  id: Generated<string>;
  measure: Generated<Measure>;
  slug: string;
  name: string;
  nameEs: string | null;
  instructions: Generated<string[]>;
  instructionsEs: string[] | null;
  primaryMuscles: string[];
  secondaryMuscles: Generated<string[]>;
  equipment: string | null;
  images: Generated<string[]>;
  createdAt: ColumnType<Date, Date | undefined, never>;
}

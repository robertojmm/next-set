import { type Kysely, sql } from 'kysely';
import { jsonArrayFrom } from 'kysely/helpers/postgres';

import type { Database, Measure } from '@/database/database.type';
import { exerciseName } from '@/exercises/localized';
import type { Language } from '@/i18n/language';
import type { RoutineExerciseInput, RoutineInput } from '@/routines/routine.types';

export interface ExportedWorkout {
  name: string;
  routineName: string | null;
  startedAt: Date;
  finishedAt: Date | null;
  exercises: ExportedWorkoutExercise[];
}

export interface ExportedWorkoutExercise extends RoutineExerciseInput {
  name: string;
  measure: Measure;
  done: { position: number; weightKg: number | null; amount: number }[];
}

export function exportRoutines(
  db: Kysely<Database>,
  userId: string,
  language: Language,
): Promise<RoutineInput[]> {
  return db
    .selectFrom('routine')
    .select(routine => [
      'routine.name',
      jsonArrayFrom(
        routine
          .selectFrom('routineDay')
          .select(day => [
            'routineDay.name',
            jsonArrayFrom(
              day
                .selectFrom('routineExercise')
                .innerJoin('exercise', 'exercise.id', 'routineExercise.exerciseId')
                .select([
                  'exercise.slug',
                  exerciseName(language).as('name'),
                  'exercise.measure',
                  'routineExercise.sets',
                  'routineExercise.minTarget',
                  'routineExercise.maxTarget',
                  'routineExercise.restSeconds',
                ])
                .whereRef('routineExercise.routineDayId', '=', 'routineDay.id')
                .orderBy('routineExercise.position'),
            ).as('exercises'),
          ])
          .whereRef('routineDay.routineId', '=', 'routine.id')
          .orderBy('routineDay.position'),
      ).as('days'),
    ])
    .where('routine.userId', '=', userId)
    .orderBy('routine.createdAt')
    .execute();
}

export function exportWorkouts(
  db: Kysely<Database>,
  userId: string,
  language: Language,
): Promise<ExportedWorkout[]> {
  return db
    .selectFrom('workout')
    .select(workout => [
      'workout.name',
      'workout.routineName',
      'workout.startedAt',
      'workout.finishedAt',
      jsonArrayFrom(
        workout
          .selectFrom('workoutExercise')
          .innerJoin('exercise', 'exercise.id', 'workoutExercise.exerciseId')
          .select(exercise => [
            'exercise.slug',
            exerciseName(language).as('name'),
            'exercise.measure',
            'workoutExercise.sets',
            'workoutExercise.minTarget',
            'workoutExercise.maxTarget',
            'workoutExercise.restSeconds',
            jsonArrayFrom(
              exercise
                .selectFrom('workoutSet')
                .select(['position', sql<number | null>`weight_kg`.as('weightKg'), 'amount'])
                .whereRef('workoutSet.workoutExerciseId', '=', 'workoutExercise.id')
                .orderBy('position'),
            ).as('done'),
          ])
          .whereRef('workoutExercise.workoutId', '=', 'workout.id')
          .orderBy('workoutExercise.position'),
      ).as('exercises'),
    ])
    .where('workout.userId', '=', userId)
    .orderBy('workout.startedAt')
    .execute();
}

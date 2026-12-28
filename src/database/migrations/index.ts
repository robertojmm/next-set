import type { Migration } from 'kysely/migration';

import * as exercises from './001_exercises';
import * as exerciseImages from './002_exercise_images';
import * as auth from './003_auth';
import * as routines from './004_routines';
import * as exerciseMeasure from './005_exercise_measure';
import * as workouts from './006_workouts';
import * as restNotifications from './007_rest_notifications';
import * as invitedBy from './008_invited_by';
import * as demoAccounts from './009_demo_accounts';
import * as recoveryCodes from './010_recovery_codes';
import * as exercisesInSpanish from './011_exercises_in_spanish';
import * as discardedExercises from './012_discarded_exercises';
import * as trainingWeek from './013_training_week';

export const MIGRATIONS: Record<string, Migration> = {
  '001_exercises': exercises,
  '002_exercise_images': exerciseImages,
  '003_auth': auth,
  '004_routines': routines,
  '005_exercise_measure': exerciseMeasure,
  '006_workouts': workouts,
  '007_rest_notifications': restNotifications,
  '008_invited_by': invitedBy,
  '009_demo_accounts': demoAccounts,
  '010_recovery_codes': recoveryCodes,
  '011_exercises_in_spanish': exercisesInSpanish,
  '012_discarded_exercises': discardedExercises,
  '013_training_week': trainingWeek,
};

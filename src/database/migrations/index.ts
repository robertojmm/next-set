import type { Migration } from 'kysely/migration';

import * as exercises from './001_exercises';
import * as exerciseImages from './002_exercise_images';
import * as auth from './003_auth';
import * as routines from './004_routines';
import * as exerciseMeasure from './005_exercise_measure';

export const MIGRATIONS: Record<string, Migration> = {
  '001_exercises': exercises,
  '002_exercise_images': exerciseImages,
  '003_auth': auth,
  '004_routines': routines,
  '005_exercise_measure': exerciseMeasure,
};

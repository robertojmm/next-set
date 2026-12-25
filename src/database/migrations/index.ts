import type { Migration } from 'kysely/migration';

import * as exercises from './001_exercises';

export const MIGRATIONS: Record<string, Migration> = {
  '001_exercises': exercises,
};

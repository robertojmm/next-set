import type { ColumnType, Generated } from 'kysely';

export interface Database {
  exercise: ExerciseTable;
  invitation: InvitationTable;
}

export interface InvitationTable {
  codeHash: string;
  createdAt: ColumnType<Date, Date | undefined, never>;
  expiresAt: Date;
  usedAt: Date | null;
  userId: string | null;
}

export interface ExerciseTable {
  id: Generated<string>;
  slug: string;
  name: string;
  instructions: Generated<string[]>;
  primaryMuscles: string[];
  secondaryMuscles: Generated<string[]>;
  equipment: string | null;
  images: Generated<string[]>;
  createdAt: ColumnType<Date, Date | undefined, never>;
}

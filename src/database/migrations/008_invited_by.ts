import type { Kysely } from 'kysely';

export async function up(db: Kysely<unknown>): Promise<void> {
  await db.schema
    .alterTable('invitation')
    .addColumn('invited_by', 'text', column => column.references('user.id').onDelete('set null'))
    .execute();
  await db.schema
    .createIndex('invitation_invited_by_idx')
    .on('invitation')
    .column('invited_by')
    .execute();
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await db.schema.alterTable('invitation').dropColumn('invited_by').execute();
}

import { type Kysely, sql } from 'kysely';

export async function up(db: Kysely<unknown>): Promise<void> {
  await db.schema
    .createTable('push_subscription')
    .addColumn('endpoint', 'text', column => column.primaryKey())
    .addColumn('user_id', 'text', column =>
      column.notNull().references('user.id').onDelete('cascade'),
    )
    .addColumn('created_at', 'timestamptz', column => column.notNull().defaultTo(sql`now()`))
    .execute();
  await db.schema
    .createIndex('push_subscription_user_id_idx')
    .on('push_subscription')
    .column('user_id')
    .execute();

  await db.schema
    .createTable('rest')
    .addColumn('user_id', 'text', column =>
      column.primaryKey().references('user.id').onDelete('cascade'),
    )
    .addColumn('id', 'uuid', column => column.notNull())
    .execute();
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await db.schema.dropTable('rest').execute();
  await db.schema.dropTable('push_subscription').execute();
}

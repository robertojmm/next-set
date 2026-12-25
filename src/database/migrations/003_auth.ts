import { type Kysely, sql } from 'kysely';

export async function up(db: Kysely<unknown>): Promise<void> {
  const now = sql`now()`;

  await db.schema
    .createTable('user')
    .addColumn('id', 'text', column => column.primaryKey())
    .addColumn('name', 'text', column => column.notNull())
    .addColumn('email', 'text', column => column.notNull().unique())
    .addColumn('email_verified', 'boolean', column => column.notNull())
    .addColumn('image', 'text')
    .addColumn('username', 'text', column => column.unique())
    .addColumn('display_username', 'text')
    .addColumn('created_at', 'timestamptz', column => column.notNull().defaultTo(now))
    .addColumn('updated_at', 'timestamptz', column => column.notNull().defaultTo(now))
    .execute();

  await db.schema
    .createTable('session')
    .addColumn('id', 'text', column => column.primaryKey())
    .addColumn('user_id', 'text', column =>
      column.notNull().references('user.id').onDelete('cascade'),
    )
    .addColumn('token', 'text', column => column.notNull().unique())
    .addColumn('expires_at', 'timestamptz', column => column.notNull())
    .addColumn('ip_address', 'text')
    .addColumn('user_agent', 'text')
    .addColumn('created_at', 'timestamptz', column => column.notNull().defaultTo(now))
    .addColumn('updated_at', 'timestamptz', column => column.notNull())
    .execute();

  await db.schema
    .createTable('account')
    .addColumn('id', 'text', column => column.primaryKey())
    .addColumn('user_id', 'text', column =>
      column.notNull().references('user.id').onDelete('cascade'),
    )
    .addColumn('account_id', 'text', column => column.notNull())
    .addColumn('provider_id', 'text', column => column.notNull())
    .addColumn('password', 'text')
    .addColumn('access_token', 'text')
    .addColumn('refresh_token', 'text')
    .addColumn('id_token', 'text')
    .addColumn('access_token_expires_at', 'timestamptz')
    .addColumn('refresh_token_expires_at', 'timestamptz')
    .addColumn('scope', 'text')
    .addColumn('created_at', 'timestamptz', column => column.notNull().defaultTo(now))
    .addColumn('updated_at', 'timestamptz', column => column.notNull())
    .execute();

  await db.schema
    .createTable('verification')
    .addColumn('id', 'text', column => column.primaryKey())
    .addColumn('identifier', 'text', column => column.notNull())
    .addColumn('value', 'text', column => column.notNull())
    .addColumn('expires_at', 'timestamptz', column => column.notNull())
    .addColumn('created_at', 'timestamptz', column => column.notNull().defaultTo(now))
    .addColumn('updated_at', 'timestamptz', column => column.notNull().defaultTo(now))
    .execute();

  await db.schema
    .createTable('rate_limit')
    .addColumn('id', 'text', column => column.primaryKey())
    .addColumn('key', 'text', column => column.notNull().unique())
    .addColumn('count', 'integer', column => column.notNull())
    .addColumn('last_request', 'bigint', column => column.notNull())
    .execute();

  await db.schema
    .createTable('invitation')
    .addColumn('code_hash', 'text', column => column.primaryKey())
    .addColumn('created_at', 'timestamptz', column => column.notNull().defaultTo(now))
    .addColumn('expires_at', 'timestamptz', column => column.notNull())
    .addColumn('used_at', 'timestamptz')
    .addColumn('user_id', 'text', column => column.references('user.id').onDelete('set null'))
    .execute();

  await db.schema.createIndex('session_user_id_idx').on('session').column('user_id').execute();
  await db.schema.createIndex('account_user_id_idx').on('account').column('user_id').execute();
  await db.schema
    .createIndex('verification_identifier_idx')
    .on('verification')
    .column('identifier')
    .execute();
}

export async function down(db: Kysely<unknown>): Promise<void> {
  for (const table of ['invitation', 'rate_limit', 'verification', 'account', 'session', 'user']) {
    await db.schema.dropTable(table).execute();
  }
}

import { createDatabase, getDatabaseUrl } from '@/database/connection';
import { requireEnv } from '@/env';

import { createInvitation } from './invitations.service';

async function main(): Promise<void> {
  const url = requireEnv('APP_URL');
  const db = createDatabase(getDatabaseUrl());

  try {
    console.log(`${url}/invite/${await createInvitation(db)}`);
    console.log('It works once, for the next 7 days');
  } finally {
    await db.destroy();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

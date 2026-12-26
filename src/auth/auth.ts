import { randomUUID } from 'node:crypto';
import { betterAuth } from 'better-auth';
import { nextCookies } from 'better-auth/next-js';
import { username } from 'better-auth/plugins';
import type { Kysely } from 'kysely';

import { getDatabase } from '@/database/connection';
import type { Database } from '@/database/database.type';
import { requireEnv } from '@/env';

import { isWithinLimit } from './visitor-limit';

const ONE_DAY = 60 * 60 * 24;

export function createAuth({
  db,
  secret,
  url,
}: {
  db: Kysely<Database>;
  secret: string;
  url: string;
}) {
  return betterAuth({
    database: { db, type: 'postgres', casing: 'snake' },
    secret,
    baseURL: url,
    emailAndPassword: { enabled: true, minPasswordLength: 8 },
    disabledPaths: ['/sign-up/email', '/sign-in/email', '/is-username-available'],
    user: { additionalFields: { isDemo: { type: 'boolean', input: false, defaultValue: false } } },
    rateLimit: {
      customStorage: {
        consume: async (key, { window, max }) => ({
          allowed: await isWithinLimit(
            db,
            { ip: key, secret },
            { name: `auth-${window}`, max, windowMs: window * 1000 },
          ),
          retryAfter: null,
        }),
      },
    },
    session: { expiresIn: 90 * ONE_DAY, updateAge: ONE_DAY },
    advanced: {
      ipAddress: { ipAddressHeaders: ['x-real-ip', 'x-forwarded-for'] },
      database: { generateId: () => randomUUID(), validateSchema: false },
    },
    databaseHooks: {
      session: {
        create: {
          before: async session => ({ data: { ...session, ipAddress: null, userAgent: null } }),
        },
      },
    },
    plugins: [
      username({
        minUsernameLength: 3,
        maxUsernameLength: 20,
        usernameValidator: name => /^[a-zA-Z0-9_]+$/.test(name),
      }),
      nextCookies(),
    ],
  });
}

export type Auth = ReturnType<typeof createAuth>;

let auth: Auth | undefined;

export function getAuth(): Auth {
  auth ??= createAuth({
    db: getDatabase(),
    secret: requireEnv('AUTH_SECRET'),
    url: requireEnv('APP_URL'),
  });

  return auth;
}

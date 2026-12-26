'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { getAuth } from '@/auth/auth';
import { getSession } from '@/auth/session';
import { getDatabase } from '@/database/connection';
import { requireEnv } from '@/env';

import { type DemoProblem, openDemo } from './demo.service';

export async function startDemo(): Promise<DemoProblem> {
  if (await getSession()) {
    redirect('/');
  }

  const requestHeaders = await headers();
  const demo = await openDemo(getDatabase(), getAuth(), {
    ip: requestHeaders.get('x-real-ip'),
    secret: requireEnv('AUTH_SECRET'),
  });

  if ('problem' in demo) {
    return demo.problem;
  }

  await getAuth().api.signInUsername({ body: demo, headers: requestHeaders });
  redirect('/');
}

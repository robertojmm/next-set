'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { getAuth } from '@/auth/auth';
import { getSession } from '@/auth/session';
import { getVisitor } from '@/auth/visitor';
import { getDatabase } from '@/database/connection';
import { getLanguage } from '@/i18n/server';

import { type DemoProblem, openDemo } from './demo.service';

export async function startDemo(): Promise<DemoProblem> {
  if (await getSession()) {
    redirect('/');
  }

  const demo = await openDemo(getDatabase(), getAuth(), await getVisitor(), await getLanguage());

  if ('problem' in demo) {
    return demo.problem;
  }

  await getAuth().api.signInUsername({ body: demo, headers: await headers() });
  redirect('/');
}

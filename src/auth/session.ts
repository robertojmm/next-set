import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';

import { getAuth } from './auth';

export const getSession = cache(async () => {
  const requestHeaders = await headers();

  return getAuth().api.getSession({ headers: requestHeaders });
});

export async function requireUser() {
  const session = await getSession();

  if (!session) {
    redirect('/sign-in');
  }

  return session.user;
}

export async function requireMember() {
  const user = await requireUser();

  if (user.isDemo) {
    redirect('/');
  }

  return user;
}

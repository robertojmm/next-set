'use client';

import { useRouter } from 'next/navigation';

import { authClient } from '@/auth/auth-client';

export function SignOutButton() {
  const router = useRouter();

  async function signOut() {
    await authClient.signOut();
    router.replace('/sign-in');
    router.refresh();
  }

  return (
    <button type="button" onClick={signOut} className="cursor-pointer p-2 text-neutral-400 text-sm">
      Sign out
    </button>
  );
}

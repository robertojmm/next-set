'use client';

import { useRouter } from 'next/navigation';

import { authClient } from '@/auth/auth-client';
import { Icon } from '@/components/icon';
import { MENU_ROW } from '@/components/menu';

export function SignOutButton({ label }: { label: string }) {
  const router = useRouter();

  async function signOut() {
    await authClient.signOut();
    router.replace('/sign-in');
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={signOut}
      className={`${MENU_ROW} cursor-pointer text-red-400 hover:bg-neutral-800`}
    >
      <Icon name="signOut" />
      {label}
    </button>
  );
}

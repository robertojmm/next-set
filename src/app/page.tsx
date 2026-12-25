import Link from 'next/link';

import { requireUser } from '@/auth/session';

import { SignOutButton } from './sign-out-button';

export default async function HomePage() {
  const user = await requireUser();

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-5">
      <h1 className="font-bold text-3xl">Hi, {user.displayUsername ?? user.name}</h1>
      <Link
        href="/exercises"
        className="rounded-xl bg-lime-400 p-4 text-center font-semibold text-neutral-950"
      >
        Browse exercises
      </Link>
      <SignOutButton />
    </main>
  );
}

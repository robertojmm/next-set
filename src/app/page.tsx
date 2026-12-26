import Link from 'next/link';

import { findRecoveryCodeDate } from '@/auth/recovery.service';
import { requireUser } from '@/auth/session';
import { AppVersion } from '@/components/app-version';
import { getDatabase } from '@/database/connection';
import { LanguagePicker } from '@/i18n/language-picker';
import { getTexts } from '@/i18n/server';
import { getPushPublicKey } from '@/notifications/push';
import { getWorkoutName } from '@/workouts/workout-name';
import { getToday } from '@/workouts/workouts.service';

import { InviteFriend } from './invite-friend';
import { SignOutButton } from './sign-out-button';
import { TestNotification } from './test-notification';
import { startDay, startFree } from './workouts/actions';

export default async function HomePage() {
  const user = await requireUser();
  const texts = await getTexts();
  const [{ open, next }, recoveryCodeDate] = await Promise.all([
    getToday(getDatabase(), user.id),
    findRecoveryCodeDate(getDatabase(), user.id),
  ]);

  const links = [
    { href: '/routines', label: texts.home.routines },
    { href: '/workouts', label: texts.workouts.history },
    { href: '/exercises', label: texts.exercises.title },
  ];

  return (
    <main className="relative mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-5 py-20">
      <LanguagePicker />
      {!user.isDemo && <TestNotification publicKey={getPushPublicKey()} />}
      <h1 className="font-bold text-3xl">
        {texts.home.greeting(user.displayUsername ?? user.name)}
      </h1>

      {user.isDemo && (
        <p className="rounded-xl bg-neutral-900 p-4 text-neutral-300 text-sm">
          {texts.home.demoNotice}
        </p>
      )}

      {open && (
        <Link
          href={`/workouts/${open.id}`}
          className="flex flex-col gap-1 rounded-xl bg-lime-400 p-5 text-neutral-950"
        >
          <span>{texts.home.inProgress}</span>
          <span className="break-words font-bold text-2xl">
            {texts.home.continue(getWorkoutName(open, texts))}
          </span>
        </Link>
      )}

      {!open && next && (
        <form action={startDay.bind(null, next.routineId, next.position)}>
          <button
            type="submit"
            className="flex w-full cursor-pointer flex-col gap-1 rounded-xl bg-lime-400 p-5 text-left text-neutral-950"
          >
            <span className="break-words">{texts.home.nextIn(next.routineName)}</span>
            <span className="break-words font-bold text-2xl">{texts.home.start(next.name)}</span>
          </button>
        </form>
      )}

      {!open && (
        <form action={startFree}>
          <button
            type="submit"
            className="h-12 w-full cursor-pointer rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-900"
          >
            {texts.home.startFree}
          </button>
        </form>
      )}

      <nav className="grid grid-cols-3 gap-2">
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="rounded-xl bg-neutral-900 px-2 py-4 text-center text-sm hover:bg-neutral-800"
          >
            {label}
          </Link>
        ))}
      </nav>
      {!user.isDemo && !recoveryCodeDate && (
        <Link href="/recovery-code" className="rounded-xl bg-neutral-900 p-4 text-sm">
          <span className="block font-semibold">{texts.home.getRecoveryCode}</span>
          <span className="block text-neutral-400">{texts.home.whyRecoveryCode}</span>
        </Link>
      )}
      {!user.isDemo && <InviteFriend />}
      {recoveryCodeDate && (
        <Link href="/recovery-code" className="p-2 text-center text-neutral-400 text-sm">
          {texts.recovery.code}
        </Link>
      )}
      <SignOutButton label={user.isDemo ? texts.home.leaveDemo : texts.home.signOut} />
      <AppVersion />
    </main>
  );
}

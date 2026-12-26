import type { Metadata } from 'next';
import Link from 'next/link';

import { requireUser } from '@/auth/session';
import { getDatabase } from '@/database/connection';
import { listDiscarded } from '@/exercises/discarded.service';
import { listExercises } from '@/exercises/exercises.service';
import { getLanguage, getTexts } from '@/i18n/server';

import { RoutineEditor } from '../routine-editor';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).routines.new };
}

export default async function NewRoutinePage() {
  const user = await requireUser();

  const texts = await getTexts();
  const emptyRoutine = { name: '', days: [{ name: texts.dayName('A'), exercises: [] }] };
  const exercises = await listExercises(getDatabase(), await getLanguage());
  const discarded = await listDiscarded(getDatabase(), user.id);

  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 p-5">
      <header className="flex flex-col gap-1">
        <Link href="/routines" className="py-2 text-neutral-400 text-sm">
          ← {texts.cancel}
        </Link>
        <h1 className="font-bold text-3xl">{texts.routines.new}</h1>
      </header>
      <RoutineEditor
        routineId={null}
        initial={emptyRoutine}
        exercises={exercises}
        discarded={discarded}
      />
    </main>
  );
}

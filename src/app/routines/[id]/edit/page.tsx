import type { Metadata } from 'next';
import Link from 'next/link';

import { getDatabase } from '@/database/connection';
import { listExercises } from '@/exercises/exercises.service';
import { getLanguage, getTexts } from '@/i18n/server';

import { findRoutine } from '../../find-routine';
import { RoutineEditor } from '../../routine-editor';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).routines.editTitle };
}

export default async function EditRoutinePage({ params }: PageProps<'/routines/[id]/edit'>) {
  const texts = await getTexts();
  const routine = await findRoutine((await params).id);
  const exercises = await listExercises(getDatabase(), await getLanguage());

  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 p-5">
      <header className="flex flex-col gap-1">
        <Link href={`/routines/${routine.id}`} className="py-2 text-neutral-400 text-sm">
          ← {texts.cancel}
        </Link>
        <h1 className="font-bold text-3xl">{texts.routines.editTitle}</h1>
      </header>
      <RoutineEditor routineId={routine.id} initial={routine} exercises={exercises} />
    </main>
  );
}

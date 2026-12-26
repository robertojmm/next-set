import type { Metadata } from 'next';
import Form from 'next/form';
import Link from 'next/link';

import { requireUser } from '@/auth/session';
import { getDatabase } from '@/database/connection';
import { listDiscarded } from '@/exercises/discarded.service';
import { listExercises, listMuscles } from '@/exercises/exercises.service';
import { getLanguage, getTexts } from '@/i18n/server';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).exercises.title };
}

const USES_MACHINE: Record<string, boolean | undefined> = { yes: true, no: false };

export default async function ExercisesPage({ searchParams }: PageProps<'/exercises'>) {
  const user = await requireUser();

  const {
    discarded: discardedTexts,
    exercises: texts,
    homeLink,
    noEquipment,
    ...names
  } = await getTexts();
  const language = await getLanguage();
  const params = await searchParams;
  const search = readParam(params.search);
  const muscle = readParam(params.muscle);
  const machine = readParam(params.machine);
  const onlyDiscarded = readParam(params.discarded) === 'yes';
  const db = getDatabase();
  const [found, muscles, discarded] = await Promise.all([
    listExercises(db, language, { search, muscle, usesMachine: USES_MACHINE[machine] }),
    listMuscles(db),
    listDiscarded(db, user.id),
  ]);
  const exercises = onlyDiscarded ? found.filter(({ slug }) => discarded.includes(slug)) : found;

  const muscleOptions = muscles
    .map(value => ({ value, label: names.muscles[value] ?? value }))
    .sort((one, other) => one.label.localeCompare(other.label, language));

  return (
    <main className="mx-auto flex max-w-md flex-col gap-5 p-5">
      <header className="flex flex-col gap-1">
        <Link href="/" className="py-2 text-neutral-400 text-sm">
          ← {homeLink}
        </Link>
        <h1 className="font-bold text-3xl">{texts.title}</h1>
      </header>

      <Form
        key={`${search}|${muscle}|${machine}`}
        action="/exercises"
        className="grid grid-cols-2 gap-2"
      >
        <input
          type="search"
          name="search"
          defaultValue={search}
          placeholder={texts.searchByName}
          aria-label={texts.searchByName}
          className="col-span-2 h-12 rounded-xl bg-neutral-900 px-4 placeholder:text-neutral-500"
        />
        <select
          name="muscle"
          defaultValue={muscle}
          aria-label={texts.muscle}
          className="h-12 rounded-xl bg-neutral-900 px-3 capitalize"
        >
          <option value="">{texts.allMuscles}</option>
          {muscleOptions.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select
          name="machine"
          defaultValue={machine}
          aria-label={texts.machine}
          className="h-12 rounded-xl bg-neutral-900 px-3"
        >
          <option value="">{texts.anyEquipment}</option>
          <option value="yes">{texts.withMachine}</option>
          <option value="no">{texts.withoutMachine}</option>
        </select>
        <button
          type="submit"
          className="col-span-2 h-12 cursor-pointer rounded-xl bg-lime-400 px-5 font-semibold text-neutral-950"
        >
          {texts.search}
        </button>
      </Form>

      <div className="flex items-center justify-between gap-3 text-neutral-400 text-sm">
        <p>{texts.count(exercises.length)}</p>
        {onlyDiscarded ? (
          <Link href="/exercises" className="py-2 text-lime-400">
            {discardedTexts.seeAll}
          </Link>
        ) : (
          discarded.length > 0 && (
            <Link href="/exercises?discarded=yes" className="py-2 text-lime-400">
              {discardedTexts.seeDiscarded(discarded.length)}
            </Link>
          )
        )}
      </div>

      <ul className="flex flex-col gap-2">
        {exercises.map(exercise => (
          <li key={exercise.slug}>
            <Link
              href={`/exercises/${exercise.slug}`}
              className="flex flex-col gap-1 rounded-xl bg-neutral-900 p-4 hover:bg-neutral-800"
            >
              <span className="font-semibold">{exercise.name}</span>
              <span className="text-neutral-400 text-sm first-letter:uppercase">
                {exercise.primaryMuscles.map(each => names.muscles[each] ?? each).join(', ')} ·{' '}
                {exercise.equipment
                  ? (names.equipment[exercise.equipment] ?? exercise.equipment)
                  : noEquipment}
              </span>
              {discarded.includes(exercise.slug) && (
                <span className="text-amber-400 text-sm">{discardedTexts.mark}</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

function readParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? '';
}

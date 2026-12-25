import type { Metadata } from 'next';
import Form from 'next/form';
import Link from 'next/link';

import { requireUser } from '@/auth/session';
import { getDatabase } from '@/database/connection';
import { listExercises, listMuscles } from '@/exercises/exercises.service';

export const metadata: Metadata = { title: 'Exercises · Gym Tracker' };

const USES_MACHINE: Record<string, boolean | undefined> = { yes: true, no: false };

export default async function ExercisesPage({ searchParams }: PageProps<'/exercises'>) {
  await requireUser();

  const params = await searchParams;
  const search = readParam(params.search);
  const muscle = readParam(params.muscle);
  const machine = readParam(params.machine);
  const db = getDatabase();
  const [exercises, muscles] = await Promise.all([
    listExercises(db, { search, muscle, usesMachine: USES_MACHINE[machine] }),
    listMuscles(db),
  ]);

  return (
    <main className="mx-auto flex max-w-md flex-col gap-5 p-5">
      <header className="flex flex-col gap-1">
        <Link href="/" className="py-2 text-neutral-400 text-sm">
          ← Home
        </Link>
        <h1 className="font-bold text-3xl">Exercises</h1>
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
          placeholder="Search by name"
          aria-label="Search by name"
          className="col-span-2 h-12 rounded-xl bg-neutral-900 px-4 placeholder:text-neutral-500"
        />
        <select
          name="muscle"
          defaultValue={muscle}
          aria-label="Muscle"
          className="h-12 rounded-xl bg-neutral-900 px-3 capitalize"
        >
          <option value="">All muscles</option>
          {muscles.map(each => (
            <option key={each} value={each}>
              {each}
            </option>
          ))}
        </select>
        <select
          name="machine"
          defaultValue={machine}
          aria-label="Machine"
          className="h-12 rounded-xl bg-neutral-900 px-3"
        >
          <option value="">Any equipment</option>
          <option value="yes">Machine or cable</option>
          <option value="no">No machine</option>
        </select>
        <button
          type="submit"
          className="col-span-2 h-12 cursor-pointer rounded-xl bg-lime-400 px-5 font-semibold text-neutral-950"
        >
          Search
        </button>
      </Form>

      <p className="text-neutral-400 text-sm">
        {exercises.length === 1 ? '1 exercise' : `${exercises.length} exercises`}
      </p>

      <ul className="flex flex-col gap-2">
        {exercises.map(exercise => (
          <li key={exercise.slug}>
            <Link
              href={`/exercises/${exercise.slug}`}
              className="flex flex-col gap-1 rounded-xl bg-neutral-900 p-4 hover:bg-neutral-800"
            >
              <span className="font-semibold">{exercise.name}</span>
              <span className="text-neutral-400 text-sm first-letter:uppercase">
                {exercise.primaryMuscles.join(', ')} · {exercise.equipment ?? 'no equipment'}
              </span>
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

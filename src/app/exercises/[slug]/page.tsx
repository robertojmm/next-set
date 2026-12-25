import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';

import { requireUser } from '@/auth/session';
import { getDatabase } from '@/database/connection';
import { getExerciseBySlug } from '@/exercises/exercises.service';

const findExercise = cache((slug: string) => getExerciseBySlug(getDatabase(), slug));

export async function generateMetadata({
  params,
}: PageProps<'/exercises/[slug]'>): Promise<Metadata> {
  await requireUser();

  const exercise = await findExercise((await params).slug);

  return { title: `${exercise?.name ?? 'Not found'} · Gym Tracker` };
}

export default async function ExercisePage({ params }: PageProps<'/exercises/[slug]'>) {
  await requireUser();

  const exercise = await findExercise((await params).slug);

  if (!exercise) {
    notFound();
  }

  const videos = new URLSearchParams({ search_query: `${exercise.name} technique` });

  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 p-5">
      <header className="flex flex-col gap-1">
        <Link href="/exercises" className="py-2 text-neutral-400 text-sm">
          ← Exercises
        </Link>
        <h1 className="font-bold text-3xl">{exercise.name}</h1>
      </header>

      {exercise.images.length > 0 && (
        <figure className="flex flex-col gap-2">
          <div className="flex justify-center overflow-hidden rounded-xl bg-white p-3">
            {exercise.images.map((image, index) => (
              <Image
                key={image}
                src={`/exercises/${image}`}
                alt={`${exercise.name}, position ${index + 1} of ${exercise.images.length}`}
                width={600}
                height={600}
                unoptimized
                className="w-1/2"
              />
            ))}
          </div>
          <figcaption className="text-neutral-500 text-xs">
            Drawings by{' '}
            <a href="https://github.com/everkinetic/data" className="underline">
              Everkinetic
            </a>
            , via{' '}
            <a href="https://wger.de" className="underline">
              wger
            </a>
            , resized ·{' '}
            <a href="https://creativecommons.org/licenses/by-sa/3.0/" className="underline">
              CC BY-SA 3.0
            </a>
          </figcaption>
        </figure>
      )}

      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-xl bg-neutral-900 p-4">
        <dt className="text-neutral-400">Main muscles</dt>
        <dd className="first-letter:uppercase">{exercise.primaryMuscles.join(', ')}</dd>
        {exercise.secondaryMuscles.length > 0 && (
          <>
            <dt className="text-neutral-400">Also works</dt>
            <dd className="first-letter:uppercase">{exercise.secondaryMuscles.join(', ')}</dd>
          </>
        )}
        <dt className="text-neutral-400">Equipment</dt>
        <dd className="first-letter:uppercase">{exercise.equipment ?? 'none'}</dd>
      </dl>

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold text-xl">How to do it</h2>
        <ol className="flex list-decimal flex-col gap-3 pl-5 text-neutral-300 marker:text-lime-400">
          {exercise.instructions.map(step => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <a
        href={`https://www.youtube.com/results?${videos}`}
        target="_blank"
        rel="noreferrer"
        className="rounded-xl border border-neutral-700 p-4 text-center font-semibold hover:bg-neutral-900"
      >
        Find videos on YouTube
      </a>
    </main>
  );
}

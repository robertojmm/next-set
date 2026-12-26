import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';

import { requireUser } from '@/auth/session';
import { getDatabase } from '@/database/connection';
import { listDiscarded } from '@/exercises/discarded.service';
import { getExerciseBySlug } from '@/exercises/exercises.service';
import { getLanguage, getTexts } from '@/i18n/server';
import { listRoutinesWith } from '@/routines/routines.service';

import { DiscardSection } from './discard-section';

const findExercise = cache(async (slug: string) =>
  getExerciseBySlug(getDatabase(), await getLanguage(), slug),
);

export async function generateMetadata({
  params,
}: PageProps<'/exercises/[slug]'>): Promise<Metadata> {
  await requireUser();

  const exercise = await findExercise((await params).slug);

  return { title: exercise?.name ?? (await getTexts()).notFound.title };
}

export default async function ExercisePage({ params }: PageProps<'/exercises/[slug]'>) {
  const user = await requireUser();
  const exercise = await findExercise((await params).slug);

  if (!exercise) {
    notFound();
  }

  const [discarded, routines] = await Promise.all([
    listDiscarded(getDatabase(), user.id),
    listRoutinesWith(getDatabase(), user.id, exercise.slug),
  ]);
  const { exercises: texts, noEquipment, ...names } = await getTexts();
  const listMuscles = (muscles: string[]) =>
    muscles.map(muscle => names.muscles[muscle] ?? muscle).join(', ');
  const videos = new URLSearchParams({ search_query: texts.videoSearch(exercise.name) });

  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 p-5">
      <header className="flex flex-col gap-1">
        <Link href="/exercises" className="py-2 text-neutral-400 text-sm">
          ← {texts.title}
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
                alt={texts.drawing(exercise.name, index + 1, exercise.images.length)}
                width={600}
                height={600}
                unoptimized
                className="w-1/2"
              />
            ))}
          </div>
          <figcaption className="text-neutral-500 text-xs">
            {texts.drawingsBy}{' '}
            <a href="https://github.com/everkinetic/data" className="underline">
              Everkinetic
            </a>
            , {texts.via}{' '}
            <a href="https://wger.de" className="underline">
              wger
            </a>
            , {texts.resized} ·{' '}
            <a href="https://creativecommons.org/licenses/by-sa/3.0/" className="underline">
              CC BY-SA 3.0
            </a>
          </figcaption>
        </figure>
      )}

      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-xl bg-neutral-900 p-4">
        <dt className="text-neutral-400">{texts.mainMuscles}</dt>
        <dd className="first-letter:uppercase">{listMuscles(exercise.primaryMuscles)}</dd>
        {exercise.secondaryMuscles.length > 0 && (
          <>
            <dt className="text-neutral-400">{texts.alsoWorks}</dt>
            <dd className="first-letter:uppercase">{listMuscles(exercise.secondaryMuscles)}</dd>
          </>
        )}
        <dt className="text-neutral-400">{texts.equipment}</dt>
        <dd className="first-letter:uppercase">
          {exercise.equipment
            ? (names.equipment[exercise.equipment] ?? exercise.equipment)
            : noEquipment}
        </dd>
      </dl>

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold text-xl">{texts.howTo}</h2>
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
        {texts.videos}
      </a>

      <DiscardSection
        slug={exercise.slug}
        isDiscarded={discarded.includes(exercise.slug)}
        routines={routines}
      />
    </main>
  );
}

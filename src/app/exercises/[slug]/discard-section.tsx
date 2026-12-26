import Link from 'next/link';

import { getTexts } from '@/i18n/server';

import { discard, restore } from '../actions';

const BUTTON =
  'h-12 w-full cursor-pointer rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-800';

export async function DiscardSection({
  slug,
  isDiscarded,
  routines,
}: {
  slug: string;
  isDiscarded: boolean;
  routines: { id: string; name: string }[];
}) {
  const texts = (await getTexts()).discarded;

  return (
    <section className="flex flex-col gap-3 rounded-xl bg-neutral-900 p-4">
      <h2 className="font-semibold">{isDiscarded ? texts.isDiscarded : texts.cannotDoIt}</h2>
      <p className="text-neutral-400 text-sm">{isDiscarded ? texts.effect : texts.explanation}</p>
      {isDiscarded && routines.length > 0 && (
        <div className="flex flex-col gap-1 text-sm">
          <p className="text-neutral-400">{texts.stillIn}</p>
          <ul>
            {routines.map(({ id, name }) => (
              <li key={id}>
                <Link
                  href={`/routines/${id}/edit`}
                  className="block break-words py-2 text-lime-400"
                >
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      <form action={(isDiscarded ? restore : discard).bind(null, slug)}>
        <button type="submit" className={BUTTON}>
          {isDiscarded ? texts.restore : texts.discard}
        </button>
      </form>
    </section>
  );
}

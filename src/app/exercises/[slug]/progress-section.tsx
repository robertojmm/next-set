import Link from 'next/link';

import { LocalDate } from '@/components/local-date';
import type { Measure } from '@/database/database.type';
import { formatSet } from '@/exercises/format';
import { getTexts } from '@/i18n/server';
import { type BestSet, findRecord } from '@/progress/progress.service';

import { ProgressChart } from './progress-chart';

export async function ProgressSection({ sets, measure }: { sets: BestSet[]; measure: Measure }) {
  const texts = (await getTexts()).progress;
  const record = findRecord(sets);

  return (
    <section className="flex flex-col gap-4 rounded-xl bg-neutral-900 p-4">
      <h2 className="font-semibold text-xl">{texts.title}</h2>

      {!record && <p className="text-neutral-400 text-sm">{texts.empty}</p>}

      {record && (
        <div>
          <p className="text-neutral-400 text-sm">{texts.record}</p>
          <p className="font-bold text-2xl">{formatSet(record, measure)}</p>
          <p className="text-neutral-400 text-sm">
            <LocalDate value={record.startedAt} format="day" />
          </p>
        </div>
      )}

      {sets.length === 1 && <p className="text-neutral-400 text-sm">{texts.onlyOne}</p>}

      {sets.length > 1 && (
        <>
          <ProgressChart sets={sets} measure={measure} />
          <details>
            <summary className="cursor-pointer py-2 text-lime-400 text-sm">{texts.seeAll}</summary>
            <ul className="max-h-80 divide-y divide-neutral-800 overflow-auto text-sm">
              {sets.toReversed().map(set => (
                <li key={set.workoutId}>
                  <Link
                    href={`/workouts/${set.workoutId}`}
                    className="flex justify-between gap-3 py-3 hover:underline"
                  >
                    <span className="text-neutral-400">
                      <LocalDate value={set.startedAt} format="day" />
                    </span>
                    <span>{formatSet(set, measure)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        </>
      )}
    </section>
  );
}

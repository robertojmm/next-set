import type { SetInput, WorkoutExercise } from '@/workouts/workout.types';

export type SetStatus = 'todo' | 'saving' | 'done' | 'failed';

export interface SetRow {
  position: number;
  weight: string;
  amount: string;
  status: SetStatus;
}

export type RowsByExercise = Record<string, SetRow[]>;

export function toRows({ sets, done, previous }: WorkoutExercise): SetRow[] {
  const lastPosition = done.at(-1)?.position ?? -1;
  const length = Math.max(sets, lastPosition + 1);

  return Array.from({ length }, (_, position) => {
    const saved = done.find(set => set.position === position);

    return saved ? { position, ...toText(saved), status: 'done' } : suggestRow(previous, position);
  });
}

export function suggestRow(previous: SetInput[], position: number): SetRow {
  const set = previous.find(each => each.position === position) ?? previous.at(-1);

  return { position, ...(set ? toText(set) : { weight: '', amount: '' }), status: 'todo' };
}

export function raiseRows(rows: SetRow[], exercise: WorkoutExercise, stepKg: number): SetRow[] {
  return rows.map(row => {
    const { weight } = suggestRow(exercise.previous, row.position);

    return row.status === 'todo' && weight !== ''
      ? { ...row, weight: String(Number(weight) + stepKg), amount: String(exercise.minTarget) }
      : row;
  });
}

export function unsavedRows(rows: RowsByExercise): RowsByExercise {
  return Object.fromEntries(
    Object.entries(rows).filter(([, each]) => each.some(({ status }) => status !== 'done')),
  );
}

export function restoreRows(current: SetRow[], stored: SetRow[]): SetRow[] {
  return Array.from({ length: Math.max(current.length, stored.length) }, (_, position) => {
    const kept = stored[position];
    const isPending = kept?.status === 'saving' || kept?.status === 'failed';

    if (isPending) {
      return { ...kept, status: 'failed' };
    }

    return kept?.status === 'todo' && current[position]?.status !== 'done'
      ? kept
      : (current[position] ?? { ...kept, status: 'todo' });
  });
}

function toText({ weightKg, amount }: SetInput) {
  return { weight: weightKg === null ? '' : String(weightKg), amount: String(amount) };
}

import type { Measure } from '@/database/database.type';

export function formatTarget({
  minTarget,
  maxTarget,
  measure,
}: {
  minTarget: number;
  maxTarget: number;
  measure: Measure;
}): string {
  const target = minTarget === maxTarget ? `${minTarget}` : `${minTarget}-${maxTarget}`;

  return measure === 'time' ? `${target} s` : target;
}

export function formatSet(
  { weightKg, amount }: { weightKg: number | null; amount: number },
  measure: Measure,
): string {
  const done = measure === 'time' ? `${amount} s` : `${amount}`;

  return weightKg === null ? done : `${weightKg} kg × ${done}`;
}

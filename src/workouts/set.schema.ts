import { z } from 'zod';

import type { SetInput } from './workout.types';

const setSchema: z.ZodType<SetInput> = z.object({
  position: z.int().min(0).max(49),
  weightKg: z.number().min(0).max(999).nullable(),
  amount: z.int().min(1).max(3600),
});

export function parseSet(value: unknown): SetInput | undefined {
  return setSchema.safeParse(value).data;
}

export function readSet(position: number, weight: string, amount: string): SetInput | undefined {
  const typedWeight = weight.trim().replace(',', '.');
  const typedAmount = amount.trim();

  return parseSet({
    position,
    weightKg: typedWeight === '' ? null : Math.round(Number(typedWeight) * 100) / 100,
    amount: typedAmount === '' ? null : Number(typedAmount),
  });
}

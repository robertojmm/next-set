import { z } from 'zod';

export function isUuid(value: unknown): value is string {
  return z.uuid().safeParse(value).success;
}

export interface Rest {
  endsAt: number;
  returnTo: string;
}

export function parseRest(text: string | null, now: number): Rest | null {
  try {
    const rest = JSON.parse(text ?? 'null');
    const isValid =
      typeof rest?.endsAt === 'number' &&
      typeof rest.returnTo === 'string' &&
      rest.returnTo.startsWith('/workouts/');

    return isValid && rest.endsAt > now ? { endsAt: rest.endsAt, returnTo: rest.returnTo } : null;
  } catch {
    return null;
  }
}

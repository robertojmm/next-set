import { headers } from 'next/headers';

import { requireEnv } from '@/env';

import type { Visitor } from './visitor-limit';

export async function getVisitor(): Promise<Visitor> {
  return { ip: (await headers()).get('x-real-ip'), secret: requireEnv('AUTH_SECRET') };
}

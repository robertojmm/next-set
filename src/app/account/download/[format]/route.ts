import { notFound } from 'next/navigation';
import type { NextRequest } from 'next/server';

import { requireMember } from '@/auth/session';
import { getDatabase } from '@/database/connection';
import { listDiscarded } from '@/exercises/discarded.service';
import { readTimeZone, toCsv } from '@/export/csv';
import { exportRoutines, exportWorkouts } from '@/export/export.service';
import { getLanguage } from '@/i18n/server';
import { getTrainingWeek } from '@/training/training-week.service';

const CONTENT_TYPES = { csv: 'text/csv; charset=utf-8', json: 'application/json' };

export async function GET(
  request: NextRequest,
  { params }: RouteContext<'/account/download/[format]'>,
) {
  const { format } = await params;

  if (format !== 'csv' && format !== 'json') {
    notFound();
  }

  const { id, name } = await requireMember();
  const language = await getLanguage();
  const db = getDatabase();
  const now = new Date();
  const workouts = await exportWorkouts(db, id, language);
  const content =
    format === 'csv'
      ? toCsv(workouts, language, readTimeZone(request.nextUrl.searchParams.get('timeZone')))
      : JSON.stringify(
          {
            user: name,
            exportedAt: now,
            routines: await exportRoutines(db, id, language),
            workouts,
            trainingDays: await getTrainingWeek(db, id),
            discardedExercises: await listDiscarded(db, id),
          },
          null,
          2,
        );

  return new Response(content, {
    headers: {
      'Content-Type': CONTENT_TYPES[format],
      'Content-Disposition': `attachment; filename="next-set-${now.toISOString().slice(0, 10)}.${format}"`,
      'Cache-Control': 'private, no-store',
    },
  });
}

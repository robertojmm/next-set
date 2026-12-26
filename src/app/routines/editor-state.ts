import type { Measure } from '@/database/database.type';
import type { RoutineInput } from '@/routines/routine.types';

export interface EditorExercise {
  key: number;
  slug: string;
  sets: string;
  minTarget: string;
  maxTarget: string;
  restSeconds: string;
}

export interface EditorDay {
  key: number;
  name: string;
  exercises: EditorExercise[];
}

let lastKey = 0;

const DEFAULT_TARGETS: Record<Measure, { minTarget: string; maxTarget: string }> = {
  reps: { minTarget: '8', maxTarget: '12' },
  time: { minTarget: '30', maxTarget: '60' },
};

export function newExercise(slug: string, measure: Measure): EditorExercise {
  return { key: ++lastKey, slug, sets: '3', ...DEFAULT_TARGETS[measure], restSeconds: '90' };
}

export function swapExercise(
  exercise: EditorExercise,
  slug: string,
  from: Measure,
  to: Measure,
): EditorExercise {
  return { ...exercise, slug, ...(from !== to && DEFAULT_TARGETS[to]) };
}

export function newDay(position: number, nameDay: (letter: string) => string): EditorDay {
  const letter = position < 26 ? String.fromCharCode(65 + position) : `${position + 1}`;

  return { key: ++lastKey, name: nameDay(letter), exercises: [] };
}

export function toEditorDays(days: RoutineInput['days']): EditorDay[] {
  return days.map(day => ({
    key: ++lastKey,
    name: day.name,
    exercises: day.exercises.map(exercise => ({
      key: ++lastKey,
      slug: exercise.slug,
      sets: String(exercise.sets),
      minTarget: String(exercise.minTarget),
      maxTarget: String(exercise.maxTarget),
      restSeconds: String(exercise.restSeconds),
    })),
  }));
}

export function toRoutineInput(name: string, days: EditorDay[]): RoutineInput {
  return {
    name,
    days: days.map(day => ({
      name: day.name,
      exercises: day.exercises.map(exercise => ({
        slug: exercise.slug,
        sets: Number(exercise.sets),
        minTarget: Number(exercise.minTarget),
        maxTarget: Number(exercise.maxTarget),
        restSeconds: Number(exercise.restSeconds),
      })),
    })),
  };
}

export function replaceItem<T extends { key: number }>(items: T[], item: T): T[] {
  return items.map(each => (each.key === item.key ? item : each));
}

export function removeItem<T extends { key: number }>(items: T[], key: number): T[] {
  return items.filter(each => each.key !== key);
}

export function moveItem<T>(items: T[], from: number, to: number): T[] {
  const moved = [...items];
  moved.splice(to, 0, ...moved.splice(from, 1));

  return moved;
}

import type { RoutineInput } from '@/routines/routine.types';

export interface EditorExercise {
  key: number;
  slug: string;
  sets: string;
  minReps: string;
  maxReps: string;
  restSeconds: string;
}

export interface EditorDay {
  key: number;
  name: string;
  exercises: EditorExercise[];
}

let lastKey = 0;

export function newExercise(slug: string): EditorExercise {
  return { key: ++lastKey, slug, sets: '3', minReps: '8', maxReps: '12', restSeconds: '90' };
}

export function newDay(position: number): EditorDay {
  const name = position < 26 ? `Day ${String.fromCharCode(65 + position)}` : `Day ${position + 1}`;

  return { key: ++lastKey, name, exercises: [] };
}

export function toEditorDays(days: RoutineInput['days']): EditorDay[] {
  return days.map(day => ({
    key: ++lastKey,
    name: day.name,
    exercises: day.exercises.map(exercise => ({
      key: ++lastKey,
      slug: exercise.slug,
      sets: String(exercise.sets),
      minReps: String(exercise.minReps),
      maxReps: String(exercise.maxReps),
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
        minReps: Number(exercise.minReps),
        maxReps: Number(exercise.maxReps),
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

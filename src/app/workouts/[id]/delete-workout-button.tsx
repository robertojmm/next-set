'use client';

import type { FormEvent } from 'react';

import { removeWorkout } from '../actions';

export function DeleteWorkoutButton({ workoutId, isOpen }: { workoutId: string; isOpen: boolean }) {
  const label = isOpen ? 'Discard workout' : 'Delete workout';

  function confirmDelete(event: FormEvent) {
    if (!window.confirm(`${label}? Its sets will be lost.`)) {
      event.preventDefault();
    }
  }

  return (
    <form action={removeWorkout.bind(null, workoutId)} onSubmit={confirmDelete}>
      <button type="submit" className="w-full cursor-pointer p-3 text-red-400">
        {label}
      </button>
    </form>
  );
}

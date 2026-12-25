'use client';

import type { FormEvent } from 'react';

import { removeRoutine } from '../actions';

export function DeleteRoutineButton({ routineId }: { routineId: string }) {
  function confirmDelete(event: FormEvent) {
    if (!window.confirm('Delete this routine?')) {
      event.preventDefault();
    }
  }

  return (
    <form action={removeRoutine.bind(null, routineId)} onSubmit={confirmDelete}>
      <button type="submit" className="w-full cursor-pointer p-3 text-red-400">
        Delete routine
      </button>
    </form>
  );
}

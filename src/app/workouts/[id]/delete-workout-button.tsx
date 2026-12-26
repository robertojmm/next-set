'use client';

import type { FormEvent } from 'react';

import { useTexts } from '@/i18n/language-provider';
import { useRest } from '@/rest/rest-provider';

import { removeWorkout } from '../actions';

export function DeleteWorkoutButton({ workoutId, isOpen }: { workoutId: string; isOpen: boolean }) {
  const texts = useTexts().workouts;
  const rest = useRest();

  function confirmDelete(event: FormEvent) {
    if (!window.confirm(isOpen ? texts.confirmDiscard : texts.confirmDelete)) {
      event.preventDefault();
    } else if (isOpen) {
      rest.stop();
    }
  }

  return (
    <form action={removeWorkout.bind(null, workoutId)} onSubmit={confirmDelete}>
      <button type="submit" className="w-full cursor-pointer p-3 text-red-400">
        {isOpen ? texts.discard : texts.delete}
      </button>
    </form>
  );
}

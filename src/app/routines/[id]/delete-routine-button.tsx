'use client';

import type { FormEvent } from 'react';

import { useTexts } from '@/i18n/language-provider';

import { removeRoutine } from '../actions';

export function DeleteRoutineButton({ routineId }: { routineId: string }) {
  const texts = useTexts().routines;

  function confirmDelete(event: FormEvent) {
    if (!window.confirm(texts.confirmDelete)) {
      event.preventDefault();
    }
  }

  return (
    <form action={removeRoutine.bind(null, routineId)} onSubmit={confirmDelete}>
      <button type="submit" className="w-full cursor-pointer p-3 text-red-400">
        {texts.delete}
      </button>
    </form>
  );
}

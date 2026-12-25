'use client';

import { useState } from 'react';

import type { ExerciseSummary } from '@/exercises/exercises.service';
import {
  buildTrainerPrompt,
  EQUIPMENT,
  GOALS,
  LEVELS,
  type TrainerAnswers,
} from '@/routines/trainer-prompt';

const DAYS_PER_WEEK = [1, 2, 3, 4, 5, 6, 7];
const MINUTES = [30, 45, 60, 75, 90];

export function PromptBuilder({ exercises }: { exercises: ExerciseSummary[] }) {
  const [answers, setAnswers] = useState<TrainerAnswers>({
    goal: 'muscle',
    level: 'beginner',
    equipment: 'gym',
    daysPerWeek: 3,
    minutes: 60,
    notes: '',
  });
  const [copyStatus, setCopyStatus] = useState('');
  const prompt = buildTrainerPrompt(answers, exercises);

  function change(changes: Partial<TrainerAnswers>) {
    setAnswers({ ...answers, ...changes });
    setCopyStatus('');
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopyStatus('Copied. Now paste it into the AI you prefer.');
    } catch {
      setCopyStatus('It could not be copied. Open the prompt below and copy it by hand.');
    }
  }

  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-semibold text-xl">Tell it about you</h2>
      <Choice
        label="Goal"
        value={answers.goal}
        options={Object.entries(GOALS)}
        onChange={goal => change({ goal: goal as TrainerAnswers['goal'] })}
      />
      <Choice
        label="Experience"
        value={answers.level}
        options={Object.entries(LEVELS)}
        onChange={level => change({ level: level as TrainerAnswers['level'] })}
      />
      <Choice
        label="Equipment"
        value={answers.equipment}
        options={Object.entries(EQUIPMENT)}
        onChange={equipment => change({ equipment: equipment as TrainerAnswers['equipment'] })}
      />
      <div className="grid grid-cols-2 gap-3">
        <Choice
          label="Days per week"
          value={answers.daysPerWeek}
          options={DAYS_PER_WEEK.map(days => [days, `${days}`])}
          onChange={days => change({ daysPerWeek: Number(days) })}
        />
        <Choice
          label="Time per session"
          value={answers.minutes}
          options={MINUTES.map(minutes => [minutes, `${minutes} min`])}
          onChange={minutes => change({ minutes: Number(minutes) })}
        />
      </div>
      <label className="flex flex-col gap-2">
        <span className="font-semibold">Injuries, preferences and anything else</span>
        <textarea
          value={answers.notes}
          onChange={event => change({ notes: event.target.value })}
          rows={3}
          maxLength={1000}
          placeholder="My right knee hurts when I run. I like the bench press."
          className="rounded-xl bg-neutral-900 p-4 placeholder:text-neutral-500"
        />
      </label>
      <button
        type="button"
        onClick={copy}
        className="h-12 cursor-pointer rounded-xl bg-lime-400 font-semibold text-neutral-950"
      >
        Copy prompt
      </button>
      <p aria-live="polite" className="text-neutral-400 text-sm empty:hidden">
        {copyStatus}
      </p>
      <details className="rounded-xl bg-neutral-900 p-4">
        <summary className="cursor-pointer">See the prompt</summary>
        <pre className="mt-3 max-h-80 select-all overflow-auto whitespace-pre-wrap text-neutral-300 text-xs">
          {prompt}
        </pre>
      </details>
    </section>
  );
}

function Choice({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string | number;
  options: [string | number, string][];
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="font-semibold">{label}</span>
      <select
        value={value}
        onChange={event => onChange(event.target.value)}
        className="h-12 rounded-xl bg-neutral-900 px-3"
      >
        {options.map(([option, text]) => (
          <option key={option} value={option}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

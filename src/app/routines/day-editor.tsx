import type { ExerciseSummary } from '@/exercises/exercises.service';

import {
  type EditorDay,
  type EditorExercise,
  moveItem,
  newExercise,
  removeItem,
  replaceItem,
} from './editor-state';
import { ItemControls } from './item-controls';

const NUMBERS = [
  { field: 'sets', label: 'Sets', min: 1, max: 20 },
  { field: 'minReps', label: 'Min reps', min: 1, max: 100 },
  { field: 'maxReps', label: 'Max reps', min: 1, max: 100 },
  { field: 'restSeconds', label: 'Rest (s)', min: 0, max: 900 },
] as const;

export function DayEditor({
  day,
  exercises,
  onChange,
  onRemove,
  onMoveUp,
  onMoveDown,
}: {
  day: EditorDay;
  exercises: ExerciseSummary[];
  onChange: (day: EditorDay) => void;
  onRemove: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}) {
  const names = new Map(exercises.map(({ slug, name }) => [slug, name]));
  const byMuscle = Map.groupBy(exercises, exercise => exercise.primaryMuscles[0]);
  const setExercises = (changed: EditorExercise[]) => onChange({ ...day, exercises: changed });

  return (
    <fieldset className="flex flex-col gap-4 rounded-xl border border-neutral-800 p-4">
      <div className="flex items-center gap-2">
        <input
          value={day.name}
          onChange={event => onChange({ ...day, name: event.target.value })}
          aria-label="Name of the day"
          maxLength={60}
          required
          className="h-11 min-w-0 flex-1 rounded-lg bg-neutral-900 px-3 font-semibold"
        />
        <ItemControls
          name={day.name}
          onRemove={onRemove}
          onMoveUp={onMoveUp}
          onMoveDown={onMoveDown}
        />
      </div>

      {day.exercises.map((exercise, index) => {
        const name = names.get(exercise.slug) ?? exercise.slug;

        return (
          <div key={exercise.key} className="flex flex-col gap-2 rounded-lg bg-neutral-900 p-3">
            <div className="flex items-center gap-2">
              <span className="min-w-0 flex-1">{name}</span>
              <ItemControls
                name={name}
                onRemove={() => setExercises(removeItem(day.exercises, exercise.key))}
                onMoveUp={
                  index > 0
                    ? () => setExercises(moveItem(day.exercises, index, index - 1))
                    : undefined
                }
                onMoveDown={
                  index < day.exercises.length - 1
                    ? () => setExercises(moveItem(day.exercises, index, index + 1))
                    : undefined
                }
              />
            </div>
            <div className="grid grid-cols-4 gap-2">
              {NUMBERS.map(({ field, label, min, max }) => (
                <label key={field} className="flex flex-col gap-1 text-neutral-400 text-xs">
                  {label}
                  <input
                    type="number"
                    inputMode="numeric"
                    min={min}
                    max={max}
                    required
                    value={exercise[field]}
                    onChange={event =>
                      setExercises(
                        replaceItem(day.exercises, { ...exercise, [field]: event.target.value }),
                      )
                    }
                    className="h-11 w-full rounded-lg bg-neutral-800 px-2 text-base text-neutral-100"
                  />
                </label>
              ))}
            </div>
          </div>
        );
      })}

      <select
        value=""
        onChange={event => setExercises([...day.exercises, newExercise(event.target.value)])}
        aria-label={`Add an exercise to ${day.name}`}
        className="h-11 rounded-lg bg-neutral-900 px-3 text-lime-400"
      >
        <option value="">+ Add exercise</option>
        {[...byMuscle].map(([muscle, group]) => (
          <optgroup key={muscle} label={muscle}>
            {group.map(({ slug, name }) => (
              <option key={slug} value={slug}>
                {name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </fieldset>
  );
}

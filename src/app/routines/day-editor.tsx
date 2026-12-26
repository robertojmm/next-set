import { ExerciseSelect } from '@/components/exercise-select';
import type { Measure } from '@/database/database.type';
import { findAlternatives } from '@/exercises/alternatives';
import type { ExerciseSummary } from '@/exercises/exercises.service';
import { useTexts } from '@/i18n/language-provider';
import type { Texts } from '@/i18n/texts';

import {
  type EditorDay,
  type EditorExercise,
  moveItem,
  newExercise,
  removeItem,
  replaceItem,
  swapExercise,
} from './editor-state';
import { ItemControls } from './item-controls';

const MAX_TARGETS: Record<Measure, number> = { reps: 100, time: 600 };

function numberFields(measure: Measure, texts: Texts['editor']) {
  const max = MAX_TARGETS[measure];

  return [
    { field: 'sets', label: texts.sets, min: 1, max: 20 },
    { field: 'minTarget', label: texts.min[measure], min: 1, max },
    { field: 'maxTarget', label: texts.max[measure], min: 1, max },
    { field: 'restSeconds', label: texts.rest, min: 0, max: 900 },
  ] as const;
}

export function DayEditor({
  day,
  exercises,
  discarded,
  onChange,
  onRemove,
  onMoveUp,
  onMoveDown,
}: {
  day: EditorDay;
  exercises: ExerciseSummary[];
  discarded: string[];
  onChange: (day: EditorDay) => void;
  onRemove: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}) {
  const { discarded: discardedTexts, editor: texts } = useTexts();
  const bySlug = new Map(exercises.map(exercise => [exercise.slug, exercise]));
  const setExercises = (changed: EditorExercise[]) => onChange({ ...day, exercises: changed });

  function addExercise(slug: string) {
    const measure = bySlug.get(slug)?.measure;

    if (measure) {
      setExercises([...day.exercises, newExercise(slug, measure)]);
    }
  }

  function swap(exercise: EditorExercise, slug: string) {
    const to = bySlug.get(slug)?.measure;

    if (to) {
      const from = bySlug.get(exercise.slug)?.measure ?? to;
      setExercises(replaceItem(day.exercises, swapExercise(exercise, slug, from, to)));
    }
  }

  return (
    <fieldset className="flex min-w-0 flex-col gap-4 rounded-xl border border-neutral-800 p-4">
      <div className="flex items-center gap-2">
        <input
          value={day.name}
          onChange={event => onChange({ ...day, name: event.target.value })}
          aria-label={texts.dayNameLabel}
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
        const { name = exercise.slug, measure = 'reps' } = bySlug.get(exercise.slug) ?? {};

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
            {discarded.includes(exercise.slug) && (
              <div className="flex flex-col gap-2">
                <p className="text-amber-400 text-sm">{discardedTexts.mark}</p>
                <ExerciseSelect
                  label={discardedTexts.swapLabel(name)}
                  placeholder={discardedTexts.swap}
                  background="bg-neutral-800"
                  exercises={findAlternatives(exercise.slug, exercises, discarded)}
                  onSelect={slug => swap(exercise, slug)}
                />
              </div>
            )}
            <div className="grid grid-cols-4 gap-2">
              {numberFields(measure, texts).map(({ field, label, min, max }) => (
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

      <ExerciseSelect
        label={texts.addExerciseTo(day.name)}
        exercises={exercises.filter(({ slug }) => !discarded.includes(slug))}
        onSelect={addExercise}
      />
    </fieldset>
  );
}

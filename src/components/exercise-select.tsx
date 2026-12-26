import type { ExerciseSummary } from '@/exercises/exercises.service';
import { useTexts } from '@/i18n/language-provider';

export function ExerciseSelect({
  label,
  placeholder,
  background = 'bg-neutral-900',
  exercises,
  onSelect,
}: {
  label: string;
  placeholder?: string;
  background?: string;
  exercises: ExerciseSummary[];
  onSelect: (slug: string) => void;
}) {
  const texts = useTexts();
  const byMuscle = Map.groupBy(exercises, exercise => exercise.primaryMuscles[0]);

  return (
    <select
      value=""
      onChange={event => onSelect(event.target.value)}
      aria-label={label}
      className={`h-11 w-full rounded-lg px-3 text-lime-400 ${background}`}
    >
      <option value="">{placeholder ?? texts.exercises.add}</option>
      {[...byMuscle].map(([muscle, group]) => (
        <optgroup key={muscle} label={texts.muscles[muscle] ?? muscle}>
          {group.map(({ slug, name }) => (
            <option key={slug} value={slug}>
              {name}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}

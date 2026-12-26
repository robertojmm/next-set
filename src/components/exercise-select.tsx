import type { ExerciseSummary } from '@/exercises/exercises.service';

export function ExerciseSelect({
  label,
  exercises,
  onSelect,
}: {
  label: string;
  exercises: ExerciseSummary[];
  onSelect: (slug: string) => void;
}) {
  const byMuscle = Map.groupBy(exercises, exercise => exercise.primaryMuscles[0]);

  return (
    <select
      value=""
      onChange={event => onSelect(event.target.value)}
      aria-label={label}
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
  );
}

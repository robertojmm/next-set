import type { ExerciseSummary } from '@/exercises/exercises.service';
import { en } from '@/i18n/en';
import type { Language } from '@/i18n/language';

import type { RoutineInput } from './routine.types';

const { goals, levels, equipments } = en.trainer;
const LANGUAGE_NAMES: Record<Language, string> = { en: 'English', es: 'Spanish' };

export interface TrainerAnswers {
  goal: keyof typeof goals;
  level: keyof typeof levels;
  equipment: keyof typeof equipments;
  daysPerWeek: number;
  minutes: number;
  notes: string;
}

export const EXAMPLE_ROUTINE: RoutineInput = {
  name: 'Example',
  days: [
    {
      name: 'Day A',
      exercises: [
        { slug: 'pushups', sets: 3, minTarget: 8, maxTarget: 12, restSeconds: 90 },
        { slug: 'plank', sets: 3, minTarget: 30, maxTarget: 60, restSeconds: 60 },
      ],
    },
  ],
};

export function buildTrainerPrompt(
  answers: TrainerAnswers,
  exercises: ExerciseSummary[],
  language: Language,
): string {
  const available = exercises.filter(({ equipment }) =>
    answers.equipment === 'gym' ? true : equipment === null || equipment === 'dumbbell',
  );

  return `Act as an experienced strength coach and design a gym routine for me.

About me:
- Goal: ${goals[answers.goal]}
- Experience: ${levels[answers.level]}
- Equipment: ${equipments[answers.equipment]}
- Days per week: ${answers.daysPerWeek}
- Time per session: about ${answers.minutes} minutes, rests included
- Injuries, preferences and anything else: ${answers.notes.trim() || 'none'}

Rules for the routine:
- The days are done in order and then start again, so you may use fewer different days than days per week.
- Cover the whole body over the week, balancing pushing and pulling, and start each day with the most demanding exercises.
- Respect my injuries and preferences above everything else.
- Use only exercises from the list below, by their exact slug. Never invent one.

Rules for the answer:
- Answer with one JSON object and nothing else: no explanations and no comments.
- It must have exactly the shape of this example:

${JSON.stringify(EXAMPLE_ROUTINE, null, 2)}

- "minTarget" and "maxTarget" are the repetitions of each set, or its seconds for the exercises marked [seconds].
- Every number is a whole number: "sets" from 1 to 20, "restSeconds" from 0 to 900.
- Write the names of the routine and of its days in ${LANGUAGE_NAMES[language]}.
- Names have up to 60 characters, with up to 14 days and up to 20 exercises a day.

Exercises available, as slug: main muscles, equipment
${available.map(describeExercise).join('\n')}
`;
}

function describeExercise({ slug, primaryMuscles, equipment, measure }: ExerciseSummary): string {
  const unit = measure === 'time' ? ' [seconds]' : '';

  return `- ${slug}: ${primaryMuscles.join(' and ')}, ${equipment ?? 'body weight'}${unit}`;
}

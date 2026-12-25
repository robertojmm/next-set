import type { ExerciseSummary } from '@/exercises/exercises.service';

import type { RoutineInput } from './routine.types';

export const GOALS = {
  muscle: 'Build muscle',
  strength: 'Get stronger',
  fat: 'Lose fat while keeping muscle',
  health: 'Stay fit and healthy',
} as const;

export const LEVELS = {
  beginner: 'Beginner (less than 6 months)',
  intermediate: 'Intermediate (6 months to 3 years)',
  advanced: 'Advanced (more than 3 years)',
} as const;

export const EQUIPMENT = {
  gym: 'Full gym',
  dumbbells: 'Dumbbells and body weight',
} as const;

export interface TrainerAnswers {
  goal: keyof typeof GOALS;
  level: keyof typeof LEVELS;
  equipment: keyof typeof EQUIPMENT;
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

export function buildTrainerPrompt(answers: TrainerAnswers, exercises: ExerciseSummary[]): string {
  const available = exercises.filter(({ equipment }) =>
    answers.equipment === 'gym' ? true : equipment === null || equipment === 'dumbbell',
  );

  return `Act as an experienced strength coach and design a gym routine for me.

About me:
- Goal: ${GOALS[answers.goal]}
- Experience: ${LEVELS[answers.level]}
- Equipment: ${EQUIPMENT[answers.equipment]}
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
- Names have up to 60 characters, with up to 14 days and up to 20 exercises a day.

Exercises available, as slug: main muscles, equipment
${available.map(describeExercise).join('\n')}
`;
}

function describeExercise({ slug, primaryMuscles, equipment, measure }: ExerciseSummary): string {
  const unit = measure === 'time' ? ' [seconds]' : '';

  return `- ${slug}: ${primaryMuscles.join(' and ')}, ${equipment ?? 'body weight'}${unit}`;
}
